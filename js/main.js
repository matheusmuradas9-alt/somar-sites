/* ARATACA v2 · main.js
   1) FUNÇÕES: CRM, eventos (Pixel + GTM), cardápio ampliado, montar pedido — mesma configuração da versão 1
   2) MOVIMENTO: só visual; a página é completa sem ele (um único requestAnimationFrame) */

/* ===================== 1) FUNÇÕES ===================== */
{
const WA='5521959233110';
const CRM_URL='https://wyqbtqqtpkbtmjkcrlxf.supabase.co/rest/v1/rpc/lead_ingest'; /* SOMAR CRM (Lovable desligado em 10/12/2026) */
const CRM_KEY='sb_publishable_5mw7T1Zv8hwoQUXw4EAfIw_syrKClXE';
const PROJECT_KEY='fc2cd8dd46004940a3a83b1185dff26c9231df4a505e455b9e5d1ad5bdb001a2';
const qs=new URLSearchParams(location.search);
const ck=n=>(document.cookie.match('(?:^|; )'+n+'=([^;]*)')||[])[1]||'';
const eid=()=>'ara'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const crm=(event,extra,message)=>{try{const p={project_key:PROJECT_KEY,event,name:'',phone:'',email:'',message:message||'',page_url:location.href.split('#')[0],extra:Object.assign({fbp:ck('_fbp'),fbc:ck('_fbc')||(qs.get('fbclid')?'fb.1.'+Date.now()+'.'+qs.get('fbclid'):''),user_agent:navigator.userAgent.slice(0,300)},extra||{})};for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'])if(qs.get(k))p[k]=qs.get(k).slice(0,250);fetch(CRM_URL,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:CRM_KEY,Authorization:'Bearer '+CRM_KEY},body:JSON.stringify({p_payload:p})}).catch(()=>{})}catch(e){}};
document.querySelectorAll('[data-wa]').forEach(a=>a.addEventListener('click',()=>{const id=eid(),w=a.dataset.wa;track('Contact',{content_name:'whatsapp_'+w},id+'_wpp');crm('whatsapp_click',{origem:w,event_id:id})}));
document.querySelectorAll('[data-pdf]').forEach(a=>a.addEventListener('click',()=>{track('ViewContent',{content_name:a.dataset.pdf});crm('pdf_click',{arquivo:a.dataset.pdf})}));
let seenMenu=false;
if('IntersectionObserver' in window)new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)&&!seenMenu){seenMenu=true;track('ViewContent',{content_name:'cardapio'});o.disconnect()}},{threshold:.3}).observe(document.getElementById('cardapio'));

/* cardápio ampliado (setas e teclado) */
const gal=document.getElementById('gal'),bs=[...gal.querySelectorAll('button')],d=document.getElementById('lupa');
let n=0,ultimo=null;
const ver=i=>{n=(i+bs.length)%bs.length;const o=bs[n].querySelector('img'),g=d.querySelector('img');g.src=o.getAttribute('src');g.alt=o.alt;d.querySelector('p').textContent=(n+1)+' / '+bs.length+' · '+o.alt.replace('Cardápio Arataca — ','')};
gal.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ultimo=b;ver(+b.dataset.i);if(d.showModal)d.showModal();else window.open(b.querySelector('img').src,'_blank')});
d.addEventListener('click',e=>{const b=e.target.closest('[data-ir]');if(b)b.dataset.ir==='0'?d.close():ver(n+ +b.dataset.ir);else if(e.target===d)d.close()});
d.addEventListener('keydown',e=>{if(e.key==='ArrowRight')ver(n+1);if(e.key==='ArrowLeft')ver(n-1)});
d.addEventListener('close',()=>{if(ultimo)ultimo.focus({preventScroll:true})});

/* montar pedido */
const G=[["Entradas",[["Tacacá",4000],["Casquinha de caranguejo ou sururu",4000],["Patinha de caranguejo · 6 unidades",5000],["Bolinho de pirarucu · 6 unidades",5000],["Bolinho de caranguejo · 6 unidades",5000]]],
["Do Pará",[["Pato no tucupi",12500],["Maniçoba",12500],["Caruru",9000],["Vatapá",9000],["Bobó de camarão",9000]]],
["Peixes da Amazônia",[["Costela de tambaqui",12000],["Filé de dourado com purê e molho de camarão",12000],["Peixada de tambaqui",11500],["Peixada de pirarucu",12000],["Peixada de filhote",13000],["Camarão ao alho e óleo",11500],["Moqueca",14000]]],
["Do Nordeste",[["Sopa de caranguejo ou sururu",5500],["Carne de sol aperitivo",7000],["Carne de sol com feijão de corda",10000],["Galinha à cabidela",7000],["Fritada de caranguejo",8500]]],
["Açaí",[["Açaí · copo 300 ml",3300],["Açaí · tigela pequena com farinha d’água ou tapioca",3700],["Açaí · tigela grande com farinha d’água ou tapioca",4000],["Açaí · tigela pequena com mel 400 ml",3900],["Açaí · tigela grande com mel 500 ml",4200],["Porção de granola",700]]],
["Sobremesas",[["Bola de sorvete · açaí, tapioca ou cupuaçu",1800],["Doce de cupuaçu",1600],["Creme de cupuaçu",1600],["Pavê de cupuaçu",1600]]],
["Bebidas",[["Suco de cupuaçu, graviola ou taperebá",1600],["Cajuína 480 ml",2000],["Guaraná natural",700],["Cerveja Cerpa 350 ml",1600],["Cerveja Bohemia, Stella, Antarctica ou Original",1600],["Refrigerante lata · Coca-Cola ou Guaraná",1000],["Água tônica",800],["Água mineral com ou sem gás",600]]],
["Batidas e licores",[["Batida de cupuaçu, graviola ou taperebá",1600],["Licor de frutas regionais",1500],["Cachaça de jambu · dose",1000],["Caipirinha",2500],["Caipivodka",3000]]]];
const brl=c=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(c/100);
const items=G.flatMap(([g,l],gi)=>l.map(([n,p],i)=>({id:gi+'-'+i,g,n,p})));const Q={};
document.getElementById('items').innerHTML=G.map(([g,l],gi)=>`<h3>${g}</h3>`+l.map(([n,p],i)=>`<div class="it"><div><p>${n}</p><span>${brl(p)}</span></div><div class="q"><button type="button" data-d="-1" data-id="${gi}-${i}" aria-label="Diminuir ${n}">−</button><output id="q${gi}-${i}">0</output><button type="button" data-d="1" data-id="${gi}-${i}" aria-label="Adicionar ${n}">+</button></div></div>`).join('')).join('');
const go=document.getElementById('go'),sub=document.getElementById('sub'),notes=document.getElementById('notes');
const sel=()=>items.filter(i=>(Q[i.id]||0)>0).map(i=>({...i,q:Q[i.id]}));
const upd=()=>{const s=sel(),t=s.reduce((a,i)=>a+i.p*i.q,0);sub.textContent=brl(t);if(!s.length){go.setAttribute('aria-disabled','true');go.href='#';return}go.removeAttribute('aria-disabled');const m=['Oi, vim pelo site do Arataca e gostaria de fazer este pedido:','',...s.map(i=>`${i.q} × ${i.n} — ${brl(i.p*i.q)}`),'',`Subtotal dos itens: ${brl(t)}`,...(notes.value.trim()?[`Observações / sabores: ${notes.value.trim()}`]:[]),'','Podem confirmar disponibilidade, opções, entrega e valor final?'].join('\n');go.href='https://wa.me/'+WA+'?text='+encodeURIComponent(m)};
document.getElementById('items').addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(!b)return;const id=b.dataset.id;Q[id]=Math.max(0,(Q[id]||0)+ +b.dataset.d);document.getElementById('q'+id).textContent=Q[id];if(+b.dataset.d>0){const it=items.find(i=>i.id===id);track('AddToCart',{content_name:it.n,value:it.p/100,currency:'BRL'})}upd()});
notes.addEventListener('input',upd);
document.getElementById('ord').addEventListener('toggle',e=>{if(e.target.open)track('ViewContent',{content_name:'montar_pedido'})});
go.addEventListener('click',e=>{const s=sel();if(!s.length){e.preventDefault();return}const id=eid(),t=s.reduce((a,i)=>a+i.p*i.q,0);track('InitiateCheckout',{value:t/100,currency:'BRL',num_items:s.reduce((a,i)=>a+i.q,0)},id+'_pedido');track('Contact',{content_name:'whatsapp_pedido'},id+'_wpp');crm('whatsapp_click',{origem:'pedido_montado',event_id:id,valor:String(t/100),itens:s.map(i=>i.q+'x '+i.n).join('; ').slice(0,1500)},'Pedido montado no site: '+brl(t))});
}

/* foto que não decodifica sai do DOM (a moldura e o texto continuam) */
(function blindarFotos(){document.querySelectorAll('img').forEach(function(i){function tira(){var f=i.closest('picture')||i;f.remove()}if(i.complete&&i.naturalWidth===0&&i.getAttribute('src'))tira();else i.addEventListener('error',tira,{once:true})})})();
/* depois que a página abre, baixa as fotos que faltam */
addEventListener('load',function(){if(navigator.connection&&navigator.connection.saveData)return;setTimeout(function(){document.querySelectorAll('img[loading=lazy]').forEach(function(i){i.loading='eager'})},1500)});

/* ===================== 2) MOVIMENTO (um único requestAnimationFrame) ===================== */
(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
var $=function(i){return document.getElementById(i)},doc=document.documentElement,nav=$('nav'),barra=$('barra');
doc.classList.add('anim-pronta');

/* entradas + varredor de segurança */
var espera=[].slice.call(document.querySelectorAll('[data-v],[data-m]'));
var odos=[].slice.call(document.querySelectorAll('[data-odo]')).map(function(e){return{e:e,alvo:+e.dataset.odo,t0:0}});
function mostra(e){e.classList.add('visto');io.unobserve(e);espera=espera.filter(function(x){return x!==e});
odos.forEach(function(o){if(!o.t0&&(e===o.e||e.contains(o.e)))o.t0=performance.now()})}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)mostra(e.target)})},{rootMargin:'0px 0px -8% 0px'});
espera.forEach(function(e){io.observe(e)});

/* esteira: duplica o conteúdo para o laço não ter emenda */
var esteiras=[].slice.call(document.querySelectorAll('[data-esteira]')).map(function(t){
t.innerHTML+=t.innerHTML;var o={t:t,box:t.parentElement,cru:+t.dataset.esteira||.6,d:0,imp:0,larg:0,seg:false,ux:0,uv:0,ut:0};
o.box.addEventListener('pointerdown',function(e){o.seg=true;o.ux=e.clientX;o.ut=performance.now();o.uv=0;o.imp=0;o.box.classList.add('segura');o.box.setPointerCapture(e.pointerId)});
o.box.addEventListener('pointermove',function(e){if(!o.seg)return;var dx=e.clientX-o.ux,now=performance.now(),dt=Math.max(1,now-o.ut);o.d-=dx;o.uv=-dx/dt*16.7;o.ux=e.clientX;o.ut=now});
function solta(){if(!o.seg)return;o.seg=false;o.imp=Math.max(-60,Math.min(60,o.uv-o.cru));o.box.classList.remove('segura')}
o.box.addEventListener('pointerup',solta);o.box.addEventListener('pointercancel',solta);
return o});

/* medidas em cache; refeitas só quando a largura (ou a altura da página) muda */
var px=[].slice.call(document.querySelectorAll('[data-px]')).map(function(e){return{e:e,s:e.parentElement}}),
frase=$('frase'),pal=[].slice.call(frase.children),antes=$('antes'),feita=$('feita'),pe=$('pe'),comp=feita.getTotalLength(),rota=$('rota'),giro=$('selo-giro'),
emp=$('onde'),ord=$('ord'),tela=$('vapor'),c=tela.getContext('2d'),M={},W=0,H=0,lw=0;
function topo(e){return e.getBoundingClientRect().top+scrollY}
function medir(){
px.forEach(function(p){p.t=topo(p.s);p.h=p.s.offsetHeight});
M.f=topo(frase);M.fh=frase.offsetHeight;M.a=topo(antes);M.ah=antes.offsetHeight;M.r=topo(rota);M.o=topo(emp);M.doc=doc.scrollHeight;
esteiras.forEach(function(o){var l=o.t.scrollWidth/2;if(l){if(o.larg)o.d=o.d%l;o.larg=l}});
if(innerWidth!==lw){lw=innerWidth;var k=Math.min(devicePixelRatio||1,1.5);W=tela.clientWidth;H=tela.clientHeight;tela.width=W*k;tela.height=H*k;c.setTransform(k,0,0,k,0,0)}
}
medir();addEventListener('load',medir);addEventListener('resize',function(){if(innerWidth!==lw)medir()});
if('ResizeObserver' in window)new ResizeObserver(function(){if(doc.scrollHeight!==M.doc)medir()}).observe(document.body);
feita.style.strokeDasharray=1;

/* vapor do tacacá (efeito raro): só roda com a foto na tela */
var vapVis=false,fios=[],cor=getComputedStyle(doc).getPropertyValue('--vapor').trim()||'255,255,255';
new IntersectionObserver(function(e){vapVis=e[0].isIntersecting;if(!vapVis){fios=[];c.clearRect(0,0,W,H)}}).observe(tela);
function vapor(){
c.clearRect(0,0,W,H);
if(fios.length<(W<600?14:24)&&Math.random()<.3)fios.push({x:W*(.32+Math.random()*.36),y:H*(.42+Math.random()*.12),r:W*.03+Math.random()*W*.03,v:.35+Math.random()*.45,o:Math.random()*6.28,l:0});
fios=fios.filter(function(p){p.l+=.006;p.y-=p.v;p.r+=.18;p.o+=.02;var x=p.x+Math.sin(p.o)*8,a=Math.sin(Math.min(p.l,1)*Math.PI)*.16;if(p.l>=1)return false;
var g=c.createRadialGradient(x,p.y,0,x,p.y,p.r);g.addColorStop(0,'rgba('+cor+','+a+')');g.addColorStop(1,'rgba('+cor+',0)');c.fillStyle=g;c.beginPath();c.arc(x,p.y,p.r,0,6.283);c.fill();return true});
}

var uy=scrollY,ant=-1,tq=0;
(function quadro(t){
t=t||0;var dt=tq?Math.min(3,(t-tq)/16.7):1;tq=t;
var y=scrollY,v=innerHeight;
/* esteiras: cruzeiro + impulso que decai; enquanto segura, a posição é do gesto */
esteiras.forEach(function(o){if(!o.larg)return;if(!o.seg){o.d+=(o.cru+o.imp)*dt;o.imp*=Math.pow(.95,dt)}o.d=((o.d%o.larg)+o.larg)%o.larg;o.t.style.transform='translate3d('+(-o.d).toFixed(1)+'px,0,0)'});
/* selo gira devagar sempre, e mais rápido com a rolagem */
if(y<v*1.2)giro.style.transform='rotate('+((t*.006+y*.12)%360).toFixed(1)+'deg)';
/* odômetro */
odos.forEach(function(o){if(!o.t0||o.fim)return;var k=Math.min(1,(t-o.t0)/1600),e=1-Math.pow(1-k,3);o.e.textContent=Math.round(o.alvo*e);if(k>=1)o.fim=true});
if(y!==ant||ord.open!==M.ab){M.ab=ord.open;
ant=y;
nav.classList.toggle('cheia',y>v*.4);
if(y>uy+4&&y>300)nav.classList.add('some');else if(y<uy-4||y<300)nav.classList.remove('some');uy=y;
var or=ord.open?ord.getBoundingClientRect():null;barra.classList.toggle('sobe',y>v*.75&&y<M.o-v*.2&&!(or&&or.top<v&&or.bottom>0));
px.forEach(function(p){if(y+v<p.t||y>p.t+p.h)return;p.e.style.transform='translate3d(0,'+(-(y+v/2-p.t-p.h/2)*.12).toFixed(1)+'px,0)'});
var q=(y+v*.82-M.f)/(v*.45+M.fh*.35);pal.forEach(function(s,i){s.classList.toggle('acesa',q>(i+.4)/pal.length)});
var a=Math.max(0,Math.min(1,(y+v*.8-M.a)/(v*.55+M.ah*.4)));antes.style.setProperty('--corte',(94-a*86).toFixed(1)+'%');
var r=Math.max(0,Math.min(1,(y+v*.9-M.r)/(v*.55)));feita.style.strokeDashoffset=1-r;
var z=feita.getPointAtLength(comp*r);pe.setAttribute('cx',z.x.toFixed(1));pe.setAttribute('cy',z.y.toFixed(1));
/* varredor: nada fica invisível depois de uma rolagem rápida */
espera.forEach(function(e){if(e.getBoundingClientRect().top<v*.6)mostra(e)});
}
if(vapVis)vapor();
requestAnimationFrame(quadro);
})(0);
})();
