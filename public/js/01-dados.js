/* =====================================================
   OPÇÕES DE CADASTRO (listas vazias: o usuário digita ou escolhe o que já foi cadastrado)
===================================================== */
/* =====================================================
   ESTRUTURA DE SECRETARIAS E ÓRGÃOS MUNICIPAIS
===================================================== */
const SECRETARIAS_LISTA = [
  { nome: "Sec. de Administração", sigla: "SADM" },
  { nome: "Sec. de Comunicação", sigla: "GP-CCM" },
  { nome: "Sec. de Cultura e Esporte", sigla: "SCE" },
  { nome: "Sec. de Desenvolvimento Econômico, Ciência e Tecnologia", sigla: "SDECT" },
  { nome: "Sec. de Desenvolvimento Rural", sigla: "SDR" },
  { nome: "Sec. de Desenvolvimento Social", sigla: "SDS" },
  { nome: "Sec. de Educação", sigla: "SEDUC" },
  { nome: "Sec. de Finanças", sigla: "SFIN" },
  { nome: "Sec. de Desenvolvimento Urbano e Obras", sigla: "SDUO" },
  { nome: "Sec. de Planejamento e Meio Ambiente", sigla: "SPMA" },
  { nome: "Sec. Municipal de Saúde", sigla: "SSAU" },
  { nome: "Sec. de Serviços Públicos", sigla: "SSP" },
  { nome: "Gabinete do Prefeito", sigla: "GP" },
  { nome: "Controladoria e Controle Interno", sigla: "UCI" },
  { nome: "Procuradoria-Geral do Município", sigla: "PG" },
  { nome: "Coord. Municipal da Juventude", sigla: "CJUV" },
  { nome: "Coord. Municipal da Mulher", sigla: "CMUL" },
  { nome: "Fundo Previdenciário dos Servidores Municipais", sigla: "FUNPREV" },
  { nome: "PROCON", sigla: "PROCON" }
];

const SECRETARIAS_SIGLAS = {
  "Sec. de Administração": "SADM",
  "Sec. de Comunicação": "GP-CCM",
  "Sec. de Cultura e Esporte": "SCE",
  "Sec. de Desenvolvimento Econômico, Ciência e Tecnologia": "SDECT",
  "Sec. de Desenvolvimento Rural": "SDR",
  "Sec. de Desenvolvimento Social": "SDS",
  "Sec. de Educação": "SEDUC",
  "Sec. de Finanças": "SFIN",
  "Sec. de Desenvolvimento Urbano e Obras": "SDUO",
  "Sec. de Planejamento e Meio Ambiente": "SPMA",
  "Sec. Municipal de Saúde": "SSAU",
  "Sec. de Serviços Públicos": "SSP",
  "Gabinete do Prefeito": "GP",
  "Controladoria e Controle Interno": "UCI",
  "Procuradoria-Geral do Município": "PG",
  "Coord. Municipal da Juventude": "CJUV",
  "Coord. Municipal da Mulher": "CMUL",
  "Fundo Previdenciário dos Servidores Municipais": "FUNPREV",
  "PROCON": "PROCON"
};

const SETORES = SECRETARIAS_LISTA.map(s => s.nome);

function formatSecretariaNome(nome){
  if(!nome) return "";
  let s = String(nome).trim();
  s = s.replace(/PROCON\s+[A-Za-zÀ-ÖØ-öø-ÿ]+/gi, "PROCON");
  s = s.replace(/\bSecretaria\b/gi, "Sec.");
  s = s.replace(/\bCoordenadoria\b/gi, "Coord.");
  return s;
}

function normalizeSetor(s){
  if(!s) return "Sec. de Administração";
  let str = formatSecretariaNome(String(s).trim());
  if(SETORES.includes(str)) return str;
  for(const [nome, sigla] of Object.entries(SECRETARIAS_SIGLAS)){
    if(str.toUpperCase() === sigla.toUpperCase() || str.toUpperCase() === nome.toUpperCase()) return nome;
  }
  const lower = str.toLowerCase();
  if(lower.includes("administra") || lower === "sadm") return "Sec. de Administração";
  if(lower.includes("comunica") || lower === "gp-ccm") return "Sec. de Comunicação";
  if(lower.includes("cultura") || lower.includes("esporte") || lower === "sce") return "Sec. de Cultura e Esporte";
  if(lower.includes("econôm") || lower.includes("ciência") || lower.includes("tecnologia") || lower === "sdect") return "Sec. de Desenvolvimento Econômico, Ciência e Tecnologia";
  if(lower.includes("rural") || lower.includes("agricultura") || lower === "sdr") return "Sec. de Desenvolvimento Rural";
  if(lower.includes("assistência") || lower.includes("social") || lower === "sds") return "Sec. de Desenvolvimento Social";
  if(lower.includes("educa") || lower === "seduc") return "Sec. de Educação";
  if(lower.includes("tribut") || lower.includes("finan") || lower.includes("arrecada") || lower === "sfin") return "Sec. de Finanças";
  if(lower.includes("obras") || lower.includes("urbano") || lower === "sduo") return "Sec. de Desenvolvimento Urbano e Obras";
  if(lower.includes("serviços públicos") || lower.includes("servicos publicos") || lower === "ssp") return "Sec. de Serviços Públicos";
  if(lower.includes("planeja") || lower.includes("meio ambiente") || lower === "spma") return "Sec. de Planejamento e Meio Ambiente";
  if(lower.includes("saúde") || lower.includes("saude") || lower === "ssau") return "Sec. Municipal de Saúde";
  if(lower.includes("gabinete") || lower.includes("prefeito") || lower === "gp") return "Gabinete do Prefeito";
  if(lower.includes("controladoria") || lower.includes("controle interno") || lower === "uci") return "Controladoria e Controle Interno";
  if(lower.includes("procuradoria") || lower === "pg") return "Procuradoria-Geral do Município";
  if(lower.includes("juventude") || lower === "cjuv") return "Coord. Municipal da Juventude";
  if(lower.includes("mulher") || lower === "cmul") return "Coord. Municipal da Mulher";
  if(lower.includes("funpressal") || lower.includes("funprev") || lower.includes("previdenciário") || lower.includes("previdencia")) return "Fundo Previdenciário dos Servidores Municipais";
  if(lower.includes("procon")) return "PROCON";
  return str;
}

/* Predefinições de Hardware (selecionáveis ou expansíveis pelo usuário, estilo planilha) */
const HARDWARE_PRESETS = {
  equipamento:[],
  processador:[],
  ram:[],
  tipoArmazenamento:[],
  armazenamento:[],
  complemento:[],
  origemFornecedor:[]
};

function addHardwarePreset(category, val){
  const clean = (val || "").trim();
  if(!clean || clean === "—") return;
  if(!HARDWARE_PRESETS[category]) HARDWARE_PRESETS[category] = [];
  if(!HARDWARE_PRESETS[category].includes(clean)){
    HARDWARE_PRESETS[category].push(clean);
    if(category === "ram"){
      populateRamReportFilter();
      populateInvSpecFilters();
    }
  }
}

function getOrigemPresets(){
  const setOrig = new Set();
  (HARDWARE_PRESETS.origemFornecedor || []).forEach(o => {
    const clean = (o || "").trim();
    if(clean && clean !== "—") setOrig.add(clean);
  });

  if(typeof pecasAvulsas !== 'undefined' && Array.isArray(pecasAvulsas)){
    pecasAvulsas.forEach(p => {
      const o = (p.origemFornecedor || "").trim();
      if(o && o !== "—") setOrig.add(o);
      if(Array.isArray(p.movimentacoes)){
        p.movimentacoes.forEach(m => {
          const mo = (m.origem || "").trim();
          if(mo && mo !== "—") setOrig.add(mo);
        });
      }
    });
  }

  return Array.from(setOrig).filter(Boolean).sort((a,b)=>a.localeCompare(b));
}

let inventario = [];
let usuarios = [];
let backups = [];

/* =====================================================
   DADOS: PEÇAS AVULSAS ARMAZENADAS (SEM TOMBAMENTO)
===================================================== */
const PECAS_CATEGORIAS = [
  "RAM",
  "Armazenamento (HDD/SSD)",
  "Fontes",
  "Cabos",
  "Outros"
];

const PECAS_ESTADOS = [
  "Novo",
  "Usado / Bom",
  "Para Teste",
  "Defeito / Descarte"
];

let pecasAvulsas = [];

