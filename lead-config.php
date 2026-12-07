<?php
return [
 'tag' => 'SOMAR',
 'from' => 'somaagenciamkt@somarmarketing.com',
 'from_name' => 'SOMAR',
 'alertas' => ['matheus.muradas9@gmail.com','somaagenciamkt@somarmarketing.com'],
 'crm' => 'https://linha-dagua-prospeccao-ativa.lovable.app/funil',
 'confirmacao' => [
  'assunto' => '{nome}, recebemos seu pedido de raio-x',
  'html' => '<div style="font-family:Arial,sans-serif;font-size:15px;color:#1a1a1a;max-width:560px">
<div style="background:#111;color:#fff;padding:22px 26px;font-size:20px;letter-spacing:.12em">SOMAR</div>
<div style="padding:24px 26px">
<p>Oi, {nome}!</p>
<p>Recebemos seu pedido. Um sócio da SOMAR vai ler o que você contou e responder pelo WhatsApp.</p>
<p>Enquanto isso, se quiser adiantar alguma informação, é só responder este e-mail.</p>
<p style="color:#888;font-size:12px;margin-top:26px">Você recebeu este e-mail porque preencheu o formulário em somarmarketing.com. Se não foi você, é só ignorar.</p>
</div></div>',
 ],
];
