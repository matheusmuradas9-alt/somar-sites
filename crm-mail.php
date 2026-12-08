<?php
// Envia um e-mail da fila do CRM (crm_emails). Chamado pelo Supabase com id + token do próprio e-mail.
// Sem segredo aqui: só quem conhece o token daquele e-mail consegue disparar, e só uma vez.
header('Content-Type: application/json'); header('X-Robots-Tag: noindex'); header('Cache-Control: no-store');
$id = $_GET['id'] ?? ''; $t = $_GET['t'] ?? '';
if (!ctype_digit($id) || !preg_match('/^[0-9a-f-]{36}$/', $t)) { http_response_code(400); exit('{"ok":false}'); }
const SB = 'https://wyqbtqqtpkbtmjkcrlxf.supabase.co/rest/v1/rpc/';
const PUB = 'sb_publishable_5mw7T1Zv8hwoQUXw4EAfIw_syrKClXE';
function rpc($fn, $args) {
  $ch = curl_init(SB . $fn);
  curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 15, CURLOPT_POST => 1,
    CURLOPT_POSTFIELDS => json_encode($args),
    CURLOPT_HTTPHEADER => ['apikey: ' . PUB, 'Content-Type: application/json']]);
  $out = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  return [$code, json_decode((string)$out, true)];
}
[$code, $rows] = rpc('crm_email_claim', ['p_id' => (int)$id, 'p_token' => $t]);
if ($code !== 200 || !is_array($rows) || !$rows) { echo '{"ok":false,"motivo":"nada na fila"}'; exit; }
$e = $rows[0];
$to = filter_var($e['to_email'] ?? '', FILTER_VALIDATE_EMAIL);
$from = filter_var($e['from_email'] ?? '', FILTER_VALIDATE_EMAIL);
if (!$to || !$from) { rpc('crm_email_done', ['p_id' => (int)$id, 'p_token' => $t, 'p_ok' => false, 'p_err' => 'endereço inválido']); exit('{"ok":false}'); }
$enc = fn($s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
$name = str_replace(["\r", "\n"], '', $e['from_name'] ?? '');
$hd = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\nFrom: " . $enc($name) . " <$from>\r\nReply-To: $from\r\n";
$ok = @mail($to, $enc(str_replace(["\r", "\n"], ' ', $e['subject'] ?? '')), chunk_split(base64_encode($e['html'] ?? '')), $hd, '-f' . $from);
rpc('crm_email_done', ['p_id' => (int)$id, 'p_token' => $t, 'p_ok' => (bool)$ok, 'p_err' => $ok ? null : 'mail() falhou']);
echo json_encode(['ok' => (bool)$ok]);
