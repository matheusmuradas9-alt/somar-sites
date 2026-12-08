<?php
// Aviso por e-mail quando o robô do WhatsApp precisa de uma pessoa. Chamado pelo Supabase.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
$j = json_decode(file_get_contents('php://input'), true) ?: [];
if (($j['k'] ?? '') !== 'ca67745252019d2ae7e01a946458cb7b56e16c69') { http_response_code(403); exit; }
$biz = ['praia' => 'Praia Shopping', 'angra' => 'Casa Amarela', 'arataca' => 'Arataca', 'somar' => 'SOMAR'][$j['business'] ?? ''] ?? 'CRM';
$to = array_filter(array_map('trim', (array)($j['to'] ?? [])), fn($e) => filter_var($e, FILTER_VALIDATE_EMAIL));
$ok_to = ['matheus.muradas9@gmail.com','gabrieelsouzah@gmail.com'];
$to = array_values(array_filter($to, fn($e) => in_array(strtolower($e), $ok_to, true) || str_ends_with(strtolower($e), '@somarmarketing.com')));
if (!$to) $to = ['matheus.muradas9@gmail.com'];
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$wa = preg_replace('/\D/', '', $j['wa_id'] ?? '');
$body = '<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2433">'
  . '<p><b>' . $h($biz) . ' · precisa de atendimento humano</b></p>'
  . '<p>Motivo: <b>' . $h($j['reason'] ?? '') . '</b></p>'
  . '<p>Contato: ' . $h($j['name'] ?? '') . ' · +' . $h($wa) . '</p>'
  . '<p>Última mensagem: <i>' . nl2br($h($j['last'] ?? '')) . '</i></p>'
  . '<p><a href="https://somarmarketing.com/crm/">Abrir o CRM</a> · <a href="https://wa.me/' . $h($wa) . '">wa.me/' . $h($wa) . '</a></p>'
  . '<p style="color:#7b8494;font-size:12px">O robô fica pausado nesta conversa até alguém responder pelo CRM.</p></div>';
$hd = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nFrom: SOMAR CRM <somaagenciamkt@somarmarketing.com>\r\n";
$subj = '=?UTF-8?B?' . base64_encode('[' . $biz . '] Atendimento: ' . ($j['reason'] ?? '') . ' · ' . ($j['name'] ?: '+' . $wa)) . '?=';
$ok = 0; foreach ($to as $t) $ok += @mail($t, $subj, $body, $hd, '-fsomaagenciamkt@somarmarketing.com') ? 1 : 0;
header('Content-Type: application/json'); echo json_encode(['ok' => $ok > 0]);
