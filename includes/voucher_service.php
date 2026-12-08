<?php
declare(strict_types=1);

require_once __DIR__ . '/combo_service.php';

/**
 * Single server-side source of truth for voucher validation and centavo-exact
 * multi-stall proportional discount splitting.
 *
 * Used by BOTH `POST /api/voucher_apply.php` and `POST /api/orders.php` (inside
 * a PDO transaction with `FOR UPDATE` row locking).
 */
final class VoucherService {
  public static function normalizeCode(string $raw): string {
    return strtoupper((string)preg_replace('/\s+/', '', trim($raw)));
  }

  public static function cleanDeviceId(?string $raw): string {
    $d = trim((string)$raw);
    if ($d === '' && !empty($_COOKIE['wmsu_device_id'])) {
      $d = trim((string)$_COOKIE['wmsu_device_id']);
    }
    return preg_match('/^[A-Za-z0-9_-]{8,64}$/', $d) ? $d : '';
  }

  public static function normalizeCustomerName(?string $raw): string {
    $n = mb_strtolower(trim((string)preg_replace('/\s+/', ' ', (string)$raw)));
    return mb_substr($n, 0, 100);
  }

  public static function displayStallName(string $raw): string {
    $s = trim($raw);
    if (preg_match("/^aga('s campus bites?)?$/i", $s)) return "Aga's Campus Bite";
    if (strcasecmp($s, 'Practice Vendor') === 0) return 'Crimson Snack Stop';
    return $s !== '' ? $s : 'Campus Stall';
  }

  public static function fmtPesoAmount(int $cents): string {
    return ($cents % 100 === 0)
      ? number_format($cents / 100, 0, '.', ',')
      : number_format($cents / 100, 2, '.', ',');
  }

  /**
   * Build live DB-priced cart breakdown grouped by vendor in integer centavos.
   * Never trusts client-submitted prices, subtotals, or discounts.
   *
   * @param array<int, array<string, mixed>> $rawItems
   * @return array{ok:bool, error?:string, cart_subtotal_cents?:int, stalls?:array<int,array<string,mixed>>}
   */
  public static function computeCartFromDb(array $rawItems): array {
    $qty = [];
    $addonSumByFood = [];
    foreach ($rawItems as $i) {
      if (!is_array($i)) continue;
      $fid = (int)($i['food_id'] ?? $i['id'] ?? 0);
      $n = (int)($i['qty'] ?? 0);
      if ($fid < 1 || $n < 1) continue;
      $n = min(20, $n);
      $addonCents = max(0, min(10000, (int)($i['addon_cents'] ?? 0)));
      $prevQty = $qty[$fid] ?? 0;
      $newQty = min(20, $prevQty + $n);
      $addedQty = $newQty - $prevQty;
      $qty[$fid] = $newQty;
      if ($addedQty > 0 && $addonCents > 0) {
        $addonSumByFood[$fid] = ($addonSumByFood[$fid] ?? 0) + ($addonCents * $addedQty);
      }
    }
    if (!$qty || count($qty) > 30) {
      return ['ok' => false, 'error' => 'Your cart is empty.'];
    }

    $ph = implode(',', array_fill(0, count($qty), '?'));
    $rows = q(
      "SELECT f.id, f.vendor_id, f.name, f.price, f.is_available,
              v.name AS vendor_name, v.is_open, v.status AS vendor_status
       FROM foods f
       JOIN vendors v ON v.id = f.vendor_id
       WHERE f.id IN ($ph)",
      array_keys($qty)
    )->fetchAll();

    if (!$rows) {
      return ['ok' => false, 'error' => 'Your cart items could not be found.'];
    }

    $stalls = [];
    $stallQty = [];
    $stallUnitCents = [];
    $cartSubCents = 0;
    foreach ($rows as $r) {
      if (!(int)$r['is_available'] || !(int)$r['is_open'] || $r['vendor_status'] !== 'active') {
        continue;
      }
      $vid = (int)$r['vendor_id'];
      $fid = (int)$r['id'];
      $unitCents = (int)round(((float)$r['price']) * 100);
      $lineCents = ($unitCents * $qty[$fid]) + ($addonSumByFood[$fid] ?? 0);
      if (!isset($stalls[$vid])) {
        $stalls[$vid] = [
          'vendor_id' => $vid,
          'vendor_name' => self::displayStallName((string)$r['vendor_name']),
          'subtotal_cents' => 0,
        ];
      }
      $stalls[$vid]['subtotal_cents'] += $lineCents;
      $stallQty[$vid][$fid] = $qty[$fid];
      $stallUnitCents[$vid][$fid] = $unitCents;
      $cartSubCents += $lineCents;
    }

    foreach ($stalls as $vid => &$st) {
      $cb = ComboService::calculateStallSavingsCents((int)$vid, $stallQty[$vid] ?? [], $stallUnitCents[$vid] ?? []);
      if ($cb['savings_cents'] > 0) {
        $deduct = min($st['subtotal_cents'], $cb['savings_cents']);
        $st['subtotal_cents'] -= $deduct;
        $cartSubCents -= $deduct;
      }
    }
    unset($st);

    if ($cartSubCents <= 0 || !$stalls) {
      return ['ok' => false, 'error' => 'No available items from open stalls in your cart.'];
    }

    ksort($stalls);
    return [
      'ok' => true,
      'cart_subtotal_cents' => $cartSubCents,
      'stalls' => $stalls,
    ];
  }

  /**
   * Validate a voucher code against live DB cart prices and split the discount
   * proportionally across eligible stalls in integer centavos.
   *
   * NOTE ON PER-CUSTOMER LIMIT:
   * Because kiosk customers place guest orders without login accounts, repeat usage
   * is enforced against BOTH `device_id` (random ID persisted in `localStorage` +
   * `wmsu_device_id` cookie) AND normalized `customer_name` (`LOWER(TRIM(...))`).
   * A user who clears browser storage/cookies and enters a different name cannot be
   * linked without account/SMS authentication.
   *
   * @param string $rawCode
   * @param array<int, array<string, mixed>> $cartItems
   * @param array{customer_name?:string, device_id?:string} $customer
   * @param bool $lockRow Pass true inside `POST /api/orders.php` transaction (`SELECT ... FOR UPDATE`)
   * @return array<string, mixed>
   */
  public static function validateAndCalculate(
    string $rawCode,
    array $cartItems,
    array $customer = [],
    bool $lockRow = false
  ): array {
    $code = self::normalizeCode($rawCode);
    if ($code === '' || !preg_match('/^[A-Z0-9]{2,32}$/', $code)) {
      return self::invalid('not_found', 'Code not found');
    }

    $cart = self::computeCartFromDb($cartItems);
    if (!$cart['ok']) {
      return self::invalid('empty_cart', $cart['error'] ?? 'Your cart is empty.');
    }
    $cartSubCents = (int)$cart['cart_subtotal_cents'];
    $stalls = $cart['stalls'];

    $sql = 'SELECT v.*, vd.name AS stall_name
            FROM vouchers v
            LEFT JOIN vendors vd ON vd.id = v.vendor_id
            WHERE v.code = ?' . ($lockRow ? ' FOR UPDATE' : '');
    $v = q($sql, [$code])->fetch();
    if (!$v) {
      return self::invalid('not_found', 'Code not found', $cartSubCents, $stalls);
    }

    if (!(int)$v['is_active']) {
      return self::invalid('inactive', 'Voucher is not active', $cartSubCents, $stalls);
    }

    $now = time();
    if (!empty($v['starts_at']) && strtotime((string)$v['starts_at']) > $now) {
      return self::invalid('not_started', 'Voucher is not active', $cartSubCents, $stalls);
    }
    if (!empty($v['expires_at']) && strtotime((string)$v['expires_at']) < $now) {
      return self::invalid('expired', 'This voucher has expired', $cartSubCents, $stalls);
    }

    if ($v['usage_limit'] !== null && (int)$v['used_count'] >= (int)$v['usage_limit']) {
      return self::invalid('usage_limit', 'Voucher limit reached', $cartSubCents, $stalls);
    }

    $perCustLimit = max(1, (int)($v['per_customer_limit'] ?? 1));
    $deviceId = self::cleanDeviceId($customer['device_id'] ?? '');
    $normName = self::normalizeCustomerName($customer['customer_name'] ?? '');
    if ($deviceId !== '' || $normName !== '') {
      $conds = [];
      $params = [(int)$v['id']];
      if ($deviceId !== '') {
        $conds[] = 'device_id = ?';
        $params[] = $deviceId;
      }
      if ($normName !== '' && mb_strlen($normName) >= 2) {
        $conds[] = 'LOWER(TRIM(customer_name)) = ?';
        $params[] = $normName;
      }
      if ($conds) {
        $windowSql = ($v['per_customer_window'] ?? 'ever') === 'daily'
          ? ' AND DATE(created_at) = CURDATE()'
          : '';
        $usedByCustomer = (int)q(
          'SELECT COUNT(*) FROM voucher_redemptions WHERE voucher_id = ? AND (' . implode(' OR ', $conds) . ')' . $windowSql,
          $params
        )->fetchColumn();
        if ($usedByCustomer >= $perCustLimit) {
          return self::invalid('already_used', "You've already used this voucher", $cartSubCents, $stalls);
        }
      }
    }

    $scope = (string)$v['scope'];
    $targetVid = $v['vendor_id'] !== null ? (int)$v['vendor_id'] : null;
    if ($scope === 'vendor') {
      $stallLabel = self::displayStallName((string)($v['stall_name'] ?? 'this stall'));
      $eligibleCents = ($targetVid !== null && isset($stalls[$targetVid]))
        ? (int)$stalls[$targetVid]['subtotal_cents']
        : 0;
      if ($eligibleCents <= 0) {
        return self::invalid('wrong_vendor', "This voucher is only for {$stallLabel}", $cartSubCents, $stalls);
      }
    } else {
      $eligibleCents = $cartSubCents;
    }

    $minSpendCents = (int)round(((float)$v['min_spend']) * 100);
    if ($eligibleCents < $minSpendCents) {
      $shortCents = $minSpendCents - $eligibleCents;
      $minStr = self::fmtPesoAmount($minSpendCents);
      $shortStr = self::fmtPesoAmount($shortCents);
      return self::invalid(
        'min_spend',
        "Spend at least ₱{$minStr} to use this voucher (add ₱{$shortStr} more)",
        $cartSubCents,
        $stalls
      );
    }

    /* Calculate total discount in integer centavos */
    $val = (float)$v['discount_value'];
    if ($v['discount_type'] === 'percent') {
      $bps = (int)round($val * 100); // e.g., 15.00% -> 1500 bps
      $rawDiscCents = (int)round(($eligibleCents * $bps) / 10000);
      if ($v['max_discount'] !== null) {
        $capCents = (int)round(((float)$v['max_discount']) * 100);
        $rawDiscCents = min($rawDiscCents, $capCents);
      }
    } else {
      $rawDiscCents = (int)round($val * 100);
    }
    $discountTotalCents = max(0, min($rawDiscCents, $eligibleCents));

    /* Split proportionally across eligible stalls; assign centavo remainder to largest eligible stall */
    $eligibleStallIds = ($scope === 'vendor' && $targetVid !== null)
      ? [$targetVid]
      : array_keys($stalls);

    $alloc = [];
    $largestVid = null;
    $largestSub = -1;
    foreach ($stalls as $vid => $st) {
      if (!in_array($vid, $eligibleStallIds, true) || $discountTotalCents === 0 || $eligibleCents === 0) {
        $alloc[$vid] = 0;
        continue;
      }
      $sub = (int)$st['subtotal_cents'];
      $alloc[$vid] = (int)floor(($discountTotalCents * $sub) / $eligibleCents);
      if ($sub > $largestSub) {
        $largestSub = $sub;
        $largestVid = $vid;
      }
    }

    $allocatedSum = array_sum($alloc);
    $remainder = $discountTotalCents - $allocatedSum;
    if ($remainder !== 0 && $largestVid !== null && isset($alloc[$largestVid])) {
      $alloc[$largestVid] = min((int)$stalls[$largestVid]['subtotal_cents'], $alloc[$largestVid] + $remainder);
    }

    $perStall = [];
    $perStallMap = [];
    foreach ($stalls as $vid => $st) {
      $subCents = (int)$st['subtotal_cents'];
      $discCents = (int)($alloc[$vid] ?? 0);
      $payCents = max(0, $subCents - $discCents);
      $entry = [
        'vendor_id' => $vid,
        'vendor_name' => $st['vendor_name'],
        'subtotal' => round($subCents / 100, 2),
        'discount_amount' => round($discCents / 100, 2),
        'payable' => round($payCents / 100, 2),
        'subtotal_cents' => $subCents,
        'discount_cents' => $discCents,
        'payable_cents' => $payCents,
      ];
      $perStall[] = $entry;
      $perStallMap[$vid] = $entry;
    }

    $newTotalCents = max(0, $cartSubCents - $discountTotalCents);
    $discFmt = number_format($discountTotalCents / 100, 2, '.', ',');

    return [
      'valid' => true,
      'reason_code' => 'ok',
      'voucher_id' => (int)$v['id'],
      'code' => (string)$v['code'],
      'scope' => $scope,
      'vendor_id' => $targetVid,
      'message' => "{$v['code']} applied: -₱{$discFmt}",
      'subtotal' => round($cartSubCents / 100, 2),
      'discount_total' => round($discountTotalCents / 100, 2),
      'new_total' => round($newTotalCents / 100, 2),
      'subtotal_cents' => $cartSubCents,
      'discount_total_cents' => $discountTotalCents,
      'new_total_cents' => $newTotalCents,
      'per_stall' => $perStall,
      'per_stall_map' => $perStallMap,
    ];
  }

  /**
   * @param array<int, array<string, mixed>> $stalls
   * @return array<string, mixed>
   */
  private static function invalid(string $reasonCode, string $msg, int $cartSubCents = 0, array $stalls = []): array {
    $perStall = [];
    foreach ($stalls as $vid => $st) {
      $sub = (int)$st['subtotal_cents'];
      $perStall[] = [
        'vendor_id' => $vid,
        'vendor_name' => $st['vendor_name'],
        'subtotal' => round($sub / 100, 2),
        'discount_amount' => 0.0,
        'payable' => round($sub / 100, 2),
      ];
    }
    return [
      'valid' => false,
      'reason_code' => $reasonCode,
      'message' => $msg,
      'subtotal' => round($cartSubCents / 100, 2),
      'discount_total' => 0.0,
      'new_total' => round($cartSubCents / 100, 2),
      'per_stall' => $perStall,
    ];
  }
}
