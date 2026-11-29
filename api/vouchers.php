<?php
/* Admin & Vendor Voucher Management API:
 * GET /api/vouchers.php                  -> list vouchers (admin: all, vendor: own stall only)
 * GET /api/vouchers.php?redemptions=ID   -> redemption log + total discount given for one voucher
 * POST /api/vouchers.php                 -> create voucher
 * PATCH /api/vouchers.php?id=ID          -> edit voucher or toggle is_active
 * DELETE /api/vouchers.php?id=ID         -> delete voucher
 */
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/voucher_service.php';

$m = $_SERVER['REQUEST_METHOD'];
$u = need_role('vendor', 'admin');
$isVendor = $u['role'] === 'vendor';
$ownVid = $isVendor ? my_vendor_id($u) : null;

function owned_voucher(int $id, ?int $ownVid): array {
  $v = q('SELECT v.*, vd.name AS vendor_name FROM vouchers v LEFT JOIN vendors vd ON vd.id = v.vendor_id WHERE v.id = ?', [$id])->fetch();
  if (!$v) fail('Voucher not found.', 404);
  if ($ownVid !== null && ($v['scope'] !== 'vendor' || (int)$v['vendor_id'] !== $ownVid)) {
    fail('You can only manage vouchers belonging to your own stall.', 403);
  }
  return $v;
}

function parse_voucher_dt($val, string $field): ?string {
  if ($val === null) return null;
  $s = trim((string)$val);
  if ($s === '') return null;
  $ts = strtotime($s);
  if ($ts === false) fail("Invalid date/time for $field.", 422, [$field => 'Enter a valid date and time.']);
  return date('Y-m-d H:i:s', $ts);
}

if ($m === 'GET') {
  if (isset($_GET['redemptions'])) {
    $vid = id('redemptions');
    $v = owned_voucher($vid, $ownVid);
    $rows = q(
      'SELECT vr.id, vr.order_id, vr.customer_name, vr.discount_amount, vr.created_at,
              o.order_no, COALESCE(p.order_code, o.order_code, o.track_code) AS order_code, o.total AS order_total, o.order_status
       FROM voucher_redemptions vr
       LEFT JOIN orders o ON o.id = vr.order_id
       LEFT JOIN payments p ON p.order_id = o.id
       WHERE vr.voucher_id = ?
       ORDER BY vr.id DESC
       LIMIT 300',
      [$vid]
    )->fetchAll();
    $totalDiscount = (float)q('SELECT COALESCE(SUM(discount_amount), 0) FROM voucher_redemptions WHERE voucher_id = ?', [$vid])->fetchColumn();
    respond([
      'voucher' => [
        'id' => (int)$v['id'],
        'code' => $v['code'],
        'description' => $v['description'],
        'used_count' => (int)$v['used_count'],
        'usage_limit' => $v['usage_limit'] !== null ? (int)$v['usage_limit'] : null,
      ],
      'total_discount_given' => round($totalDiscount, 2),
      'redemptions' => $rows,
    ]);
  }

  $w = $isVendor ? 'v.scope = "vendor" AND v.vendor_id = ?' : '1=1';
  $p = $isVendor ? [$ownVid] : [];
  $rows = q(
    "SELECT v.*, vd.name AS vendor_name,
            COALESCE((SELECT SUM(vr.discount_amount) FROM voucher_redemptions vr WHERE vr.voucher_id = v.id), 0) AS total_discount_given
     FROM vouchers v
     LEFT JOIN vendors vd ON vd.id = v.vendor_id
     WHERE $w
     ORDER BY v.is_active DESC, v.id DESC",
    $p
  )->fetchAll();
  respond($rows);
}

if ($m === 'POST' || $m === 'PATCH') {
  $b = body();
  $existing = $m === 'PATCH' ? owned_voucher(id(), $ownVid) : null;

  /* Quick activate / deactivate toggle */
  if ($m === 'PATCH' && count($b) === 1 && array_key_exists('is_active', $b)) {
    $active = !empty($b['is_active']) ? 1 : 0;
    q('UPDATE vouchers SET is_active = ? WHERE id = ?', [$active, $existing['id']]);
    audit('voucher.toggle', "id={$existing['id']} code={$existing['code']} active=$active");
    respond(['id' => (int)$existing['id'], 'is_active' => $active]);
  }

  $code = VoucherService::normalizeCode((string)($b['code'] ?? ($existing['code'] ?? '')));
  if (!preg_match('/^[A-Z0-9]{4,20}$/', $code)) {
    fail('Voucher code must be 4–20 uppercase letters or numbers (A–Z, 0–9).', 422, ['code' => 'Use 4–20 characters (A–Z, 0–9 only).']);
  }
  $dup = q('SELECT id FROM vouchers WHERE code = ? AND id <> ?', [$code, $existing['id'] ?? 0])->fetch();
  if ($dup) {
    fail("Voucher code \"$code\" already exists.", 409, ['code' => 'Code is already in use.']);
  }

  $desc = str($b, 'description', 0, 255, false) ?? '';
  $dtype = one_of($b, 'discount_type', ['percent', 'fixed']);
  $dval = num($b, 'discount_value', 0.01, $dtype === 'percent' ? 100.00 : 50000.00);

  $maxDisc = null;
  if ($dtype === 'percent' && isset($b['max_discount']) && $b['max_discount'] !== '' && $b['max_discount'] !== null) {
    $maxDisc = num($b, 'max_discount', 1.00, 50000.00);
  }
  $minSpend = (isset($b['min_spend']) && $b['min_spend'] !== '' && $b['min_spend'] !== null)
    ? num($b, 'min_spend', 0.00, 50000.00)
    : 0.00;

  if ($isVendor) {
    $scope = 'vendor';
    $vendorId = $ownVid;
  } else {
    $scope = one_of($b, 'scope', ['all', 'vendor']);
    if ($scope === 'vendor') {
      $vendorId = (int)($b['vendor_id'] ?? 0);
      if ($vendorId < 1 || !q('SELECT 1 FROM vendors WHERE id = ?', [$vendorId])->fetch()) {
        fail('Select a valid stall for a stall-specific voucher.', 422, ['vendor_id' => 'Required for stall scope.']);
      }
    } else {
      $vendorId = null;
    }
  }

  $startsAt = array_key_exists('starts_at', $b) ? parse_voucher_dt($b['starts_at'], 'starts_at') : ($existing['starts_at'] ?? null);
  $expiresAt = array_key_exists('expires_at', $b) ? parse_voucher_dt($b['expires_at'], 'expires_at') : ($existing['expires_at'] ?? null);
  if ($startsAt && $expiresAt && strtotime($expiresAt) <= strtotime($startsAt)) {
    fail('Expiry date must be after the start date.', 422, ['expires_at' => 'Must be later than start date.']);
  }

  $usageLimit = null;
  if (isset($b['usage_limit']) && $b['usage_limit'] !== '' && $b['usage_limit'] !== null) {
    $ul = filter_var($b['usage_limit'], FILTER_VALIDATE_INT);
    if ($ul === false || $ul < 1 || $ul > 1000000) {
      fail('Usage limit must be a whole number of 1 or more (or leave blank for unlimited).', 422, ['usage_limit' => 'Invalid usage limit.']);
    }
    $usageLimit = (int)$ul;
  }

  $perCust = isset($b['per_customer_limit']) && $b['per_customer_limit'] !== ''
    ? filter_var($b['per_customer_limit'], FILTER_VALIDATE_INT)
    : 1;
  if ($perCust === false || $perCust < 1 || $perCust > 100) {
    fail('Per-customer limit must be between 1 and 100.', 422, ['per_customer_limit' => 'Must be 1–100.']);
  }
  $perWindow = isset($b['per_customer_window']) ? one_of($b, 'per_customer_window', ['ever', 'daily']) : ($existing['per_customer_window'] ?? 'ever');
  $isActive = array_key_exists('is_active', $b) ? (!empty($b['is_active']) ? 1 : 0) : (int)($existing['is_active'] ?? 1);

  if ($m === 'POST') {
    q(
      'INSERT INTO vouchers (
        code, description, discount_type, discount_value, max_discount, min_spend,
        scope, vendor_id, starts_at, expires_at, usage_limit,
        per_customer_limit, per_customer_window, is_active, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        $code, $desc, $dtype, $dval, $maxDisc, $minSpend,
        $scope, $vendorId, $startsAt, $expiresAt, $usageLimit,
        (int)$perCust, $perWindow, $isActive, (int)$u['id']
      ]
    );
    $newId = (int)db()->lastInsertId();
    audit('voucher.create', "id=$newId code=$code scope=$scope");
    respond(['id' => $newId, 'code' => $code], 201);
  }

  q(
    'UPDATE vouchers SET
      code = ?, description = ?, discount_type = ?, discount_value = ?, max_discount = ?, min_spend = ?,
      scope = ?, vendor_id = ?, starts_at = ?, expires_at = ?, usage_limit = ?,
      per_customer_limit = ?, per_customer_window = ?, is_active = ?
     WHERE id = ?',
    [
      $code, $desc, $dtype, $dval, $maxDisc, $minSpend,
      $scope, $vendorId, $startsAt, $expiresAt, $usageLimit,
      (int)$perCust, $perWindow, $isActive, $existing['id']
    ]
  );
  audit('voucher.update', "id={$existing['id']} code=$code");
  respond(['id' => (int)$existing['id'], 'code' => $code]);
}

if ($m === 'DELETE') {
  $v = owned_voucher(id(), $ownVid);
  q('DELETE FROM vouchers WHERE id = ?', [$v['id']]);
  audit('voucher.delete', "id={$v['id']} code={$v['code']}");
  respond();
}

fail('Method not allowed.', 405);
