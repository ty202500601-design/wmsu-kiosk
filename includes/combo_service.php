<?php
declare(strict_types=1);

/**
 * Active DB combo loader & centavo-exact bundle savings calculator.
 * Keeps `foods` item count untouched (13 items on Crimson Snack Stop) while
 * honoring exact combo bundle prices (e.g. ₱40 / ₱50 / ₱70) in kiosk, cart,
 * vouchers, and server-side order creation.
 */
final class ComboService {
  /** @var array<int, array<string, mixed>>|null */
  private static ?array $cache = null;

  /**
   * @return array<int, array<string, mixed>>
   */
  public static function listActive(bool $refresh = false): array {
    if (!$refresh && self::$cache !== null) {
      return self::$cache;
    }
    try {
      $combos = q(
        "SELECT c.id, c.vendor_id, c.slug, c.name, c.description, c.badge,
                c.price, c.regular_price, c.image_path, c.thumb_path, c.is_active
         FROM combos c
         JOIN vendors v ON v.id = c.vendor_id
         WHERE c.is_active = 1 AND v.status = 'active'
         ORDER BY c.id ASC"
      )->fetchAll();
      if (!$combos) {
        self::$cache = [];
        return [];
      }

      $ids = array_map(fn($c) => (int)$c['id'], $combos);
      $ph = implode(',', array_fill(0, count($ids), '?'));
      $itemRows = q(
        "SELECT ci.combo_id, ci.food_id, ci.qty, ci.sort_order
         FROM combo_items ci
         JOIN foods f ON f.id = ci.food_id
         WHERE ci.combo_id IN ($ph) AND f.is_available = 1
         ORDER BY ci.combo_id ASC, ci.sort_order ASC, ci.id ASC",
        $ids
      )->fetchAll();

      $byCombo = [];
      foreach ($itemRows as $ir) {
        $byCombo[(int)$ir['combo_id']][] = [
          'food_id' => (int)$ir['food_id'],
          'qty' => max(1, (int)$ir['qty']),
          'sort_order' => (int)$ir['sort_order'],
        ];
      }

      $out = [];
      foreach ($combos as $c) {
        $cid = (int)$c['id'];
        $its = $byCombo[$cid] ?? [];
        if (count($its) < 2) continue;
        $out[] = [
          'id' => $cid,
          'vendor_id' => (int)$c['vendor_id'],
          'slug' => (string)$c['slug'],
          'name' => (string)$c['name'],
          'description' => (string)$c['description'],
          'badge' => (string)$c['badge'],
          'price' => (float)$c['price'],
          'regular_price' => (float)$c['regular_price'],
          'image_path' => $c['image_path'],
          'thumb_path' => $c['thumb_path'],
          'is_active' => (int)$c['is_active'],
          'items' => $its,
        ];
      }
      self::$cache = $out;
      return $out;
    } catch (\Throwable $e) {
      self::$cache = [];
      return [];
    }
  }

  /**
   * Compute greedy combo bundle savings (in integer centavos) for a single stall.
   *
   * @param int $vendorId
   * @param array<int, int> $qtyByFoodId
   * @param array<int, int> $unitCentsByFoodId
   * @return array{savings_cents:int, applied:array<int, array{slug:string, name:string, sets:int, savings_cents:int}>}
   */
  public static function calculateStallSavingsCents(
    int $vendorId,
    array $qtyByFoodId,
    array $unitCentsByFoodId
  ): array {
    $combos = array_values(array_filter(
      self::listActive(),
      fn($c) => (int)$c['vendor_id'] === $vendorId
    ));
    if (!$combos || !$qtyByFoodId) {
      return ['savings_cents' => 0, 'applied' => []];
    }

    $candidates = [];
    foreach ($combos as $c) {
      $regSetCents = 0;
      $valid = true;
      foreach ($c['items'] as $ci) {
        $fid = (int)$ci['food_id'];
        if (!isset($unitCentsByFoodId[$fid])) {
          $valid = false;
          break;
        }
        $regSetCents += $unitCentsByFoodId[$fid] * (int)$ci['qty'];
      }
      if (!$valid) continue;
      $comboSetCents = (int)round(((float)$c['price']) * 100);
      $savePerSet = $regSetCents - $comboSetCents;
      if ($savePerSet <= 0) continue;
      $c['_save_per_set'] = $savePerSet;
      $candidates[] = $c;
    }

    if (!$candidates) {
      return ['savings_cents' => 0, 'applied' => []];
    }

    usort($candidates, fn($a, $b) => ($b['_save_per_set'] <=> $a['_save_per_set']) ?: ($a['id'] <=> $b['id']));

    $rem = $qtyByFoodId;
    $totalSaveCents = 0;
    $applied = [];

    foreach ($candidates as $c) {
      $sets = PHP_INT_MAX;
      foreach ($c['items'] as $ci) {
        $fid = (int)$ci['food_id'];
        $need = max(1, (int)$ci['qty']);
        $have = (int)($rem[$fid] ?? 0);
        $sets = min($sets, intdiv($have, $need));
      }
      if ($sets < 1 || $sets === PHP_INT_MAX) continue;
      foreach ($c['items'] as $ci) {
        $fid = (int)$ci['food_id'];
        $rem[$fid] -= $sets * max(1, (int)$ci['qty']);
      }
      $save = $sets * (int)$c['_save_per_set'];
      $totalSaveCents += $save;
      $applied[] = [
        'slug' => (string)$c['slug'],
        'name' => (string)$c['name'],
        'sets' => $sets,
        'savings_cents' => $save,
      ];
    }

    return [
      'savings_cents' => $totalSaveCents,
      'applied' => $applied,
    ];
  }
}
