<?php
// Link curto do CRM: somarmarketing.com/r/CODIGO -> destino com UTM (e conta o clique)
$c = strtolower(preg_replace('/[^a-z0-9]/i', '', $_GET['c'] ?? trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/r')));
$c = substr($c, 0, 12);
if ($c === '') { header('Location: https://somarmarketing.com/', true, 302); exit; }
$ch = curl_init('https://wyqbtqqtpkbtmjkcrlxf.supabase.co/rest/v1/rpc/crm_link_hit');
curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 6, CURLOPT_POST => 1,
  CURLOPT_POSTFIELDS => json_encode(['p_code' => $c]),
  CURLOPT_HTTPHEADER => ['apikey: sb_publishable_5mw7T1Zv8hwoQUXw4EAfIw_syrKClXE', 'Content-Type: application/json']]);
$u = json_decode((string)curl_exec($ch), true); curl_close($ch);
header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');
if (is_string($u) && preg_match('#^https://#', $u)) { header('Location: ' . $u, true, 302); exit; }
http_response_code(404); echo 'Link não encontrado.';
