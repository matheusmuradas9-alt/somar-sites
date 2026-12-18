<?php
// Webhook do formulário nativo da Meta (Lead Ads) da Página do Praia Shopping.
// Sem segredo aqui: a verificação e a assinatura são conferidas no CRM (Supabase), com os segredos guardados no Vault.
header('X-Robots-Tag: noindex'); header('Cache-Control: no-store');
const SB = 'https://wyqbtqqtpkbtmjkcrlxf.supabase.co/rest/v1/rpc/';
const PUB = 'sb_publishable_5mw7T1Zv8hwoQUXw4EAfIw_syrKClXE';
function rpc($fn, $args) {
  $ch = curl_init(SB . $fn);
  curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 10, CURLOPT_POST => 1,
    CURLOPT_POSTFIELDS => json_encode($args, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
    CURLOPT_HTTPHEADER => ['apikey: ' . PUB, 'Authorization: Bearer ' . PUB, 'Content-Type: application/json']]);
  $out = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  return [$code, json_decode((string)$out, true)];
}
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  // verificação da assinatura do webhook no painel da Meta
  $mode = $_GET['hub_mode'] ?? ''; $tok = (string)($_GET['hub_verify_token'] ?? ''); $ch = (string)($_GET['hub_challenge'] ?? '');
  [$code, $ok] = rpc('meta_leadgen_verify', ['p_token' => $tok]);
  if ($mode === 'subscribe' && $code === 200 && $ok === true && preg_match('/^[A-Za-z0-9_-]{1,200}$/', $ch)) { header('Content-Type: text/plain'); echo $ch; exit; }
  http_response_code(403); exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
$raw = file_get_contents('php://input', false, null, 0, 200000);
$sig = $_SERVER['HTTP_X_HUB_SIGNATURE_256'] ?? '';
[$code] = rpc('meta_leadgen_receive', ['p_body' => $raw, 'p_sig' => $sig]);
// 200 para a Meta não reenviar sem fim; o CRM recusa o que não tiver assinatura válida
header('Content-Type: application/json'); echo json_encode(['ok' => $code === 200]);
