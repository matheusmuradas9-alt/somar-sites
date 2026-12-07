<?php
// Aviso de lead por e-mail + confirmação para o lead. Roda no servidor da Hostinger (PHP mail()).
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"ok":false}'; exit; }
$cfg = require __DIR__ . '/lead-config.php';
$raw = file_get_contents('php://input', false, null, 0, 20000);
$d = json_decode($raw, true);
if (!is_array($d) || !empty($d['website'])) { echo '{"ok":true}'; exit; } // honeypot
// limite simples por IP: 5 envios / 10 min
$ip = preg_replace('/[^0-9a-f:.]/i', '', $_SERVER['REMOTE_ADDR'] ?? '');
$rl = sys_get_temp_dir() . '/lead_' . md5($cfg['tag'] . $ip);
$hist = array_filter(array_map('intval', explode(',', @file_get_contents($rl) ?: '')), fn($t) => $t > time() - 600);
if (count($hist) >= 5) { http_response_code(429); echo '{"ok":false}'; exit; }
$hist[] = time(); @file_put_contents($rl, implode(',', $hist));
$clean = fn($s, $n = 300) => trim(mb_substr(str_replace(["\r", "\0"], '', (string)$s), 0, $n));
$nome = $clean($d['nome'] ?? '', 100);
$tel = preg_replace('/\D/', '', $d['tel'] ?? '');
$email = filter_var($clean($d['email'] ?? '', 160), FILTER_VALIDATE_EMAIL) ?: '';
if ($nome === '' || strlen($tel) < 10) { http_response_code(400); echo '{"ok":false}'; exit; }
$campos = [];
foreach ((array)($d['campos'] ?? []) as $k => $v) { if (count($campos) < 25) $campos[$clean($k, 60)] = $clean($v, 600); }
$tag = $cfg['tag'];
$titulo = $clean($d['titulo'] ?? '', 120);
$wa = 'https://wa.me/' . ((strlen($tel) <= 11) ? '55' : '') . $tel;
$enc = fn($s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
$from = $cfg['from_name'] ? $enc($cfg['from_name']) . ' <' . $cfg['from'] . '>' : $cfg['from'];
$h = fn($s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
// 1) aviso interno
$linhas = "<tr><td><b>Nome</b></td><td>{$h($nome)}</td></tr><tr><td><b>WhatsApp</b></td><td><a href=\"{$h($wa)}\">{$h($tel)}</a></td></tr>"
  . ($email ? "<tr><td><b>E-mail</b></td><td>{$h($email)}</td></tr>" : '');
foreach ($campos as $k => $v) $linhas .= "<tr><td><b>{$h($k)}</b></td><td>{$h($v)}</td></tr>";
$html = "<div style=\"font-family:Arial,sans-serif;font-size:14px\"><p><b>[{$h($tag)}] Lead novo</b> · {$h($titulo)}</p><table cellpadding=\"6\" style=\"border-collapse:collapse\">$linhas</table>"
  . "<p><a href=\"{$h($wa)}\">Abrir conversa no WhatsApp</a> · <a href=\"{$h($cfg['crm'])}\">Abrir o CRM</a></p><p style=\"color:#888\">Enviado pelo site " . $h($_SERVER['HTTP_HOST'] ?? '') . ' em ' . date('d/m/Y H:i') . "</p></div>";
$hd = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nFrom: $from\r\n" . ($email ? "Reply-To: $email\r\n" : '');
$ok1 = @mail(implode(',', $cfg['alertas']), $enc("[$tag] Lead novo · " . ($titulo ?: '') . " · $nome"), $html, $hd, '-f' . $cfg['from']);
// 2) confirmação para o lead
$ok2 = null;
if ($email && !empty($cfg['confirmacao'])) {
  $primeiro = explode(' ', $nome)[0];
  $corpo = str_replace(['{nome}', '{tel}'], [$h($primeiro), $h($tel)], $cfg['confirmacao']['html']);
  $hd2 = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nFrom: $from\r\nReply-To: {$cfg['from']}\r\n";
  $ok2 = @mail($email, $enc(str_replace('{nome}', $primeiro, $cfg['confirmacao']['assunto'])), $corpo, $hd2, '-f' . $cfg['from']);
}
echo json_encode(['ok' => (bool)$ok1, 'confirmacao' => $ok2]);
