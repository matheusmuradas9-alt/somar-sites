/* CASA AMARELA v2 · main.js
   1) RESERVA: calendário, CRM, eventos (mesma configuração da versão 1)
   2) MOVIMENTO: só visual; a página é completa sem ele */

/* ===================== 1) RESERVA ===================== */
{
const SB_URL='https://wyqbtqqtpkbtmjkcrlxf.supabase.co/rest/v1/rpc/lead_ingest',SB_KEY='sb_publishable_5mw7T1Zv8hwoQUXw4EAfIw_syrKClXE'; /* SOMAR CRM */
function crmPost(body){return fetch(SB_URL,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:SB_KEY,Authorization:'Bearer '+SB_KEY},body})}
const PROJECT_KEY='3b83cc1148f44645bb0551db3cb71e3812ab1c2d77444fbf9a9202618e90f03b';
const PIXEL='1175461448145753';
const qs=new URLSearchParams(location.search);
const ck=n=>(document.cookie.match('(?:^|; )'+n+'=([^;]*)')||[])[1]||'';
const post=p=>crmPost(JSON.stringify({p_payload:p}));
const base=()=>{const p={project_key:PROJECT_KEY,page_url:location.href.split('#')[0]};for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'])if(qs.get(k))p[k]=qs.get(k).slice(0,250);return p};
const f=document.getElementById('f'),err=document.getElementById('err'),s2=document.getElementById('s2');
/* calendário */
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const t0=new Date();t0.setHours(0,0,0,0);
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const br=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');
let tocou=false; /* datas salvas de outra visita abrem o formulário sem puxar a tela nem contar evento */
let vm=new Date(t0.getFullYear(),t0.getMonth(),1),ci=null,co=null;
const RV0=new Date(2026,11,28),RV1=new Date(2027,0,4);
const KEY='angra_garantir_v1';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({ci:ci&&ymd(ci),co:co&&ymd(co),name:f.name.value,phone:f.phone.value,pessoas:f.pessoas.value,ocasiao:f.ocasiao.value}))}catch(x){}};
const noites=()=>ci&&co?Math.round((co-ci)/864e5):0;
const datas=()=>ci&&co?`${br(ci)} a ${br(co)} (${noites()} noites)`:'';
const month=(y,m)=>{const first=new Date(y,m,1),pad=first.getDay(),n=new Date(y,m+1,0).getDate();let g='<span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>'+'<i></i>'.repeat(pad);
 for(let d=1;d<=n;d++){const x=new Date(y,m,d),k=ymd(x),dis=x<t0,ed=(ci&&+x==+ci)||(co&&+x==+co),inr=ci&&co&&x>ci&&x<co,rv=x>=RV0&&x<=RV1;
  g+=`<button type="button" data-d="${k}" ${dis?'disabled':''} class="${ed?'ed':''} ${inr?'in':''} ${rv?'rv':''}" aria-pressed="${ed||inr?'true':'false'}" aria-label="${d} de ${MES[m]}${rv?', Réveillon':''}">${d}</button>`}
 return `<div class="m"><h3>${MES[m]} ${y}</h3><div class="g">${g}</div></div>`};
const draw=()=>{const a=vm,b=new Date(a.getFullYear(),a.getMonth()+1,1);document.getElementById('ms').innerHTML=month(a.getFullYear(),a.getMonth())+month(b.getFullYear(),b.getMonth());
 document.getElementById('cp').disabled=a<=new Date(t0.getFullYear(),t0.getMonth(),1);
 document.getElementById('ct').textContent=!ci?'Escolha a chegada':!co?'Agora, a saída':'Datas escolhidas';
 document.getElementById('sel').textContent=ci&&co?datas():ci?'Chegada '+br(ci):'';
 if(ci&&co&&s2.hidden){s2.hidden=false;if(!tocou)return;if(ci<=new Date(2026,11,31)&&co>=new Date(2027,0,1))f.ocasiao.value='Réveillon';track('InitiateCheckout',{content_name:'angra_datas',noites:noites()});setTimeout(()=>f.name.focus({preventScroll:false}),50)}};
document.getElementById('ms').addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(!b||b.disabled)return;const x=pd(b.dataset.d);tocou=true;
 if(!ci||co||x<=ci){ci=x;co=null}else co=x;draw();save()});
document.getElementById('cp').addEventListener('click',()=>{vm=new Date(vm.getFullYear(),vm.getMonth()-1,1);draw()});
document.getElementById('cn').addEventListener('click',()=>{vm=new Date(vm.getFullYear(),vm.getMonth()+1,1);draw()});
const pickRev=()=>{tocou=true;ci=RV0;co=RV1;vm=new Date(2026,11,1);draw();save()};
document.getElementById('rvchip').addEventListener('click',pickRev);
if(t0>RV0)document.getElementById('rvchip').hidden=true;
document.querySelectorAll('[data-rev]').forEach(a=>a.addEventListener('click',()=>{if(!ci&&t0<=RV0)pickRev()}));
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s){if(s.ci&&pd(s.ci)>=t0){ci=pd(s.ci);co=s.co?pd(s.co):null;vm=new Date(ci.getFullYear(),ci.getMonth(),1)}f.name.value=s.name||'';f.phone.value=s.phone||'';f.pessoas.value=s.pessoas||'';if(s.ocasiao)f.ocasiao.value=s.ocasiao}}catch(x){}
draw();
f.addEventListener('input',save);f.addEventListener('change',save);
f.phone.addEventListener('input',e=>{const d=e.target.value.replace(/\D/g,'').slice(0,11);if(d.length<=2){e.target.value=d;return}const r=d.slice(2),k=r.length>8?5:4;e.target.value=`(${d.slice(0,2)}) ${r.slice(0,k)}${r.length>k?'-'+r.slice(k):''}`});
/* captura parcial: nome + WhatsApp válidos e a pessoa sai sem enviar */
let sent=false,partial='';
const sendPartial=()=>{const tel=f.phone.value.replace(/\D/g,''),name=f.name.value.trim();if(sent||!name||!/^[1-9]\d{9,10}$/.test(tel))return;const sig=tel+'|'+datas();if(sig===partial)return;partial=sig;
 try{post(Object.assign(base(),{event:'form_partial',name,phone:tel,email:'',company:name,message:`Parcial · Datas: ${datas()||'não escolhidas'}; Pessoas: ${f.pessoas.value||'—'}; Ocasião: ${f.ocasiao.value}`,extra:{form:'angra_garantir_data',etapa:'parcial',checkin:ci?ymd(ci):'',checkout:co?ymd(co):'',noites:noites(),pessoas:f.pessoas.value,ocasiao:f.ocasiao.value,fbp:ck('_fbp'),fbc:ck('_fbc'),user_agent:navigator.userAgent.slice(0,300)}})).catch(()=>{})}catch(x){}};
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')sendPartial()});addEventListener('pagehide',sendPartial);
f.addEventListener('submit',async e=>{
 e.preventDefault();err.textContent='';
 const name=f.name.value.trim(),tel=f.phone.value.replace(/\D/g,''),pessoas=f.pessoas.value,oc=f.ocasiao.value,dt=datas();
 if(!ci||!co){err.textContent='Escolha a chegada e a saída no calendário.';return}
 if(!name){err.textContent='Informe seu nome.';return}
 if(!/^[1-9]\d{9,10}$/.test(tel)){err.textContent='Informe um WhatsApp com DDD.';return}
 if(!pessoas){err.textContent='Escolha o número de pessoas.';return}
 if(!oc){err.textContent='Escolha a ocasião.';return}
 const dias=(ci-t0)/864e5,qualif=!!pessoas,quente=dias<=60||['Réveillon','Casamento ou evento','Empresa'].includes(oc);
 const classe=qualif?(quente?'Qualificado-quente':'Qualificado'):'Interesse';
 const eid='ang'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 try{if(window.fbq){const nm=name.toLowerCase().split(' ');fbq('init',PIXEL,{ph:'55'+tel,fn:nm[0]||'',ln:nm.slice(-1)[0]||'',country:'br'})}}catch(x){}
 const cd={content_name:'angra_garantir_data',ocasiao:oc,classe,temperatura:quente?'Quente':'Morno',noites:noites()};
 track('Lead',cd,eid+'_lead');if(qualif)track('CompleteRegistration',cd,eid+'_qual');if(quente)track('SubmitApplication',cd,eid+'_quente');track('Schedule',cd,eid+'_visita');trackC('LeadAngra_'+classe.replace('-','_'),cd,eid+'_mql');
 const p=Object.assign(base(),{event:'form_submit',name,phone:tel,email:'',company:name,message:`Garantir data · ${dt}; Pessoas: ${pessoas||'A definir'}; Ocasião: ${oc}`,
  extra:{form:'angra_garantir_data',datas:dt,checkin:ymd(ci),checkout:ymd(co),noites:noites(),pessoas,ocasiao:oc,classe_site:classe,temperatura_site:quente?'Quente':'Morno',event_id:eid,fbp:ck('_fbp'),fbc:ck('_fbc')||(qs.get('fbclid')?'fb.1.'+Date.now()+'.'+qs.get('fbclid'):''),user_agent:navigator.userAgent.slice(0,300)}});
 const bt=f.querySelector('button[type=submit]');bt.disabled=true;
 try{const r=await post(p);if(!r.ok)throw 0;sent=true;try{fetch('/lead.php',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({nome:name,tel,titulo:dt+' · '+oc,campos:{Datas:dt,Noites:String(noites()),Pessoas:pessoas,'Ocasião':oc,Classe:classe,Temperatura:quente?'Quente':'Morno',Origem:qs.get('utm_source')||(qs.get('fbclid')?'Meta':document.referrer?'Referência':'Direto')}})})}catch(x){}try{sessionStorage.setItem('angra_ok',JSON.stringify({nome:name.split(' ')[0],datas:dt,pessoas:pessoas||'',ocasiao:oc}))}catch(x){}f.hidden=true;document.getElementById('done').hidden=false;setTimeout(()=>{location.href='/obrigado.html'},500)}catch(x){err.textContent='Não foi possível enviar. Tente de novo ou fale pelo Instagram.';bt.disabled=false}
});
document.getElementById('ig').addEventListener('click',()=>{track('Contact',{content_name:'angra_instagram'});try{post(Object.assign(base(),{event:'instagram_click',name:'',phone:'',email:'',message:''})).catch(()=>{})}catch(x){}});
}

/* ===================== FOTOS AMPLIADAS ===================== */
(function(){
  var d=document.getElementById('lupa'),bs=[].slice.call(document.querySelectorAll('.foto')),n=0;
  if(!d||!d.showModal)return;
  function ver(i){n=(i+bs.length)%bs.length;var o=bs[n].querySelector('img'),g=d.querySelector('img');g.src=o.getAttribute('src');g.alt=o.alt;d.querySelector('p').textContent=bs[n].innerText}
  bs.forEach(function(b,i){b.addEventListener('click',function(){ver(i);d.showModal()})});
  d.addEventListener('click',function(e){var b=e.target.closest('[data-ir]');if(b)b.dataset.ir==='0'?d.close():ver(n+ +b.dataset.ir);else if(e.target===d)d.close()});
  d.addEventListener('keydown',function(e){if(e.key==='ArrowRight')ver(n+1);if(e.key==='ArrowLeft')ver(n-1)});
})();
/* depois que a página abre, baixa as fotos que faltam */
addEventListener('load',function(){if(navigator.connection&&navigator.connection.saveData)return;setTimeout(function(){document.querySelectorAll('img[loading=lazy]').forEach(function(i){i.loading='eager'})},1200)});

/* ===================== 2) MOVIMENTO (um único requestAnimationFrame) ===================== */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  var $=function(i){return document.getElementById(i)},doc=document.documentElement,nav=$('nav'),barra=$('barra');
  doc.classList.add('anim-pronta');
  var espera=[].slice.call(document.querySelectorAll('[data-v]'));
  function mostra(e){e.classList.add('visto');io.unobserve(e);espera=espera.filter(function(x){return x!==e})}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)mostra(e.target)})},{rootMargin:'0px 0px -8% 0px'});
  espera.forEach(function(e){io.observe(e)});
  /* medidas em cache; refeitas só quando a largura (ou a altura da página) muda */
  var px=[].slice.call(document.querySelectorAll('[data-px]')).map(function(e){return{e:e,s:e.parentElement,hero:e.dataset.px==='hero'}}),
      frase=$('frase'),pal=[].slice.call(frase.children),rota=$('rota'),feita=$('feita'),barco=$('barco'),comp=feita.getTotalLength(),data=$('reveillon'),
      tela=$('fogos'),c=tela.getContext('2d'),M={},W=0,H=0,lw=0;
  function topo(e){return e.getBoundingClientRect().top+scrollY}
  function medir(){
    px.forEach(function(p){p.t=p.hero?0:topo(p.s);p.h=p.s.offsetHeight});
    M.f=topo(frase);M.fh=frase.offsetHeight;M.r=topo(rota);M.d=topo(data);M.doc=doc.scrollHeight;
    if(innerWidth!==lw){lw=innerWidth;var k=Math.min(devicePixelRatio||1,1.5);W=tela.clientWidth;H=tela.clientHeight;tela.width=W*k;tela.height=H*k;c.setTransform(k,0,0,k,0,0)}
  }
  medir();addEventListener('load',medir);addEventListener('resize',function(){if(innerWidth!==lw)medir()});
  if('ResizeObserver' in window)new ResizeObserver(function(){if(doc.scrollHeight!==M.doc)medir()}).observe(document.body);
  feita.style.strokeDasharray=1;
  /* fogos: só rodam com a seção na tela */
  var fogoVis=false,faisca=[],prox=0,cores=['183,156,255','127,182,255','255,255,255','142,92,255'];
  new IntersectionObserver(function(e){fogoVis=e[0].isIntersecting;if(!fogoVis){faisca=[];c.clearRect(0,0,W,H)}}).observe(tela);
  function fogos(t){
    c.clearRect(0,0,W,H);
    if(t>prox){prox=t+900+Math.random()*1100;var lado=Math.random()<.5?.04+Math.random()*.24:.72+Math.random()*.24,x=W*lado,y=H*(.1+Math.random()*.3),cor=cores[Math.random()*4|0],n=W<700?34:60,f=W<700?1.7:2.7;
      for(var i=0;i<n;i++){var a=i/n*6.283,v=f*(.55+Math.random()*.5);faisca.push({x:x,y:y,a:Math.cos(a)*v,b:Math.sin(a)*v,l:1,c:cor})}}
    c.lineWidth=1.6;c.lineCap='round';
    faisca=faisca.filter(function(p){p.x+=p.a;p.y+=p.b;p.a*=.975;p.b=p.b*.975+.018;p.l-=.011;if(p.l<=0)return false;
      c.strokeStyle='rgba('+p.c+','+p.l*.9+')';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.a*5,p.y-p.b*5);c.stroke();return true});
  }
  var uy=scrollY,ant=-1;
  (function quadro(t){
    var y=scrollY,v=innerHeight;
    if(y!==ant){
      ant=y;
      nav.classList.toggle('cheia',y>v*.5);
      if(y>uy+4&&y>300)nav.classList.add('some');else if(y<uy-4||y<300)nav.classList.remove('some');uy=y;
      barra.classList.toggle('sobe',y>v*.7&&y<M.d-v*.5);
      px.forEach(function(p){if(p.hero){if(y<v*1.1)p.e.style.transform='translate3d(0,'+(y*.12).toFixed(1)+'px,0)';return}
        if(y+v<p.t||y>p.t+p.h)return;var k=(y+v/2-p.t-p.h/2)/(v+p.h);p.e.style.transform='translate3d(0,'+(k*p.h*.1).toFixed(1)+'px,0)'});
      var q=(y+v*.82-M.f)/(v*.45+M.fh*.35);pal.forEach(function(s,i){s.classList.toggle('acesa',q>(i+.4)/pal.length)});
      var r=Math.max(0,Math.min(1,(y+v*.92-M.r)/(v*.6)));feita.style.strokeDashoffset=1-r;
      var z=feita.getPointAtLength(comp*r);barco.setAttribute('transform','translate('+z.x.toFixed(1)+' '+z.y.toFixed(1)+')');
      /* varredor: nada fica invisível depois de uma rolagem rápida */
      espera.forEach(function(e){if(e.getBoundingClientRect().top<v*.6)mostra(e)});
    }
    if(fogoVis)fogos(t||0);
    requestAnimationFrame(quadro);
  })(0);
})();
