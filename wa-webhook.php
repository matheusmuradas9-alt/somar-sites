<?php
$cfg = require __DIR__.'/wa-config.php';
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  if (($_GET['hub_mode'] ?? '') === 'subscribe' && hash_equals($cfg['verify_token'], (string)($_GET['hub_verify_token'] ?? ''))) {
    header('Content-Type: text/plain'); echo $_GET['hub_challenge'] ?? ''; exit;
  }
  http_response_code(403); exit;
}
$raw = file_get_contents('php://input');
if ($cfg['app_secret'] !== '') {
  $sig = $_SERVER['HTTP_X_HUB_SIGNATURE_256'] ?? '';
  if (!hash_equals('sha256='.hash_hmac('sha256', $raw, $cfg['app_secret']), $sig)) { http_response_code(401); exit; }
}
@file_put_contents(__DIR__.'/wa-data/inbox.jsonl', date('c')."\t".$raw."\n", FILE_APPEND|LOCK_EX);
http_response_code(200); echo 'ok';
if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
if (!empty($cfg['supabase_url'])) {
  $ch = curl_init($cfg['supabase_url'].'/rest/v1/rpc/wa_ingest');
  curl_setopt_array($ch,[CURLOPT_POST=>1,CURLOPT_RETURNTRANSFER=>1,CURLOPT_TIMEOUT=>8,
    CURLOPT_HTTPHEADER=>['Content-Type: application/json','apikey: '.$cfg['supabase_key'],'Authorization: Bearer '.$cfg['supabase_key']],
    CURLOPT_POSTFIELDS=>json_encode(['p_secret'=>$cfg['ingest_secret'],'p_business'=>$cfg['business'],'p_payload'=>json_decode($raw,true)])]);
  $res = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  if ($code >= 300) @file_put_contents(__DIR__.'/wa-data/erros.log', date('c')."\t$code\t$res\n", FILE_APPEND);
}
$j = json_decode($raw, true);
foreach (($j['entry'] ?? []) as $e) foreach (($e['changes'] ?? []) as $c) {
  $v = $c['value'] ?? []; $names = [];
  foreach (($v['contacts'] ?? []) as $ct) $names[$ct['wa_id'] ?? ''] = $ct['profile']['name'] ?? '';
  foreach (($v['messages'] ?? []) as $m) {
    $from = $m['from'] ?? ''; $nome = $names[$from] ?? ''; if ($from === '5521000000000') continue; // teste do funil: grava no CRM, sem e-mail
    $txt = $m['text']['body'] ?? ($m['button']['text'] ?? ($m['interactive']['button_reply']['title'] ?? '['.($m['type'] ?? '?').']'));
    if ($cfg['forward']) { $ch = curl_init($cfg['forward']); curl_setopt_array($ch,[CURLOPT_POST=>1,CURLOPT_POSTFIELDS=>$raw,CURLOPT_HTTPHEADER=>['Content-Type: application/json'],CURLOPT_TIMEOUT=>5,CURLOPT_RETURNTRANSFER=>1]); curl_exec($ch); curl_close($ch); }
    $h = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nFrom: Casa Amarela WhatsApp <{$cfg['from']}>\r\n";
    $body = '<p><b>'.htmlspecialchars($nome ?: $from).'</b> (+'.htmlspecialchars($from).') escreveu:</p><blockquote>'.nl2br(htmlspecialchars($txt)).'</blockquote><p><a href="https://wa.me/'.rawurlencode($from).'">Abrir conversa</a></p>';
    foreach ($cfg['alertas'] as $to) @mail($to, '=?UTF-8?B?'.base64_encode('[WhatsApp Casa Amarela] '.($nome ?: $from)).'?=', $body, $h, '-f'.$cfg['from']);
  }
}
