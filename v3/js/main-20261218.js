/* =====================================================================
   PRAIA SHOPPING · main.js — todo o comportamento da página, sem dependência.
   ---------------------------------------------------------------------
   Regras (arquitetura SOMAR):
   - ADITIVO: o conteúdo fixo está no HTML. Animações só existem depois
     que este arquivo põe .anim-pronta no <html>.
   - UM ÚNICO requestAnimationFrame para os efeitos de rolagem.
   - prefers-reduced-motion desliga o movimento.
   Configurações (lojas, horários, CRM, Pixel…) ficam em js/config.js.
   ===================================================================== */
(function () {
  "use strict";

  var CFG = window.PRAIA_CONFIG || {};
  var raiz = document.querySelector(".somar");
  if (!raiz) return;

  var html = document.documentElement;
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, el) { return (el || raiz).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || raiz).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var semAcento = function (s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };

  /* -------------------------------------------------------------------
     1. RASTREAMENTO (Meta Pixel · GTM · Google Ads · GA4) + consentimento
     Pixel e Google Ads começam "sem consentimento" e só passam a medir
     depois do Aceitar (guardado neste navegador). GTM recebe o mesmo sinal.
     ------------------------------------------------------------------- */
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  var CHAVE_CONSENT = "praia_consent";
  var consent = null;
  try { consent = localStorage.getItem(CHAVE_CONSENT); } catch (e) {}
  var pede = CFG.pedirConsentimento !== false;
  var liberado = !pede || consent !== "nao"; /* como na v2: mede por padrão; quem clica em Recusar é respeitado */

  window.gtag("consent", "default", {
    ad_storage: liberado ? "granted" : "denied", analytics_storage: liberado ? "granted" : "denied",
    ad_user_data: liberado ? "granted" : "denied", ad_personalization: liberado ? "granted" : "denied"
  });

  if (CFG.metaPixelId && !window.fbq) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    if (!liberado) window.fbq("consent", "revoke");
    window.fbq("init", CFG.metaPixelId);
    window.fbq("track", "PageView");
  }
  if (CFG.gtmId) {
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer',CFG.gtmId);
  }
  var tagGoogle = CFG.ga4Id || CFG.googleAdsId;
  if (tagGoogle) {
    var g = document.createElement("script");
    g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + tagGoogle;
    document.head.appendChild(g);
    window.gtag("js", new Date());
    if (CFG.googleAdsId) window.gtag("config", CFG.googleAdsId);
    if (CFG.ga4Id) window.gtag("config", CFG.ga4Id, { send_page_view: false }); /* page_view já vem pela tag GA4 do GTM */
  }

  function decidirConsent(sim) {
    try { localStorage.setItem(CHAVE_CONSENT, sim ? "sim" : "nao"); } catch (e) {}
    var v = sim ? "granted" : "denied";
    window.gtag("consent", "update", { ad_storage: v, analytics_storage: v, ad_user_data: v, ad_personalization: v });
    if (window.fbq) window.fbq("consent", sim ? "grant" : "revoke");
    window.dataLayer.push({ event: sim ? "consent_granted" : "consent_denied" });
    var cx = $("[data-consent]"); if (cx) cx.hidden = true;
  }
  var caixa = $("[data-consent]");
  if (caixa && pede && consent !== "sim" && consent !== "nao") {
    caixa.hidden = false;
    $("[data-consent-sim]", caixa).addEventListener("click", function () { decidirConsent(true); });
    $("[data-consent-nao]", caixa).addEventListener("click", function () { decidirConsent(false); });
  }

  function rastrear(evento, dados) {
    try {
      dados = dados || {};
      if (evento === "lead") {
        if (window.fbq) window.fbq("track", "Lead", { content_name: dados.origem }, dados.eventID ? { eventID: dados.eventID + "_lead" } : undefined);
        if (CFG.googleAdsConversao) window.gtag("event", "conversion", { send_to: CFG.googleAdsConversao });
        if (CFG.ga4Id) window.gtag("event", "generate_lead", dados);
        window.dataLayer.push(Object.assign({ event: "form_submit" }, dados));
      } else if (window.fbq && evento === "whatsapp") {
        window.fbq("track", "Contact", { content_name: dados.origem }, dados.eventID ? { eventID: dados.eventID } : undefined);
      }
      window.dataLayer.push(Object.assign({ event: "praia_" + evento }, dados));
    } catch (e) { /* rastreio nunca quebra a página */ }
  }

  /* pasta das imagens (troca "img/" pela pasta do WordPress, se houver) */
  var BASE = CFG.baseImagens || "img/";
  var foto = function (arq) { return BASE + String(arq).replace(/^img\//, ""); };
  if (BASE !== "img/") $$('img[src^="img/"]').forEach(function (im) { im.src = foto(im.getAttribute("src")); });

  /* -------------------------------------------------------------------
     2. LINKS (mapas, WhatsApp, Instagram) vindos do config
     ------------------------------------------------------------------- */
  var mapa = CFG.mapa || {};
  $$("[data-link]").forEach(function (a) {
    var url = mapa[a.getAttribute("data-link")];
    if (url) a.href = url;
    a.addEventListener("click", function () { rastrear("rota", { destino: a.getAttribute("data-link") }); });
  });
  var whatsLojista = CFG.whatsLojista ? "https://wa.me/" + String(CFG.whatsLojista).replace(/\D/g, "") + "?text=" + encodeURIComponent(CFG.mensagemLojista || "") : "#lojista";
  $$("[data-whats-lojista]").forEach(function (a) {
    a.href = whatsLojista;
    a.addEventListener("click", function () { rastrear("whatsapp", { origem: "praia_lojista" }); });
  });
  var IG = CFG.instagram || {};
  var igPerfil = IG.usuario ? "https://www.instagram.com/" + IG.usuario + "/" : "#";
  /* perfil do Instagram só como texto: a página não leva para fora */
  if (IG.usuario && $("[data-insta-usuario]")) $("[data-insta-usuario]").textContent = "@" + IG.usuario;
  if (IG.seguidores && $("[data-insta-seg]")) $("[data-insta-seg]").textContent = IG.seguidores + " seguidores";

  /* -------------------------------------------------------------------
     3. HORÁRIO AO VIVO (status "aberto agora" + dia de hoje)
     ------------------------------------------------------------------- */
  var H = CFG.horarios || {};
  var DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  var minutos = function (hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; };
  var hora = function (hhmm) { var p = hhmm.split(":"); return +p[0] + "h" + (p[1] !== "00" ? p[1] : ""); };
  function proximaAbertura(dia) {
    for (var k = 1; k <= 7; k++) { var d = (dia + k) % 7; if (H[d]) return { dia: d, h: H[d][0], amanha: k === 1 }; }
    return null;
  }
  function atualizarStatus() {
    // horário do Rio, independente do fuso de quem visita
    var agora;
    try { agora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })); } catch (e) { agora = new Date(); }
    var dia = agora.getDay(), min = agora.getHours() * 60 + agora.getMinutes(), hoje = H[dia];
    var aberto = !!hoje && min >= minutos(hoje[0]) && min < minutos(hoje[1]);
    var texto;
    if (aberto) {
      texto = "<b>Aberto agora</b> · fecha às " + hora(hoje[1]);
    } else if (hoje && min < minutos(hoje[0])) {
      texto = "<b>Fechado agora</b> · abre hoje às " + hora(hoje[0]);
    } else {
      var p = proximaAbertura(dia);
      texto = "<b>Fechado agora</b>" + (p ? " · abre " + (p.amanha ? "amanhã" : DIAS[p.dia].toLowerCase()) + " às " + hora(p.h) : "");
    }
    var st = $("[data-status]");
    if (st) { st.classList.toggle("aberto", aberto); $("[data-status-texto]", st).innerHTML = texto; }
    var curto = $("[data-hoje-curto]");
    if (curto) curto.textContent = hoje ? "Hoje, " + hora(hoje[0]) + " às " + hora(hoje[1]) : "Hoje fechado";
    $$("[data-horario] li").forEach(function (li, i) {
      var hojeLinha = (i === 0 && dia >= 1 && dia <= 5) || (i === 1 && dia === 6) || (i === 2 && dia === 0);
      li.classList.toggle("hoje", hojeLinha);
    });
  }
  atualizarStatus();
  setInterval(atualizarStatus, 60000);

  /* -------------------------------------------------------------------
     4. GUIA DE LOJAS (abas por segmento + busca)
     ------------------------------------------------------------------- */
  var LOJAS = CFG.lojas || [], SEGS = CFG.segmentos || {};
  var abas = $("[data-abas]"), vitrine = $("[data-vitrine]"), busca = $("[data-busca]"), contagem = $("[data-contagem]");
  var estado = { seg: "todas", q: "" };
  $$("[data-total-lojas], [data-conta-lojas]").forEach(function (el) { el.textContent = LOJAS.length; });

  if (abas && vitrine) {
    var lista = [["todas", "Todas", LOJAS.length]].concat(Object.keys(SEGS).map(function (k) {
      return [k, SEGS[k], LOJAS.filter(function (l) { return l.seg === k; }).length];
    }));
    abas.innerHTML = lista.map(function (a, i) {
      return '<button class="pilula" role="tab" type="button" data-seg="' + esc(a[0]) + '" aria-selected="' + (i === 0) + '">' + esc(a[1]) + ' <small>' + a[2] + '</small></button>';
    }).join("");

    var desenhar = function () {
      var q = semAcento(estado.q.trim());
      var achadas = LOJAS.filter(function (l) {
        if (estado.seg !== "todas" && l.seg !== estado.seg) return false;
        return !q || semAcento(l.nome + " " + l.desc + " " + (SEGS[l.seg] || "")).indexOf(q) > -1;
      });
      vitrine.innerHTML = achadas.length ? achadas.map(function (l, i) {
        return '<article class="loja" style="--i:' + i + '">' +
          '<div class="loja__foto"><img src="' + esc(foto(l.foto + ".webp")) + '" alt="' + esc(l.nome) + '" loading="lazy" width="520" height="471"></div>' +
          '<div class="loja__info"><span class="loja__seg">' + esc(SEGS[l.seg] || "") + '</span>' +
          '<h3 class="loja__nome">' + esc(l.nome) + '</h3><p class="loja__desc">' + esc(l.desc) + '</p></div></article>';
      }).join("") : '<p class="vitrine__vazio">Nenhuma loja com "' + esc(estado.q) + '" por aqui ainda. <a class="link" href="#interesse">Conta pra gente o que falta</a>.</p>';
      if (contagem) contagem.textContent = achadas.length + (achadas.length === 1 ? " loja" : " lojas") + (estado.seg !== "todas" ? " em " + SEGS[estado.seg] : "");
      $$("button", abas).forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-seg") === estado.seg); });
    };
    abas.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      estado.seg = b.getAttribute("data-seg"); desenhar();
      rastrear("filtro", { segmento: estado.seg });
    });
    abas.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var bs = $$("button", abas), i = bs.indexOf(document.activeElement);
      var n = bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length];
      n.focus(); n.click();
    });
    if (busca) busca.addEventListener("input", function () { estado.q = busca.value; desenhar(); });
    desenhar();
  }

  /* -------------------------------------------------------------------
     5. INSTAGRAM (cards que levam aos posts)
     ------------------------------------------------------------------- */
  var ig = $("[data-insta]");
  if (ig && IG.posts) {
    ig.innerHTML = IG.posts.map(function (p, i) {
      return '<div class="post" data-revela style="--i:' + i + '">' +
        '<img src="' + esc(foto(p.imagem)) + '" alt="" loading="lazy">' +
        '<span class="post__ic"><svg aria-hidden="true"><use href="#i-insta"/></svg></span>' +
        '<span class="post__in"><span class="post__tag">' + esc(p.tag) + '</span><span class="post__titulo">' + esc(p.titulo) + '</span></span></div>';
    }).join("");
  }

  /* -------------------------------------------------------------------
     6. MAPA (abas: ilustrado / Google Maps carregado sob demanda)
     ------------------------------------------------------------------- */
  var googleCarregado = false;
  $$("[data-mapa-aba]").forEach(function (b) {
    b.addEventListener("click", function () {
      var qual = b.getAttribute("data-mapa-aba");
      $$("[data-mapa-aba]").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      $("#mapa-ilus").hidden = qual !== "ilus";
      $("#mapa-google").hidden = qual !== "google";
      if (qual === "google" && !googleCarregado && mapa.googleEmbed) {
        googleCarregado = true;
        var f = document.createElement("iframe");
        f.src = mapa.googleEmbed; f.title = "Mapa do Praia Shopping no Google Maps";
        f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade"; f.allowFullscreen = true;
        $("#mapa-google").appendChild(f);
      }
    });
  });

  /* -------------------------------------------------------------------
     7. FORMULÁRIOS (opções, validação, CRM, pixel)
     ------------------------------------------------------------------- */
  var OP = {
    BAIRROS: ["Jardim Oceânico", "Barra da Tijuca (outras partes)", "Recreio dos Bandeirantes", "Itanhangá / Joá", "São Conrado", "Jacarepaguá", "Zona Sul", "Outro bairro do Rio", "Estou de passagem / turista"],
    DELIV: ["Sim, quero", "Não, prefiro ir na loja", "Tanto faz"],
    BUSCA: ["Moda feminina", "Moda praia e fitness", "Moda infantil", "Bijuterias e semijoias", "Ótica", "Celular e informática", "Salão de beleza", "Barbearia", "Costura e ajustes", "Relógios e baterias", "Almoço", "Purificador de água"],
    FALTA: ["Costureira e ajustes de roupa", "Conserto de relógio e bateria", "Ótica", "Assistência de celular", "Filtro e purificador de água", "Barbearia", "Salão de beleza", "Moda praia e fitness", "Café ou padaria", "Moda masculina", "Calçados", "Farmácia", "Pet shop", "Papelaria e presentes", "Cosméticos e perfumaria", "Estética e sobrancelha", "Lanche rápido", "Outro"],
    FISICA: ["Sim, gosto de ver e provar", "Às vezes", "Quase só online"],
    GEN: ["Mulher", "Homem", "Prefiro não dizer"],
    IDADE: ["18 a 24", "25 a 34", "35 a 44", "45 a 54", "55 a 64", "65 ou mais"],
    VEIO: ["Já comprei aqui", "Já passei, mas não comprei", "Ainda não vim"],
    LOJAS_POP: ((CFG.desconto && CFG.desconto.lojas && CFG.desconto.lojas.length) ? CFG.desconto.lojas.slice() : (CFG.lojas || []).map(function (l) { return l.nome; })).concat(["Não sei o nome, mas quero conhecer", "Nenhuma por enquanto"]),
    SEG: ["Moda feminina", "Moda masculina", "Moda praia ou fitness", "Infantil", "Acessórios e semijoias", "Beleza e estética", "Serviço (conserto, costura etc.)", "Alimentação", "Tecnologia", "Outro"],
    HOJE: ["Já tenho loja física", "Só online / Instagram", "Estou começando"]
  };
  $$("[data-opcoes]", document.body).forEach(function (sel) {
    sel.insertAdjacentHTML("beforeend", (OP[sel.getAttribute("data-opcoes")] || []).map(function (o) { return "<option>" + esc(o) + "</option>"; }).join(""));
  });
  $$("[data-chips]", document.body).forEach(function (box) {
    var nome = box.getAttribute("data-nome"), tipo = box.getAttribute("data-tipo");
    box.innerHTML = (OP[box.getAttribute("data-chips")] || []).map(function (o) {
      return '<label><input type="' + tipo + '" name="' + esc(nome) + '" value="' + esc(o) + '"><span>' + esc(o) + "</span></label>";
    }).join("");
  });

  var val = function (f, n) { var el = f.querySelector('[name="' + n + '"]'); return el ? String(el.value || "").trim() : ""; };
var marcados = function (f, n) {
  var m = $$('[name="' + n + '"]:checked', f).map(function (i) { return i.value; });
  if (m.length) return m;
  /* campo de texto livre (substitui os chips de busca/falta em 18/12) */
  var t = f.querySelector('textarea[name="' + n + '"], input[type="text"][name="' + n + '"]');
  return t ? String(t.value || '').split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(Boolean) : [];
};
  var telOk = function (t) { return t.replace(/\D/g, "").length >= 10; };
  var marcar = function (f, n, ok) { var el = f.querySelector('[name="' + n + '"]'); if (el) el.setAttribute("aria-invalid", ok ? "false" : "true"); return ok; };

  var REGRAS = {
    praia_interesse: function (f) {
      var a = marcar(f, "nome", val(f, "nome").length > 1), b = marcar(f, "telefone", telOk(val(f, "telefone"))),
          c = marcar(f, "email", /.+@.+\..+/.test(val(f, "email"))), d = marcar(f, "bairro", !!val(f, "bairro"));
      if (!(a && b && c && d)) return "Preencha nome, WhatsApp, e-mail e bairro.";
      if (!marcados(f, "fisica").length) return "Diga se você costuma comprar em loja física.";
      if (!marcados(f, "delivery").length) return "Diga se quer delivery.";
      if (!marcados(f, "busca").length) return "Conte o que você busca na galeria.";
      return "";
    },
    praia_lojista: function (f) {
      var a = marcar(f, "nome", val(f, "nome").length > 1), b = marcar(f, "telefone", telOk(val(f, "telefone"))), c = marcar(f, "segmento", !!val(f, "segmento"));
      if (!(a && b && c) || !marcados(f, "vende_por").length) return "Preencha todos os campos para a gente te chamar.";
      return "";
    }
  };

  // barra de progresso do formulário de interesse
  var fc = $("#fc");
  if (fc) {
    var progresso = function () {
      var itens = [val(fc, "nome").length > 1, telOk(val(fc, "telefone")), /.+@.+\..+/.test(val(fc, "email")), !!val(fc, "bairro"), marcados(fc, "fisica").length > 0, marcados(fc, "delivery").length > 0, marcados(fc, "busca").length > 0];
      var p = Math.round(itens.filter(Boolean).length / itens.length * 100);
      $("[data-progresso]", fc).style.width = p + "%";
      $("[data-progresso-num]", fc).textContent = p + "%";
    };
    fc.addEventListener("input", progresso); fc.addEventListener("change", progresso);
  }

  $$("[data-form]").forEach(function (f) {
    var origem = f.getAttribute("data-form");
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var msg = (REGRAS[origem] || function () { return ""; })(f);
      $("[data-erro]", f).textContent = msg;
      if (msg) { var inv = f.querySelector('[aria-invalid="true"]'); if (inv) inv.focus(); return; }

      // formato do /lead.php (o mesmo da v2)
      var ROTULOS = { bairro: "Bairro", segmento: "Segmento", genero: "Gênero", idade: "Idade", fisica: "Compra em loja física", delivery: "Quer delivery", busca: "O que busca", falta: "Sente falta de", vende_por: "Vende hoje por" };
      var campos = { "Formulário": origem === "praia_lojista" ? "Quero abrir loja (página v3)" : "Interesse do consumidor (página v3)" };
      ["bairro", "segmento", "genero", "idade"].forEach(function (n) { var v = val(f, n); if (v) campos[ROTULOS[n]] = v; });
      ["fisica", "delivery", "busca", "falta", "vende_por"].forEach(function (n) { var m = marcados(f, n); if (m.length) campos[ROTULOS[n]] = m.join(", "); });
      if (origem === "praia_interesse") campos["Aceita mensagens"] = f.querySelector('[name="optin"]:checked') ? "Sim" : "Não (não enviar mensagens)";
      campos["Página"] = location.href.split("#")[0];
      var dados = {
        titulo: origem, nome: val(f, "nome"), tel: val(f, "telefone"), email: val(f, "email"),
        campos: campos, website: val(f, "website")
      };

      var botao = f.querySelector('button[type="submit"]');
      var concluir = function (eid) {
        rastrear("lead", { origem: origem, eventID: eid });
        f.hidden = true;
        var ok = $('[data-feito="' + origem + '"]');
        if (ok) { ok.hidden = false; ok.focus({ preventScroll: true }); ok.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "center" }); }
      };
      /* CRM SOMAR: grava o lead (mesma função da v2). Nunca bloqueia o envio por e-mail. */
      var qs = new URLSearchParams(location.search);
      var ck = function (n) { var r = document.cookie.match("(?:^|; )" + n + "=([^;]*)"); return r ? r[1] : ""; };
      var eid = "pv3" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      var bairro = val(f, "bairro"), busca = marcados(f, "busca"), optin = !!f.querySelector('[name="optin"]:checked');
      var morador = /Jardim Oce|Barra da Tijuca|Recreio|Itanhang/.test(bairro);
      /* Regra de lead qualificado (consumidor). Pontos -> classe C1..C4; C1 e C2 são MQL. */
      var NOSSOS = ["Costureira e ajustes de roupa", "Conserto de relógio e bateria", "Ótica", "Assistência de celular", "Filtro e purificador de água", "Barbearia", "Salão de beleza", "Moda praia e fitness"];
      var pontuar = function (pop) {
        var p = 0, falta = marcados(f, "falta"), fis = marcados(f, "fisica")[0] || "", idade = val(f, "idade");
        if (/Jardim Oce|Barra da Tijuca/.test(bairro)) p += 3; else if (/Recreio|Itanhang|São Conrado/.test(bairro)) p += 2; else if (/Jacarepagu/.test(bairro)) p += 1;
        if (val(f, "genero") === "Mulher") p += 1;
        if (/^(25|35|45)/.test(idade)) p += 1;
        if (/^Sim/.test(fis)) p += 2; else if (/^Às vezes/.test(fis)) p += 1;
        if (busca.length >= 3) p += 2; else if (busca.length === 2) p += 1;
        p += Math.min(2, falta.filter(function (x) { return NOSSOS.indexOf(x) >= 0 || /costur|ajuste|rel[oó]gio|bateria|[oó]tica|[oó]culo|celular|filtro|purificador|barb|sal[aã]o|cabel|praia|fitness/i.test(x); }).length);
        if (/prefiro ir na loja/.test(marcados(f, "delivery").join())) p += 1;
        if (optin) p += 1;
        if (pop) {
          if (pop.ja_veio === "Já comprei aqui") p += 2; else if (/^Já passei/.test(pop.ja_veio || "")) p += 1;
          if (pop.loja_preferida && !/^(Não sei|Nenhuma)/.test(pop.loja_preferida)) p += 2; else if (/^Não sei/.test(pop.loja_preferida || "")) p += 1;
        }
        var cl = p >= 10 ? "C1" : p >= 7 ? "C2" : p >= 4 ? "C3" : "C4";
        return { score: p, classe: cl, mql: cl === "C1" || cl === "C2", temp: (cl === "C1" || cl === "C2" ? "Quente" : cl === "C3" ? "Morno" : "Frio") + " (" + cl + ")" };
      };
      var pts = origem === "praia_interesse" ? pontuar(null) : null;
      var temp = pts ? pts.temp : "";
      var extra = { form: origem, pagina: "v3", event_id: eid, fbp: ck("_fbp"), fbc: ck("_fbc") || (qs.get("fbclid") ? "fb.1." + Date.now() + "." + qs.get("fbclid") : ""), user_agent: navigator.userAgent.slice(0, 300) };
      if (origem === "praia_interesse") {
        extra.bairro = bairro; extra.morador_barra = morador ? "1" : "0"; extra.delivery = marcados(f, "delivery").join(", ");
        extra.busca = busca.join(", "); extra.falta = marcados(f, "falta").join(", "); extra.optin = optin ? "1" : "0"; extra.temperatura_site = temp;
        extra.genero = val(f, "genero"); extra.faixa_idade = val(f, "idade"); extra.compra_fisica = marcados(f, "fisica").join(", ");
        extra.falta_nossa = marcados(f, "falta").filter(function (x) { return NOSSOS.indexOf(x) >= 0; }).join(", ");
        extra.score = String(pts.score); extra.mql_consumidor = pts.classe; extra.mql = pts.mql ? "1" : "0";
      } else {
        extra.segmento = val(f, "segmento"); extra.vende_por = marcados(f, "vende_por").join(", ");
      }
      var msgCrm = Object.keys(campos).filter(function (k) { return k !== "Página"; }).map(function (k) { return k + ": " + campos[k]; }).join(" | ");
      var payload = { project_key: CFG.crmProjeto, event: "form_submit", name: val(f, "nome"), phone: val(f, "telefone").replace(/\D/g, ""),
        email: val(f, "email"), company: val(f, "nome"), message: msgCrm, page_url: location.href.split("#")[0], extra: extra };
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"].forEach(function (k) { if (qs.get(k)) payload[k] = qs.get(k).slice(0, 250); });
      var crm = (CFG.crmUrl && CFG.crmKey && CFG.crmProjeto)
        ? Promise.race([fetch(CFG.crmUrl, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", apikey: CFG.crmKey, Authorization: "Bearer " + CFG.crmKey }, body: JSON.stringify({ p_payload: payload }) }).then(function (r) { return r.ok ? r.json() : null; }).then(function (id) { if (typeof id === "string") { try { sessionStorage.setItem("praia_lead", id); } catch (e) {} } }).catch(function () {}), new Promise(function (r) { setTimeout(r, 2500); })])
        : Promise.resolve();
      try { if (window.fbq) { var nm = val(f, "nome").toLowerCase().split(" "); window.fbq("init", CFG.metaPixelId, { em: val(f, "email").toLowerCase(), ph: payload.phone.length <= 11 ? "55" + payload.phone : payload.phone, fn: nm[0] || "", ln: nm.slice(-1)[0] || "", ct: "riodejaneiro", st: "rj", country: "br" }); } } catch (e) {}
      /* resumo do formulário que vai junto na mensagem do WhatsApp (sem e-mail/telefone) */
      var resumoWpp = (origem === "praia_lojista"
        ? [["Nome", val(f, "nome")], ["Segmento", val(f, "segmento")], ["Vende hoje por", marcados(f, "vende_por").join(", ")]]
        : [["Nome", val(f, "nome")], ["Bairro", bairro], ["Procuro", busca.join(", ")]])
        .filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ": " + x[1]; }).join("\n");
      var irWhats = function () {
        var num = String(origem === "praia_lojista" ? CFG.whatsLojista : (CFG.whatsConsumidor || CFG.whatsLojista)).replace(/\D/g, "");
        var txt = origem === "praia_lojista" ? (CFG.mensagemLojista || "") : (CFG.mensagemConsumidor || "");
        if (resumoWpp) txt += "\n\n" + resumoWpp;
        if (!num) return;
        rastrear("whatsapp", { origem: origem, eventID: eid + "_wpp" });
        setTimeout(function () { location.href = "https://wa.me/" + num + "?text=" + encodeURIComponent(txt); }, 1200);
      };
      var avisarMql = function (r, sufixo) {
        if (!r || !r.mql) return;
        try {
          if (window.fbq) window.fbq("track", "CompleteRegistration", { content_name: "consumidor_mql", status: r.classe }, { eventID: eid + "_mql" + (sufixo || "") });
          if (window.fbq) window.fbq("trackCustom", "LeadQualificado", { classe: r.classe, pontos: r.score });
          if (CFG.ga4Id) window.gtag("event", "qualify_lead", { lead_class: r.classe, value: r.score });
          window.dataLayer.push({ event: "praia_mql", classe: r.classe, pontos: r.score });
        } catch (e) {}
      };
      /* consumidor: depois do formulário vai para a página de obrigado, que leva ao WhatsApp */
      var irObrigado = function () {
        var dest = CFG.paginaObrigado || "";
        if (!dest) { irWhats(); return; }
        try { sessionStorage.setItem("praia_nome", (val(f, "nome").split(" ")[0] || "").slice(0, 40)); sessionStorage.setItem("praia_resumo", resumoWpp.slice(0, 600));
          sessionStorage.setItem("praia_cupom", JSON.stringify({ nome: val(f, "nome").slice(0, 80), email: val(f, "email").slice(0, 120), tel: val(f, "telefone").slice(0, 30) })); } catch (e) {}
        setTimeout(function () { location.href = dest; }, 600);
      };
      var pop = document.getElementById("pop5");
      var concluirTudo = function () {
        concluir(eid);
        if (origem !== "praia_interesse") { irWhats(); return; }
        avisarMql(pts);
        if (!pop || typeof pop.showModal !== "function" || (CFG.desconto && CFG.desconto.ativo === false)) { irObrigado(); return; }
        var dsc = CFG.desconto || {}, ptx = document.querySelector("[data-pop5-txt]");
        if (ptx) {
          var ls = dsc.lojas || [], quais = ls.length ? (ls.length > 1 ? ls.slice(0, -1).join(", ") + " e " + ls[ls.length - 1] : ls[0]) : "";
          ptx.textContent = "Seu desconto de 5% " + (quais ? (ls.length > 1 ? "nas lojas " : "na loja ") + quais : "nas lojas selecionadas") +
            " já está liberado, até " + (dsc.validade || "31 de dezembro") + (dsc.minimo ? ", em compras a partir de " + dsc.minimo + " (pode somar lojas)" : "") + ". Um cupom por pessoa. Se quiser, responda para a gente indicar as lojas certas para você.";
        }
        var pf = document.getElementById("pop5f");
        pf.onsubmit = function (ev2) {
          var sim = ev2.submitter && ev2.submitter.value === "sim";
          var resp = { ja_veio: marcados(pf, "ja_veio")[0] || "", loja_preferida: val(pf, "loja_preferida") };
          if (sim && (resp.ja_veio || resp.loja_preferida)) {
            var r2 = pontuar(resp), ex2 = { form: origem, pagina: "v3", ja_veio: resp.ja_veio, loja_preferida: resp.loja_preferida, desconto_5: "1",
              score: String(r2.score), mql_consumidor: r2.classe, mql: r2.mql ? "1" : "0", temperatura_site: r2.temp };
            if (CFG.crmUrl) fetch(CFG.crmUrl, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", apikey: CFG.crmKey, Authorization: "Bearer " + CFG.crmKey },
              body: JSON.stringify({ p_payload: { project_key: CFG.crmProjeto, event: "pop_5", name: payload.name, phone: payload.phone, email: payload.email, page_url: payload.page_url, extra: ex2 } }) }).catch(function () {});
            rastrear("popup_5", { origem: origem, ja_veio: resp.ja_veio, loja: resp.loja_preferida });
            if (r2.mql && !pts.mql) avisarMql(r2, "p");
          } else rastrear("popup_5_pulou", { origem: origem });
          setTimeout(irObrigado, 300);
        };
        pop.addEventListener("cancel", function () { rastrear("popup_5_pulou", { origem: origem }); irObrigado(); }, { once: true });
        setTimeout(function () { pop.showModal(); }, 500);
      };

      if (!CFG.webhookUrl) { crm.then(concluirTudo); return; }
      if (botao) { botao.disabled = true; botao.style.opacity = ".6"; }
      crm.then(function () { return fetch(CFG.webhookUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados), keepalive: true }); })
        .then(function (r) { if (r.status === 429) throw new Error("limite"); return r; })
        .then(concluirTudo)
        .catch(function (e) {
          if (botao) { botao.disabled = false; botao.style.opacity = ""; }
          $("[data-erro]", f).textContent = e && e.message === "limite"
            ? "Muitos envios seguidos. Tente de novo em alguns minutos."
            : "Não conseguimos enviar agora. Tente de novo ou chame no WhatsApp (21) 95913-9064.";
        });
      return;
    });
  });

  /* -------------------------------------------------------------------
     8. NOTAS DE INTEGRAÇÃO (tabela de campos para o Gabriel)
     ------------------------------------------------------------------- */
  var dev = $("[data-dev]");
  if (dev && CFG.mostrarNotasDev) {
    dev.hidden = false;
    var S = [
      ["Interesse", "nome", "texto", "sim"], ["Interesse", "telefone", "telefone (WhatsApp)", "sim"], ["Interesse", "email", "e-mail", "sim"],
      ["Interesse", "bairro", "lista: " + OP.BAIRROS.join(" · "), "sim"], ["Interesse", "delivery", "escolha única: " + OP.DELIV.join(" · "), "sim"],
      ["Interesse", "busca[]", "múltipla: " + OP.BUSCA.join(" · "), "pelo menos 1"], ["Interesse", "falta[]", "múltipla: " + OP.FALTA.join(" · "), "não"],
      ["Interesse", "optin", "caixa (LGPD)", "não (sem ela, não manda mensagem)"],
      ["Lojista", "nome", "texto (nome + marca)", "sim"], ["Lojista", "telefone", "telefone (WhatsApp)", "sim"],
      ["Lojista", "segmento", "lista: " + OP.SEG.join(" · "), "sim"], ["Lojista", "vende_por", "escolha única: " + OP.HOJE.join(" · "), "sim"]
    ];
    $("[data-spec]", dev).innerHTML = S.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("");
  }

  var ano = $("[data-ano]"); if (ano) ano.textContent = new Date().getFullYear();

  /* -------------------------------------------------------------------
     A PARTIR DAQUI: SÓ MOVIMENTO.
     ------------------------------------------------------------------- */
  var nav = $("[data-nav]"), flutua = $("[data-flutua]"), hero = $(".hero");
  if (reduzido) { if (flutua) flutua.classList.add("ativa"); return; }
  html.classList.add("anim-pronta");

  // título do hero palavra a palavra (preserva spans)
  var n = 0;
  (function andar(no) {
    Array.prototype.slice.call(no.childNodes).forEach(function (filho) {
      if (filho.nodeType === 3) {
        var frag = document.createDocumentFragment();
        filho.textContent.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          var s = document.createElement("span"); s.className = "palavra"; s.style.setProperty("--w", n++); s.textContent = p; frag.appendChild(s);
        });
        filho.parentNode.replaceChild(frag, filho);
      } else if (filho.nodeType === 1 && filho.tagName !== "BR") {
        if (filho.classList.contains("texto-ia")) { filho.classList.add("palavra"); filho.style.setProperty("--w", n++); }
        else andar(filho);
      }
    });
  })($("[data-palavras]"));
  requestAnimationFrame(function () { requestAnimationFrame(function () { if (hero) hero.classList.add("montado"); }); });

  // revelar ao entrar na tela
  var revelar = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visivel"); revelar.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  var observarTudo = function () { $$("[data-revela]:not(.visivel)").forEach(function (el) { revelar.observe(el); }); };
  observarTudo();
  if (ig) observarTudo();

  // rolagem suave (Lenis), se carregar
  var lenis = null;
  window.addEventListener("load", function () {
    if (CFG.rolagemSuave && window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
      $$('a[href^="#"]').forEach(function (a) {
        a.addEventListener("click", function (e) {
          var id = a.getAttribute("href"); if (id.length < 2) return;
          var alvo = document.querySelector(id); if (!alvo) return;
          e.preventDefault(); lenis.scrollTo(alvo, { offset: -76 });
        });
      });
    }
  });

  // esteira arrastável com inércia
  var esteira = $("[data-esteira]"), trilho = $("[data-trilho]");
  var est = { x: 0, v: -0.6, arrastando: false, ultX: 0, largura: 0 };
  if (trilho) {
    trilho.innerHTML += trilho.innerHTML;
    var medir = function () { est.largura = trilho.scrollWidth / 2; };
    medir(); window.addEventListener("resize", medir);
    esteira.addEventListener("pointerdown", function (e) { est.arrastando = true; est.ultX = e.clientX; esteira.setPointerCapture(e.pointerId); });
    esteira.addEventListener("pointermove", function (e) { if (!est.arrastando) return; var d = e.clientX - est.ultX; est.ultX = e.clientX; est.x += d; est.v = d; });
    var soltar = function () { est.arrastando = false; };
    esteira.addEventListener("pointerup", soltar); esteira.addEventListener("pointercancel", soltar);
  }

  // laço único
  var ultimoY = 0;
  (function quadro(t) {
    if (lenis) lenis.raf(t);
    var y = window.scrollY;
    if (nav) nav.classList.toggle("escondida", y > 400 && y > ultimoY + 2);
    if (nav && y < ultimoY - 2) nav.classList.remove("escondida");
    if (flutua) flutua.classList.toggle("ativa", y > window.innerHeight * 0.8);
    ultimoY = y;
    if (trilho && est.largura) {
      if (!est.arrastando) { est.v += (-0.6 - est.v) * 0.04; est.x += est.v; }
      if (est.x <= -est.largura) est.x += est.largura;
      if (est.x > 0) est.x -= est.largura;
      trilho.style.transform = "translate3d(" + est.x + "px,0,0)";
    }
    requestAnimationFrame(quadro);
  })(0);

  /* ?secao=lojista (anúncio de lojista): abre direto no formulário, sem perder as UTMs */
  try {
    var sec = new URLSearchParams(location.search).get("secao");
    var alvo = sec && /^[a-z-]+$/.test(sec) ? document.getElementById(sec) : null;
    if (alvo) setTimeout(function () { alvo.scrollIntoView({ behavior: "smooth", block: "start" }); }, 400);
  } catch (e) {}
})();
