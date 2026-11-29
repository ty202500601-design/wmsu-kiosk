<?php
/* POST /api/voucher_apply.php — Rate-limited server-side voucher preview & proportional stall split */
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/voucher_service.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  fail('Method not allowed.', 405);
}

/* Rate-limit: max 10 attempts per 60 seconds per session AND per client IP */
function check_voucher_rate_limit(int $maxTries = 10, int $windowSec = 60): void {
  $now = time();
  $cutoff = $now - $windowSec;

  $sessHits = array_values(array_filter($_SESSION['voucher_rl'] ?? [], fn($t) => is_int($t) && $t > $cutoff));
  if (count($sessHits) >= $maxTries) {
    fail('Too many voucher attempts. Please wait a minute and try again.', 429);
  }
  $sessHits[] = $now;
  $_SESSION['voucher_rl'] = $sessHits;

  $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
  $rlFile = rtrim(sys_get_temp_dir(), '/\\') . '/wmsu_vrl_' . substr(sha1($ip), 0, 20) . '.json';
  $fp = @fopen($rlFile, 'c+');
  if ($fp) {
    if (@flock($fp, LOCK_EX)) {
      $raw = stream_get_contents($fp);
      $ipHits = is_string($raw) && $raw !== '' ? (json_decode($raw, true) ?: []) : [];
      $ipHits = array_values(array_filter($ipHits, fn($t) => is_int($t) && $t > $cutoff));
      if (count($ipHits) >= $maxTries) {
        @flock($fp, LOCK_UN);
        @fclose($fp);
        fail('Too many voucher attempts. Please wait a minute and try again.', 429);
      }
      $ipHits[] = $now;
      ftruncate($fp, 0);
      rewind($fp);
      fwrite($fp, json_encode($ipHits));
      @flock($fp, LOCK_UN);
    }
    @fclose($fp);
  }
}

check_voucher_rate_limit(10, 60);

$b = body();
$rawCode = (string)($b['code'] ?? '');
$cart = is_array($b['cart'] ?? null) ? $b['cart'] : [];
$customerName = (string)($b['customer_name'] ?? '');
$deviceId = (string)($b['device_id'] ?? '');

$res = VoucherService::validateAndCalculate(
  $rawCode,
  $cart,
  ['customer_name' => $customerName, 'device_id' => $deviceId],
  false
);

/* Strip internal centavo/map fields and never expose other voucher metadata */
$perStall = array_map(fn($s) => [
  'vendor_id' => $s['vendor_id'],
  'vendor_name' => $s['vendor_name'],
  'subtotal' => $s['subtotal'],
  'discount_amount' => $s['discount_amount'],
  'payable' => $s['payable'],
], $res['per_stall'] ?? []);

respond([
  'valid' => (bool)$res['valid'],
  'reason_code' => (string)($res['reason_code'] ?? ''),
  'code' => $res['valid'] ? (string)$res['code'] : VoucherService::normalizeCode($rawCode),
  'message' => (string)$res['message'],
  'subtotal' => (float)$res['subtotal'],
  'discount_total' => (float)$res['discount_total'],
  'new_total' => (float)$res['new_total'],
  'per_stall' => $perStall,
]);
