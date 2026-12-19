/* =====================================================
   DADOS: MÓDULO DE OBSERVAÇÕES E ANOTAÇÕES (3 ABAS)
   1. Checklist/Tarefas Realizadas
   2. Bloco de Notas Organizado
   3. Anotações por Secretaria
===================================================== */
const OBS_CATEGORIAS = [
  "Manutenção",
  "Backup & Segurança",
  "Aquisições",
  "Redes & Conectividade",
  "Licenças & Softwares",
  "Chamado Sec.",
  "Lembrete Geral"
];
const OBS_PRIORIDADES = ["Alta", "Média", "Baixa"];
const OBS_STATUSES = ["Pendente", "Em Andamento", "Concluído", "Arquivado"];

let observacoesCadastradas = [];

/* --- ABA 1: TAREFAS & CHECKLISTS REALIZADOS --- */
const TAREFAS_TIPOS = [
  "Manutenção Preventiva",
  "Manutenção Corretiva",
  "Instalação & Configuração",
  "Backup & Segurança",
  "Rede & Conectividade",
  "Atendimento ao Usuário"
];

let tarefasRealizadas = [];

/* --- ABA 2: BLOCO DE NOTAS ORGANIZADO --- */
const NOTAS_PASTAS = [
  "Procedimentos & Tutoriais",
  "Configurações de Rede",
  "Senhas & Acessos Internos",
  "Scripts & Comandos Úteis",
  "Contatos & Fornecedores",
  "Dicas & Lembretes",
  "Rascunhos"
];

let blocoNotas = [];

/* --- ABA 3: ANOTAÇÕES SOBRE CADA SECRETARIA --- */
const SECRETARIAS_CATEGORIAS = [
  "Particularidade Local",
  "Infraestrutura & Rede",
  "Impressoras & Suprimentos",
  "Sistemas Utilizados",
  "Contatos Importantes",
  "Histórico de Demandas"
];

let secretariasNotas = [];

const AUTH_SECURITY_SALT = "gt_gov_salt_2026";
function sha256Sync(ascii) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const maxWord = Math.pow(2, 32);
  let result = '';
  const words = [];
  const asciiBitLength = ascii.length * 8;
  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isPrime = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isPrime[candidate]) {
      for (let i = 0; i < 313; i += candidate) isPrime[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1/3) * maxWord) | 0;
    }
  }
  ascii += '\x80';
  while (ascii.length % 64 - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words.length] = ((asciiBitLength / maxWord) | 0);
  words[words.length] = (asciiBitLength | 0);
  for (let j = 0; j < words.length;) {
    const w = words.slice(j, j += 16);
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 = hash[7]
        + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
        + ((e & hash[5]) ^ ((~e) & hash[6]))
        + k[i]
        + (w[i] = (i < 16) ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0
        );
      const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
        + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j >= 0; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += ((b < 16) ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function hashPassword(plainText) {
  if(!plainText) return "";
  try {
    const cryptoObj = (typeof window !== 'undefined' && window.crypto) ? window.crypto : (typeof crypto !== 'undefined' ? crypto : null);
    if(cryptoObj && cryptoObj.subtle && typeof TextEncoder !== 'undefined'){
      const enc = new TextEncoder().encode(plainText + AUTH_SECURITY_SALT);
      const buf = await cryptoObj.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  }catch(e){}
  return sha256Sync(plainText + AUTH_SECURITY_SALT);
}

function sanitizeOperator(op){
  if(!op) return null;
  return {
    id: op.id,
    nome: op.nome,
    usuario: op.usuario || '',
    email: op.email,
    cargo: op.cargo,
    nivel: op.nivel,
    ativo: op.ativo,
    criadoEm: op.criadoEm,
    ultimoAcesso: op.ultimoAcesso
  };
}

const DEFAULT_OPERADORES = [
  {
    id: "op-larissa",
    nome: "Larissa Fernanda",
    usuario: "larissa",
    email: "laaryfernanda.lf@gmail.com",
    cargo: "Administradora",
    nivel: "Administrador",
    ativo: true,
    criadoEm: "09/10/2026"
  },
  {
    id: "op-bruno",
    nome: "Bruno",
    usuario: "bruno",
    email: "bruno@prefeitura.gov.br",
    cargo: "Estagiário de TI",
    nivel: "Estagiário",
    ativo: true,
    criadoEm: "09/10/2026"
  },
  {
    id: "op-horacio",
    nome: "Horacio",
    usuario: "horacio",
    email: "horacio@prefeitura.gov.br",
    cargo: "Estagiário de TI",
    nivel: "Estagiário",
    ativo: true,
    criadoEm: "09/10/2026"
  },
];

let operadoresCadastrados = DEFAULT_OPERADORES.map(o => ({ ...o }));

function findOperatorByIdentity(identifier){
  if(!identifier) return null;
  const raw = String(identifier).trim().toLowerCase();
  const clean = raw.replace(/\s+/g, '');
  if(!clean) return null;

  return operadoresCadastrados.find(o => {
    if(o.ativo === false) return false;
    const oEmail = (o.email || '').toLowerCase().trim();
    const oUser = (o.usuario || '').toLowerCase().trim();
    const oNome = (o.nome || '').toLowerCase().trim();
    const oId = (o.id || '').toLowerCase().trim();

    // 1. Identificação exata por email, usuário, nome ou ID
    if(oEmail === clean || oUser === clean || oNome === clean || oId === clean) return true;

    // 2. Antes do '@' do email institucional
    if(oEmail.split('@')[0] === clean) return true;
    if(clean.split('@')[0] === oUser || (oEmail && clean.split('@')[0] === oEmail.split('@')[0])) return true;

    // 3. Gestor TI - GMS / SMG (incluindo possíveis erros de digitação como Smg)
    if(oId === 'op-gms' || oUser === 'gms'){
      if(clean === 'gms' || clean === 'smg' || clean === 'gestor') return true;
      if(clean.includes('gms.sal') || clean.includes('smg.sal')) return true;
      if(clean.startsWith('gms') || clean.startsWith('smg')) return true;
    }

    // 4. Gabinete do Prefeito
    if(oId === 'op-gabinete' || oUser === 'gabinete'){
      if(clean === 'gabinete' || clean.includes('gabinetedoprefeito') || clean.includes('gabinete')) return true;
    }

    // 5. Administrador Geral
    if(oId === 'op-admin' || oUser === 'admin'){
      if(clean === 'admin' || clean === 'adm' || clean === 'administrador') return true;
    }

    // 6. Larissa Fernanda
    if(oId === 'op-larissa' || oUser === 'larissa'){
      if(clean === 'larissa' || clean.includes('laaryfernanda') || clean.includes('laary')) return true;
    }

    // 7. Bruno (Técnico TI)
    if(oId === 'op-bruno' || oUser === 'bruno'){
      if(clean === 'bruno') return true;
    }

    // 8. Horácio (Técnico TI)
    if(oId === 'op-horacio' || oUser === 'horacio'){
      if(clean === 'horacio' || clean === 'horácio') return true;
    }

    // 9. Visitante
    if(oId === 'op-visitante' || oUser === 'visitante'){
      if(clean === 'visitante' || clean === 'visita' || clean === 'consulta') return true;
    }

    return false;
  }) || null;
}

async function verifyOperatorPassword(operator, inputPassword) {
  if(!operator || !inputPassword) return false;
  const cleanPass = String(inputPassword).trim();
  if(!cleanPass) return false;
  const hashedInput = await hashPassword(cleanPass);

  // 1. Verificação primária pelo hash oficial do usuário
  if(operator.senhaHash && operator.senhaHash === hashedInput) return true;

  return false;
}

function isAdmin(op = currentOperator){
  if(!op) return false;
  const nivel = (op.nivel || '').toLowerCase();
  const cargo = (op.cargo || '').toLowerCase();
  return nivel.includes('admin') || cargo.includes('admin') || cargo.includes('gestor');
}

function isVisitor(op = currentOperator){
  if(!op) return false;
  const nivel = (op.nivel || '').toLowerCase();
  const cargo = (op.cargo || '').toLowerCase();
  return nivel.includes('visitante') || nivel.includes('visualizador') || cargo.includes('visualiza');
}

// ==========================================
// FUNÇÕES GLOBAIS DE AUTENTICAÇÃO E LOGIN
// ==========================================
function updateActiveOperatorUI(){
  document.body.classList.toggle('perfil-estagiario', isEstagiario());
  const avatarEl = document.getElementById('topbarUserAvatar');
  const nameEl = document.getElementById('topbarUserName');
  const roleEl = document.getElementById('topbarUserRole');
  const modalActiveName = document.getElementById('authModalActiveName');
  const modalActiveNivel = document.getElementById('authModalActiveNivel');
  const modalSessionCard = document.getElementById('authModalActiveSessionCard');
  const tabRegBtn = document.getElementById('authTabRegisterBtn');
  const paneReg = document.getElementById('authPaneRegister');

  if(currentOperator){
    if(nameEl) nameEl.textContent = currentOperator.nome;
    if(roleEl) roleEl.textContent = (currentOperator.cargo || currentOperator.nivel);
    if(avatarEl){
      const initials = currentOperator.nome.split(' ').map(n=>n[0]).filter(Boolean).slice(0,2).join('').toUpperCase() || 'TI';
      avatarEl.textContent = initials;
    }
    if(modalActiveName) modalActiveName.textContent = currentOperator.nome;
    if(modalActiveNivel) modalActiveNivel.textContent = currentOperator.nivel;
    if(modalSessionCard) modalSessionCard.style.display = 'flex';

    const visitor = isVisitor(currentOperator);
    document.body.classList.toggle('is-visitor', visitor);
    const appContainer = document.getElementById('mainAppContainer');
    if(appContainer) appContainer.classList.toggle('is-visitor', visitor);

    const adminUser = isAdmin(currentOperator);
    if(tabRegBtn) tabRegBtn.style.display = adminUser ? 'inline-block' : 'none';
    if(!adminUser && paneReg && paneReg.style.display === 'block'){
      if(typeof switchAuthTab === 'function') switchAuthTab('list');
    }
  } else {
    if(nameEl) nameEl.textContent = 'Não Identificado';
    if(roleEl) roleEl.textContent = 'Acesso Bloqueado';
    if(avatarEl) avatarEl.textContent = '🔒';
    if(modalSessionCard) modalSessionCard.style.display = 'none';
    document.body.classList.remove('is-visitor');
    if(tabRegBtn) tabRegBtn.style.display = 'none';
  }
}

function applyLoginSuccess(op, remember = true){
  currentOperator = sanitizeOperator(op);

  try {
    const sanitized = sanitizeOperator(currentOperator);
    sessionStorage.setItem('gt_active_operator', JSON.stringify(sanitized));
    if(remember){
      localStorage.setItem('gt_active_operator', JSON.stringify(sanitized));
      localStorage.setItem('gt_remember_login', 'true');
    } else {
      localStorage.removeItem('gt_active_operator');
      localStorage.removeItem('gt_remember_login');
    }
  } catch(e){}

  const loginScreen = document.getElementById('loginScreen');
  const appContainer = document.getElementById('mainAppContainer');
  if(loginScreen) loginScreen.classList.remove('active');
  if(appContainer) appContainer.classList.remove('hidden-for-auth');

  if(window.CloudSync && typeof window.CloudSync.setAuthenticated === 'function'){
    window.CloudSync.setAuthenticated(true, currentOperator);
  }

  updateActiveOperatorUI();
  if(typeof updateCloudSyncUI === 'function' && window.CloudSync){
    try { updateCloudSyncUI(window.CloudSync.status); } catch(e){}
  }

  const passInput = document.getElementById('loginGatePassword');
  if(passInput) passInput.value = "";
  const errAlert = document.getElementById('loginScreenErrorAlert');
  if(errAlert) errAlert.style.display = 'none';

  // Renderiza módulos de forma segura
  try { if(typeof renderInventario === 'function') renderInventario(); } catch(e){ console.warn(e); }
  try { if(typeof renderPecas === 'function') renderPecas(); } catch(e){ console.warn(e); }
  try { if(typeof renderUsuarios === 'function') renderUsuarios(); } catch(e){ console.warn(e); }
  try { if(typeof renderBackups === 'function') renderBackups(); } catch(e){ console.warn(e); }
  try { if(typeof renderObservacoes === 'function') renderObservacoes(); } catch(e){ console.warn(e); }
  try { if(typeof renderDashAlerts === 'function') renderDashAlerts(); } catch(e){ console.warn(e); }
  try { if(typeof renderDashInventoryChart === 'function') renderDashInventoryChart(); } catch(e){ console.warn(e); }
  try { if(typeof renderRelatorio === 'function') renderRelatorio(); } catch(e){ console.warn(e); }
  try { if(typeof updateCloudStatsBadges === 'function') updateCloudStatsBadges(); } catch(e){ console.warn(e); }
  try { if(typeof renderCloudView === 'function') renderCloudView(); } catch(e){ console.warn(e); }
  try { if(typeof closeAuthModal === 'function') closeAuthModal(); } catch(e){}
}

function performLogout(silent = false){
  if(window.FB) window.FB.sair();
  currentOperator = null;
  try {
    sessionStorage.removeItem('gt_active_operator');
    localStorage.removeItem('gt_active_operator');
    localStorage.removeItem('gt_remember_login');
  } catch(e){}

  if(window.CloudSync && typeof window.CloudSync.setAuthenticated === 'function'){
    window.CloudSync.setAuthenticated(false);
  }

  const loginScreen = document.getElementById('loginScreen');
  const appContainer = document.getElementById('mainAppContainer');
  if(loginScreen) loginScreen.classList.add('active');
  if(appContainer) appContainer.classList.add('hidden-for-auth');

  const passInput = document.getElementById('loginGatePassword');
  if(passInput) passInput.value = "";
  const emailInput = document.getElementById('loginGateEmail');
  if(emailInput && !silent) emailInput.focus();

  const errAlert = document.getElementById('loginScreenErrorAlert');
  if(errAlert) errAlert.style.display = 'none';

  updateActiveOperatorUI();
  if(typeof updateCloudSyncUI === 'function' && window.CloudSync){
    try { updateCloudSyncUI(window.CloudSync.status); } catch(e){}
  }
  if(typeof closeAuthModal === 'function') closeAuthModal();

  if(!silent && typeof showToast === 'function'){
    showToast("Sessão encerrada com sucesso.");
  }
}

window.handleLoginGateSubmit = async function(e){
  if(e && e.preventDefault) e.preventDefault();
  if(e && e.stopPropagation) e.stopPropagation();

  const userInput = document.getElementById('loginGateEmail');
  const passInput = document.getElementById('loginGatePassword');
  const rememberInput = document.getElementById('loginGateRemember');
  const submitBtn = document.getElementById('loginGateSubmitBtn');
  const submitBtnText = document.getElementById('loginGateSubmitBtnText');
  const errorAlert = document.getElementById('loginScreenErrorAlert');
  const errorMsg = document.getElementById('loginScreenErrorMessage');

  const loginUser = (userInput?.value || "").trim();
  const pass = (passInput?.value || "").trim();
  const remember = rememberInput?.checked ?? true;

  const showLoginError = (msg) => {
    if(errorMsg) errorMsg.textContent = msg;
    if(errorAlert){
      errorAlert.style.display = 'flex';
      errorAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if(typeof showToast === 'function'){
      showToast("⚠️ " + msg);
    }
    if(passInput){
      passInput.style.borderColor = '#ef4444';
      passInput.style.backgroundColor = '#fff5f5';
      setTimeout(() => {
        passInput.style.borderColor = '';
        passInput.style.backgroundColor = '';
      }, 3000);
      passInput.focus();
      passInput.select();
    }
  };

  if(!loginUser || !pass){
    showLoginError("Por favor, preencha o e-mail/usuário e a senha.");
    return false;
  }

  if(submitBtn) submitBtn.disabled = true;
  if(submitBtnText) submitBtnText.textContent = "Verificando...";

  try {
    ensureDefaultOperators();
    const found = findOperatorByIdentity(loginUser);
    if(!found){
      showLoginError("Usuário ou e-mail não encontrado no sistema. Verifique suas credenciais.");
      return false;
    }

    // Usa o e-mail digitado (se for e-mail); senão, o e-mail cadastrado no sistema
    const emailLogin = loginUser.includes('@') ? loginUser : (found.email || loginUser);
    const resultado = await window.FB.entrar(emailLogin, pass);
    if(!resultado.ok){
      showLoginError(resultado.motivo === 'senha'
        ? "Senha incorreta. Verifique suas credenciais de acesso."
        : "Não foi possível conectar ao servidor de login. Verifique a internet e tente de novo.");
      return false;
    }
    const isMatch = true;
    if(isMatch){
      if(errorAlert) errorAlert.style.display = 'none';
      applyLoginSuccess(found, remember);
      try { await window.FB.iniciarSessao(); } catch(e){ console.error(e); showLoginError("Login feito, mas não foi possível carregar os dados da nuvem."); }
      if(typeof showToast === 'function'){
        showToast(`✅ Acesso autorizado! Bem-vindo(a), ${found.nome}.`);
      }
      return true;
    } else {
      showLoginError("Senha incorreta. Verifique suas credenciais de acesso.");
      return false;
    }
  } catch(err){
    console.error("Erro na validação do login:", err);
    showLoginError("Erro interno ao validar o acesso. Tente novamente.");
    return false;
  } finally {
    if(submitBtn) submitBtn.disabled = false;
    if(submitBtnText) submitBtnText.textContent = "Entrar";
  }
};

try {
  document.getElementById('loginGateForm')?.addEventListener('submit', window.handleLoginGateSubmit);
  document.getElementById('loginGateSubmitBtn')?.addEventListener('click', window.handleLoginGateSubmit);
} catch(e){}


function getDeletedOperatorIds(){
  try {
    const raw = localStorage.getItem('gt_deleted_operadores');
    if(raw) return JSON.parse(raw);
  } catch(e){}
  return [];
}

function addDeletedOperatorId(id){
  if(!id) return;
  try {
    const deleted = getDeletedOperatorIds();
    const str = String(id).toLowerCase().trim();
    if(!deleted.includes(str)){
      deleted.push(str);
      localStorage.setItem('gt_deleted_operadores', JSON.stringify(deleted));
    }
  } catch(e){}
}

// Remove contas genéricas e repetidas que já estejam salvas no navegador ou na nuvem
function limparOperadores(){
  const removidos = ['op-gms','gms.sal.2026@gmail.com','op-gabinete','gabinetedoprefeito2@gmail.com','op-admin','op-visitante','admin@prefeitura.gov.br','admin@ti.gov.br','visitante@gmail.com'];
  const vistos = new Set();
  operadoresCadastrados = operadoresCadastrados.filter(o => {
    if(removidos.includes((o.id||'').toLowerCase()) || removidos.includes((o.email||'').toLowerCase())) return false;
    // Contas antigas (GMS, Gabinete, genéricas) que possam ter vindo salvas no navegador ou na nuvem, mesmo com outro e-mail
    const nomeNorm = String(o.nome||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
    if(['gms','gabinete do prefeito','administrador geral','visitante'].includes(nomeNorm)) return false;
    // Só a administradora fica como administradora: outros registros de nível Administrador antigos são removidos
    if((o.id||'') !== 'op-larissa' && /^larissa/.test(nomeNorm) === false && o.nivel === 'Administrador' && String(o.id||'').startsWith('op-')) return false;
    const chave = String(o.usuario || o.email || o.id).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if(vistos.has(chave)) return false;
    vistos.add(chave);
    if((chave==='bruno' || chave==='horacio') && /^t[eé]cnico/i.test(o.nivel||'')){ o.nivel='Estagiário'; o.cargo='Estagiário de TI'; }
    return true;
  });
}

function isEstagiario(op = currentOperator){
  return !!op && /estagi/i.test(op.nivel || '');
}

function ensureDefaultOperators(){
  aplicarPadroes();
  limparOperadores();
}

function aplicarPadroes(){
  const deletedIds = getDeletedOperatorIds();
  if(!Array.isArray(operadoresCadastrados) || operadoresCadastrados.length === 0){
    operadoresCadastrados = DEFAULT_OPERADORES
      .filter(o => !deletedIds.includes((o.id||'').toLowerCase()) && !deletedIds.includes((o.email||'').toLowerCase()) && !deletedIds.includes((o.usuario||'').toLowerCase()) && !deletedIds.includes((o.nome||'').toLowerCase()))
      .map(o => ({ ...o }));
    return;
  }
  DEFAULT_OPERADORES.forEach(def => {
    const defId = (def.id || '').toLowerCase();
    const defEmail = (def.email || '').toLowerCase();
    const defUser = (def.usuario || '').toLowerCase();
    const defNome = (def.nome || '').toLowerCase();
    if(deletedIds.includes(defId) || deletedIds.includes(defEmail) || deletedIds.includes(defUser) || deletedIds.includes(defNome)){
      return;
    }
    const existingIdx = operadoresCadastrados.findIndex(o => 
      ((o.id || '').toLowerCase() === defId) ||
      (o.email && defEmail && o.email.toLowerCase() === defEmail) ||
      (o.usuario && defUser && o.usuario.toLowerCase() === defUser) ||
      (o.nome && defNome && o.nome.toLowerCase() === defNome)
    );
    if(existingIdx >= 0){
      const curr = operadoresCadastrados[existingIdx];
      operadoresCadastrados[existingIdx] = {
        ...def,
        ...curr,
        senhaHash: curr.senhaHash || def.senhaHash,
        ativo: curr.ativo !== undefined ? curr.ativo : true
      };
    } else {
      operadoresCadastrados.push({ ...def });
    }
  });
}

function getActiveOperator(){
  try {
    const saved = sessionStorage.getItem('gt_active_operator') || localStorage.getItem('gt_active_operator');
    if(saved){
      const parsed = JSON.parse(saved);
      if(parsed && (parsed.email || parsed.usuario || parsed.id)){
        const found = findOperatorByIdentity(parsed.email || parsed.usuario || parsed.id);
        if(found && found.ativo !== false) return sanitizeOperator(found);
      }
    }
  }catch(e){}
  return null;
}

let currentOperator = getActiveOperator();

function getFullAppPayload(){
  return {
    inventario,
    usuarios,
    backups,
    pecas: pecasAvulsas,
    observacoes: observacoesCadastradas,
    tarefas: tarefasRealizadas,
    blocoNotas,
    secretariasNotas,
    operadores: operadoresCadastrados.map(o => {
      const copy = { ...o };
      delete copy.senha; // Nunca expor senha em texto puro
      return copy;
    })
  };
}

function triggerCloudAutoSync(){
  if(!currentOperator) return; // Bloqueio estrito: nuvem só sincroniza se usuário estiver logado
  if(window.CloudSync && typeof window.CloudSync.requestAutoSync === 'function'){
    window.CloudSync.requestAutoSync(getFullAppPayload);
  }
}

function saveAppState(){
  try {
    localStorage.setItem('gt_inventario', JSON.stringify(inventario));
    localStorage.setItem('gt_usuarios', JSON.stringify(usuarios));
    localStorage.setItem('gt_backups', JSON.stringify(backups));
    localStorage.setItem('gt_pecas', JSON.stringify(pecasAvulsas));
    localStorage.setItem('gt_observacoes', JSON.stringify(observacoesCadastradas));
    localStorage.setItem('gt_tarefas', JSON.stringify(tarefasRealizadas));
    localStorage.setItem('gt_bloco_notas', JSON.stringify(blocoNotas));
    localStorage.setItem('gt_secretarias_notas', JSON.stringify(secretariasNotas));
    
    // Armazena operadors apenas com hash seguro (sem senhas em texto puro visíveis no F12 Application)
    const safeOps = operadoresCadastrados.map(o => {
      const copy = { ...o };
      delete copy.senha;
      return copy;
    });
    localStorage.setItem('gt_operadores', JSON.stringify(safeOps));
    
    // Armazena sessão atual sem nenhum campo de senha ou hash
    if(currentOperator){
      const sanitized = sanitizeOperator(currentOperator);
      sessionStorage.setItem('gt_active_operator', JSON.stringify(sanitized));
      if(localStorage.getItem('gt_remember_login') === 'true'){
        localStorage.setItem('gt_active_operator', JSON.stringify(sanitized));
      }
    } else {
      sessionStorage.removeItem('gt_active_operator');
      localStorage.removeItem('gt_active_operator');
    }
  } catch(e){}

  if(currentOperator && window.FB){
    window.FB.sincronizar().catch(e => console.warn('Sincronização falhou:', e));
  }
  if(currentOperator){
    triggerCloudAutoSync();
  }
  if(typeof updateCloudStatsBadges === 'function') updateCloudStatsBadges();
}

function normalizePecaCategoria(cat){
  if(!cat) return "Outros";
  const c = String(cat).toLowerCase().trim();
  if(c === "ram" || c.includes("ram") || c.includes("memória") || c.includes("ddr")) return "RAM";
  if(c.includes("armazenamento") || c.includes("ssd") || c.includes("hd") || c.includes("disco")) return "Armazenamento (HDD/SSD)";
  if(c === "fontes" || c.includes("fonte") || c.includes("power supply") || c.includes("atx") || c.includes("carregador")) return "Fontes";
  if(c.includes("cabo") || c.includes("adaptador") || c.includes("patch") || c.includes("rede") || c.includes("hdmi") || c.includes("vga")) return "Cabos";
  return "Outros";
}

function loadAppState(){
  try {
    // Limpeza forçada de dados fictícios residuais do localStorage antigo
    const CLEAN_KEY = 'gt_clean_no_mock_v3';
    if(localStorage.getItem('gt_clean_mock_version') !== CLEAN_KEY){
      const rawInv = localStorage.getItem('gt_inventario') || '';
      const rawOps = localStorage.getItem('gt_operadores') || '';
      if(rawInv.includes('PAT-2211') || rawInv.includes('PAT-2201') || rawOps.includes('Carlos Mendes') || rawInv.includes('Desktop HP')){
        localStorage.removeItem('gt_inventario');
        localStorage.removeItem('gt_usuarios');
        localStorage.removeItem('gt_backups');
        localStorage.removeItem('gt_pecas');
        localStorage.removeItem('gt_observacoes');
        localStorage.removeItem('gt_tarefas');
        localStorage.removeItem('gt_bloco_notas');
        localStorage.removeItem('gt_secretarias_notas');
        localStorage.removeItem('gt_operadores');
        localStorage.removeItem('gt_active_operator');
      }
      localStorage.setItem('gt_clean_mock_version', CLEAN_KEY);
    }

    const inv = localStorage.getItem('gt_inventario');
    if(inv) inventario = JSON.parse(inv);
    if(Array.isArray(inventario)){
      inventario.forEach(i=>{
        if(i.setor) i.setor = normalizeSetor(i.setor);
        if(i.ram && !i.ram.toLowerCase().includes("ddr") && i.ram !== "Não aplicável" && i.ram !== "—"){
          if(i.ram === "4GB") i.ram = "4GB DDR3";
          else if(i.ram === "8GB"){
            i.ram = (i.equipamento && (i.equipamento.includes("Positivo") || (i.processador && i.processador.includes("Core i3")))) ? "8GB DDR3" : "8GB DDR4";
          }
          else if(i.ram === "16GB") i.ram = "16GB DDR4";
          else if(i.ram === "32GB") i.ram = "32GB DDR4";
          else i.ram = i.ram + " DDR4";
        }
        if(!i.tipoArmazenamento){
          const a = (i.armazenamento || "").toUpperCase();
          if(a.includes("NVME")) i.tipoArmazenamento = "SSD NVMe M.2";
          else if(a.includes("SSD")) i.tipoArmazenamento = (i.equipamento && (i.equipamento.includes("Latitude") || i.equipamento.includes("ThinkPad") || i.equipamento.includes("OptiPlex 3090") || i.equipamento.includes("OptiPlex 7090") || i.equipamento.includes("Aspire"))) ? "SSD NVMe M.2" : "SSD SATA";
          else if(a.includes("HD") || a.includes("HDD")) i.tipoArmazenamento = a.includes("2X") ? "2x HD SATA (RAID)" : "HD SATA";
          else if(i.equipamento && (i.equipamento.includes("Impressora") || i.equipamento.includes("Nobreak") || i.equipamento.includes("Switch") || i.equipamento.includes("Scanner"))) i.tipoArmazenamento = "Não aplicável";
          else i.tipoArmazenamento = i.armazenamento || "—";
        }
        if(i.especificacoes && i.ram && !i.especificacoes.includes("DDR") && i.ram.includes("DDR")){
          i.especificacoes = [i.processador, i.ram, i.armazenamento].filter(p=>p && p !== "Não aplicável" && p !== "—").join(" / ") || i.especificacoes;
        }
      });
    }
    const usr = localStorage.getItem('gt_usuarios');
    if(usr) usuarios = JSON.parse(usr);
    if(Array.isArray(usuarios)){
      usuarios.forEach(u=>{
        if(u.setor) u.setor = normalizeSetor(u.setor);
      });
    }
    const bkp = localStorage.getItem('gt_backups');
    if(bkp) backups = JSON.parse(bkp);
    if(Array.isArray(backups)){
      backups.forEach(b=>{
        if(b.setor) b.setor = normalizeSetor(b.setor);
      });
    }
    const pec = localStorage.getItem('gt_pecas');
    if(pec) pecasAvulsas = JSON.parse(pec);
    if(Array.isArray(pecasAvulsas)){
      pecasAvulsas.forEach(p=>{
        if((p.categoria === "Outros" || !p.categoria) && (p.nome?.toLowerCase().includes("fonte") || p.marcaModelo?.toLowerCase().includes("fonte") || p.nome?.toLowerCase().includes("carregador"))){
          p.categoria = "Fontes";
        } else {
          p.categoria = normalizePecaCategoria(p.categoria);
        }
      });
    }
    const obs = localStorage.getItem('gt_observacoes');
    if(obs) observacoesCadastradas = JSON.parse(obs);
    if(Array.isArray(observacoesCadastradas)){
      observacoesCadastradas.forEach(o=>{
        if(o.setor && o.setor !== "Geral / Setor de TI") o.setor = normalizeSetor(o.setor);
      });
    }
    const tar = localStorage.getItem('gt_tarefas');
    if(tar) tarefasRealizadas = JSON.parse(tar);
    if(Array.isArray(tarefasRealizadas)){
      tarefasRealizadas.forEach(t=>{
        if(t.setor) t.setor = normalizeSetor(t.setor);
      });
    }
    const not = localStorage.getItem('gt_bloco_notas');
    if(not) blocoNotas = JSON.parse(not);
    const sec = localStorage.getItem('gt_secretarias_notas');
    if(sec) secretariasNotas = JSON.parse(sec);
    if(Array.isArray(secretariasNotas)){
      secretariasNotas.forEach(n=>{
        if(n.secretaria) n.secretaria = normalizeSetor(n.secretaria);
      });
    }
    const op = localStorage.getItem('gt_operadores');
    if(op){
      try {
        const list = JSON.parse(op);
        if(Array.isArray(list) && list.length > 0){
          operadoresCadastrados = list.map(item => {
            if(item.senha){
              delete item.senha;
            }
            return item;
          });
        }
      }catch(e){}
    }
    ensureDefaultOperators();
    localStorage.setItem('gt_operadores', JSON.stringify(operadoresCadastrados));
    currentOperator = getActiveOperator();
  } catch(e){}
}
// loadAppState() é chamado em 03b-carregar.js

