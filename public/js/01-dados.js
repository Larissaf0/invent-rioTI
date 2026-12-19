/* =====================================================
   OPÇÕES DE CADASTRO (listas vazias: o usuário digita ou escolhe o que já foi cadastrado)
===================================================== */
/* =====================================================
   ESTRUTURA DE SECRETARIAS E ÓRGÃOS MUNICIPAIS
===================================================== */
/* Setores e órgãos: carregados do banco de dados (coleção "setores") ao entrar no sistema */
let SETORES_DETALHE = [];   // [{sigla, nome, superior}]
let SETORES = [];           // nomes exibidos nos menus
let SECRETARIAS_SIGLAS = {}; // nome -> sigla

function definirSetores(lista){
  SETORES_DETALHE = (lista || []).filter(s => s && s.nome && s.sigla)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  SECRETARIAS_SIGLAS = {};
  SETORES_DETALHE.forEach(s => { SECRETARIAS_SIGLAS[s.nome] = s.sigla; });
  SETORES = SETORES_DETALHE.map(s => s.nome);
  if(!SETORES.includes('A revisar')) SETORES.push('A revisar');
  if(typeof preencherListasSetores === 'function') preencherListasSetores();
}

function formatSecretariaNome(nome){
  if(!nome) return "";
  let s = String(nome).trim();
  s = s.replace(/PROCON\s+[A-Za-zÀ-ÖØ-öø-ÿ]+/gi, "PROCON");
  s = s.replace(/\bSecretaria\b/gi, "Sec.");
  s = s.replace(/\bCoordenadoria\b/gi, "Coord.");
  return s;
}

// Chave de comparação: ignora prefixos (Sec., Secretaria, Coord., de, da...) e acentos
function chaveSetor(s){
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/\b(secretaria|sec|coordenadoria|coord|coordenaria|diretoria|de|da|do|das|dos|e)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

function normalizeSetor(s){
  const bruto = formatSecretariaNome(String(s || '').trim());
  if(!bruto) return '';
  if(SETORES.includes(bruto)) return bruto;
  const porSigla = SETORES_DETALHE.find(d => d.sigla.toUpperCase() === bruto.toUpperCase());
  if(porSigla) return porSigla.nome;
  const chave = chaveSetor(bruto);
  const porNome = SETORES_DETALHE.find(d => chaveSetor(d.nome) === chave);
  return porNome ? porNome.nome : bruto;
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

