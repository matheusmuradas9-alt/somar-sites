/* =====================================================================
   PRAIA SHOPPING BARRA · config.js  ←  O ÚNICO ARQUIVO QUE VOCÊ PRECISA EDITAR
   ---------------------------------------------------------------------
   Lojas, horários, contatos, rastreamento, CRM, mapas, Instagram e
   imagens ficam aqui. Deixe "" para desligar um item.
   Depois de editar: bumpe o ?v= deste arquivo no index.html.
   (Na versão Elementor, este bloco está no topo do código colado.)
   Arquitetura SOMAR: config → tokens.css → base.css → site.css → main.js
   ===================================================================== */
window.PRAIA_CONFIG = {

  /* ---------------- 1. DADOS DA GALERIA ---------------- */
  nome: "Praia Shopping Barra",
  desde: 2006,
  endereco: "Av. Olegário Maciel, 484",
  bairro: "Barra da Tijuca · Rio de Janeiro",
  cep: "22621-200",

  /* Horários: 0 = domingo … 6 = sábado. null = fechado. */
  horarios: {
    0: null,
    1: ["10:00", "19:00"],
    2: ["10:00", "19:00"],
    3: ["10:00", "19:00"],
    4: ["10:00", "19:00"],
    5: ["10:00", "19:00"],
    6: ["10:00", "17:00"]
  },

  /* Distâncias (regra atual da v2). ⚠ CONFERIR: o post fixado do
     Instagram diz "4 min do metrô Jardim Oceânico".                 */
  distancias: {
    praia: "8 min",
    metro: "13 min a pé"
  },

  /* ---------------- 2. MAPAS ----------------
     As coordenadas posicionam o pino. Os links abrem nos apps.      */
  mapa: {
    lat: -23.0108,   // ⚠ CONFERIR no Google Maps (usado só nos dados para o Google)
    lng: -43.3093,
    googleEmbed: "https://www.google.com/maps?q=Av.+Oleg%C3%A1rio+Maciel,+484+-+Barra+da+Tijuca,+Rio+de+Janeiro&z=16&output=embed",
    googleLink: "https://www.google.com/maps/search/?api=1&query=Av.+Oleg%C3%A1rio+Maciel,+484,+Barra+da+Tijuca,+Rio+de+Janeiro",
    rotaMetro: "https://www.google.com/maps/dir/?api=1&origin=Esta%C3%A7%C3%A3o+Jardim+Oce%C3%A2nico&destination=Av.+Oleg%C3%A1rio+Maciel,+484,+Barra+da+Tijuca&travelmode=walking",
    waze: "https://waze.com/ul?q=Av.%20Oleg%C3%A1rio%20Maciel%20484%20Barra%20da%20Tijuca&navigate=yes",
    uber: "https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=Av.%20Oleg%C3%A1rio%20Maciel%2C%20484%2C%20Barra%20da%20Tijuca%2C%20Rio%20de%20Janeiro"
  },

  /* ---------------- 3. CONTATO DA ADMINISTRAÇÃO ----------------
     WhatsApp para quem quer abrir loja (fonte: post fixado do Instagram).
     Só dígitos, com 55 + DDD.                                       */
  whatsLojista: "5521959139064",
  mensagemLojista: "Olá! Vim pela página do Praia Shopping e quero saber sobre as lojas disponíveis.",

  /* ---------------- 4. INSTAGRAM ---------------- */
  instagram: {
    usuario: "praiashoppingbarra",
    seguidores: "8,8 mil",
    /* Posts mostrados na dobra "No Instagram".
       imagem: arquivo em /img (troque por uma foto baixada do post, se quiser). */
    posts: [
      { url: "https://www.instagram.com/praiashoppingbarra/p/DggpnVRhH8S/", imagem: "img/fachada.webp",  titulo: "20 anos com quem faz o comércio da Barra", tag: "Fixado" },
      { url: "https://www.instagram.com/praiashoppingbarra/p/DgqWDPhtjkl/", imagem: "img/equality.webp", titulo: "Quem conta o Praia Shopping são as lojas · moda e praia", tag: "Parte 1 de 3" },
      { url: "https://www.instagram.com/praiashoppingbarra/p/DgsRp0xtknZ/", imagem: "img/collora.webp",  titulo: "Quem conta o Praia Shopping são as lojas · serviços e sabores", tag: "Parte 2 de 3" },
      { url: "https://www.instagram.com/praiashoppingbarra/p/Dgu2dWFxhBo/", imagem: "img/tutto.webp",    titulo: "Quem conta o Praia Shopping são as lojas · tecnologia", tag: "Parte 3 de 3" }
    ]
  },

  /* ---------------- 5. LOJAS ----------------
     seg: moda | serv | tech   ·   foto: arquivo em /img                */
  segmentos: { moda: "Moda e praia", serv: "Serviços e sabores", tech: "Tecnologia e utilidades" },
  lojas: [
    { seg: "moda", foto: "equality",   nome: "Equality",           desc: "Linho e alfaiataria" },
    { seg: "moda", foto: "zoke",       nome: "Zoke",               desc: "Biquínis e conjuntos esportivos" },
    { seg: "moda", foto: "dalhi",      nome: "Dalhi",              desc: "Inspiração indiana" },
    { seg: "moda", foto: "endorphine", nome: "Endorphine",         desc: "Fitwear para academia" },
    { seg: "moda", foto: "petit",      nome: "Meu Amor Petit",     desc: "Infantil de 0 a 16 anos" },
    { seg: "moda", foto: "soul",       nome: "Soul Style",         desc: "Bijuterias e semijoias" },
    { seg: "serv", foto: "collora",    nome: "Espaço Collora",     desc: "Cabelo, mãos e pés" },
    { seg: "serv", foto: "barbearia",  nome: "Barbearia Olegário", desc: "Corte e barba" },
    { seg: "serv", foto: "costura",    nome: "Ponto da Costura",   desc: "Costura, bordados e bolsas desde 1999" },
    { seg: "serv", foto: "jesse",      nome: "Relojoaria Jessé",   desc: "Relógios, baterias e lembranças" },
    { seg: "serv", foto: "harad",      nome: "Harad",              desc: "Comida árabe a quilo" },
    { seg: "tech", foto: "tutto",      nome: "Tutto Cell",         desc: "Celulares e informática" },
    { seg: "tech", foto: "oui",        nome: "Oui",                desc: "Ótica" },
    { seg: "tech", foto: "soft",       nome: "Soft · Barra Filtros", desc: "Purificadores de água" }
  ],

  /* ---------------- 6. CRM E RASTREAMENTO (mesmos da v2 no ar) ----------------
     webhookUrl: o /lead.php da raiz do site (o mesmo da v2). Ele manda o
     aviso de lead por e-mail para a equipe e o CRM SOMAR. Formato enviado:
     { nome, tel, email, titulo, campos: {...}, website: "" (anti-spam) }.
     "titulo" diz de qual formulário veio: praia_interesse | praia_lojista.
     Sem opt-in, o lead entra no CRM mas não recebe mensagens.        */
  webhookUrl: "/lead.php",
  /* CRM SOMAR (Supabase): a mesma entrada da v2 (lead_ingest). Chave pública de escrita só nesta função. */
  crmUrl: "https://wyqbtqqtpkbtmjkcrlxf.supabase.co/rest/v1/rpc/lead_ingest",
  crmKey: "sb_publishable_5mw7T1Zv8hwoQUXw4EAfIw_syrKClXE",
  crmProjeto: "032a002cfa2348fda9d38cb34fc2d6a9a8f6f0f4b44345648bfa1c129b88ac83",
  /* WhatsApp de quem quer conhecer as lojas (mesmo número; o robô separa pelo formulário). */
  whatsConsumidor: "5521959139064",
  /* Página de obrigado do formulário de novidades (depois dela, o WhatsApp abre sozinho).
     "" desliga e volta a ir direto para o WhatsApp.                    */
  paginaObrigado: "/v3/obrigado/",
  segundosAteWhats: 6,
  mensagemDesconto: "Oi! Preenchi o formulário do Praia Shopping e quero usar meus 5% de desconto. Quais lojas participam?",
  mensagemConsumidor: "Oi! Vim pela página do Praia Shopping e quero conhecer as lojas.",
  metaPixelId: "2316429355804473",
  gtmId: "GTM-K7Z2FXRH",
  ga4Id: "G-GFTT4MF214",  // GA4 do Praia; a visita vem pela tag do GTM, aqui só os eventos de lead
  googleAdsId: "AW-18618322209",
  googleAdsConversao: "AW-18618322209/EC5cCPi-rMcdEKGa9K1F",  // conversão de lead da v2
  privacidade: "/privacidade.html",
  /* Consentimento (LGPD): Pixel e anúncios só medem depois do "Aceitar". */
  pedirConsentimento: true,

  /* ---------------- 7. IMAGENS ----------------
     Pasta das fotos. Deixe "img/" no site da Hostinger (pasta dist).
     No Elementor: suba as fotos em Mídia e cole aqui a pasta,
     ex.: "https://praiashoppingbarra.com.br/wp-content/uploads/2026/12/"  */
  baseImagens: "/v3/img/",

  /* ---------------- 8. EFEITOS E NOTAS ---------------- */
  /* ---------------- DESCONTO DE 5% (pop-up após o formulário de novidades) ----------------
     ativo: false desliga o pop-up (a pessoa vai direto para o WhatsApp).
     lojas: nomes das lojas que topam o desconto, ex.: ["Equality", "Zoke"].
     Com a lista preenchida, o pop-up mostra os nomes e só oferece essas lojas.
     Vazia, mostra "lojas selecionadas" e manda consultar no WhatsApp ou na administração.                       */
  desconto: {
    ativo: true,
    validade: "31 de dezembro",
    minimo: "R$ 75",   // compra mínima; pode somar compras em mais de uma loja participante
    regras: ["Ação por tempo limitado: vale até 31 de dezembro.", "Compra mínima de R$ 75. Pode somar compras em mais de uma loja participante.", "Um cupom por pessoa.", "Mostre o cupom na loja, com seu nome, e-mail e telefone."],
    lojas: []
  },

  rolagemSuave: true,      // Lenis via CDN. false para desligar.
  mostrarNotasDev: false   // painel "Notas para o Gabriel" no rodapé. false antes de publicar.
};
