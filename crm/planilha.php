<?php
// Espelho do CRM para a planilha (IMPORTDATA do Google Sheets). Só leitura, protegido por chave.
$k = $_GET['k'] ?? ''; $b = $_GET['b'] ?? '';
if (!preg_match('/^[a-f0-9]{24,64}$/', $k) || ($b !== '' && !in_array($b, ['praia','angra','arataca','somar'], true))) { http_response_code(403); exit('forbidden'); }
$url = 'https://wyqbtqqtpkbtmjkcrlxf.supabase.co/rest/v1/rpc/crm_sheet?k=' . $k . ($b !== '' ? '&b=' . $b : '');
$ch = curl_init($url);
curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 20, CURLOPT_HTTPHEADER => [
  'apikey: sb_publishable_5mw7T1Zv8hwoQUXw4EAfIw_syrKClXE', 'Accept: text/csv']]);
$out = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
header('Content-Type: text/csv; charset=utf-8'); header('Cache-Control: no-store'); header('X-Robots-Tag: noindex');
if ($code !== 200) { http_response_code(502); exit("erro,$code"); }
echo $out;
