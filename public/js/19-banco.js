/* Aba Banco de Dados (somente administradora): importar planilha, backup e zerar. */
(function(){
  const ligar = (id, fn) => { const el = document.getElementById(id); if(el) el.addEventListener('click', fn); };
  ligar('bancoImportar', () => { if(typeof abrirImportacao === 'function') abrirImportacao(); });
  ligar('bancoBackup', () => exportarCopia());
  ligar('bancoZerar', () => mostrarZerar());
})();

function mostrarZerar(){
  const area = document.getElementById('bancoZerarArea');
  area.style.display = 'block';
  area.innerHTML = '';
  const texto = document.createElement('p');
  texto.style.cssText = 'margin:0 0 10px;font-size:13.5px;color:#9b1c1c;font-weight:600;';
  texto.textContent = 'Isto apaga TODOS os equipamentos, peças, observações, backups, notas e usuários. Faça um backup antes. Esta ação não pode ser desfeita.';
  const linha = document.createElement('div');
  linha.style.cssText = 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;';
  const campo = document.createElement('input');
  campo.type = 'text'; campo.placeholder = 'Digite ZERAR para confirmar';
  campo.style.cssText = 'padding:8px 10px;border:1px solid #d6d0dc;border-radius:8px;min-width:240px;';
  const confirmar = document.createElement('button');
  confirmar.type = 'button'; confirmar.className = 'btn btn-danger'; confirmar.textContent = 'Confirmar zerar'; confirmar.disabled = true;
  const cancelar = document.createElement('button');
  cancelar.type = 'button'; cancelar.className = 'btn btn-secondary'; cancelar.textContent = 'Cancelar';
  campo.addEventListener('input', () => { confirmar.disabled = campo.value.trim() !== 'ZERAR'; });
  cancelar.onclick = () => { area.style.display = 'none'; area.innerHTML = ''; };
  confirmar.onclick = () => zerarBanco();
  linha.append(campo, confirmar, cancelar);
  area.append(texto, linha);
  campo.focus();
}

async function zerarBanco(){
  inventario = [];
  pecasAvulsas = [];
  backups = [];
  observacoesCadastradas = [];
  tarefasRealizadas = [];
  blocoNotas = [];
  secretariasNotas = [];
  usuarios = [];
  saveAppState();
  if(window.FB && FB.usuarioLogado()){
    const ok = await FB.sincronizar(FB.estadoAtual());
    if(!ok) showToast('Zerado neste computador, mas não foi possível apagar no banco. Tente Sincronizar de novo.');
  }
  document.getElementById('bancoZerarArea').style.display = 'none';
  if(typeof FORMS !== 'undefined' && FORMS.inventario) FORMS.inventario.render();
  showToast('Banco de dados zerado.');
}

/* ---------- Setores cadastrados manualmente (salvos no banco) ---------- */
(function(){
  const painel = document.querySelector('#view-banco .panel');
  if(!painel) return;
  const bloco = document.createElement('div');
  bloco.id = 'bancoSetores';
  bloco.style.cssText = 'margin-top:26px;padding-top:18px;border-top:1px solid #eee;';
  bloco.innerHTML = `
    <h3 style="margin:0 0 6px;font-size:16px;">Setores</h3>
    <p class="panel-sub" style="margin:0 0 12px;">Cadastre os setores e órgãos uma vez. Depois, eles aparecem para selecionar nos cadastros e na importação.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <input type="text" id="setorNovoNome" placeholder="Nome do setor (ex.: Secretaria de Saúde)" style="flex:1;min-width:240px;padding:8px 10px;border:1px solid #d6d0dc;border-radius:8px;">
      <input type="text" id="setorNovoSigla" placeholder="Sigla (opcional)" style="width:140px;padding:8px 10px;border:1px solid #d6d0dc;border-radius:8px;">
      <button type="button" class="btn btn-primary" id="setorAdicionar">Adicionar</button>
    </div>
    <div id="setorLista" style="margin-top:14px;max-height:320px;overflow:auto;"></div>`;
  painel.appendChild(bloco);
  document.getElementById('setorAdicionar').addEventListener('click', adicionarSetor);
  document.getElementById('setorNovoNome').addEventListener('keydown', e => { if(e.key === 'Enter') adicionarSetor(); });
  desenharSetores();
})();

function siglaDeNome(nome){
  return String(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
}

function desenharSetores(){
  const alvo = document.getElementById('setorLista');
  if(!alvo) return;
  alvo.innerHTML = '';
  if(!SETORES_DETALHE.length){
    const vazio = document.createElement('p');
    vazio.style.cssText = 'font-size:13px;color:#6b6070;margin:0;';
    vazio.textContent = 'Nenhum setor cadastrado ainda.';
    alvo.appendChild(vazio);
    return;
  }
  const t = document.createElement('table');
  t.style.cssText = 'width:100%;border-collapse:collapse;font-size:13px;';
  SETORES_DETALHE.forEach(s => {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td'); td1.textContent = s.nome; td1.style.cssText = 'padding:6px;border-bottom:1px solid #eee;';
    const td2 = document.createElement('td'); td2.textContent = s.sigla; td2.style.cssText = 'padding:6px;border-bottom:1px solid #eee;color:#6b6070;width:140px;';
    const td3 = document.createElement('td'); td3.style.cssText = 'padding:6px;border-bottom:1px solid #eee;text-align:right;width:90px;';
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn btn-secondary btn-sm'; del.textContent = 'Remover';
    del.addEventListener('click', () => removerSetor(s.sigla));
    td3.appendChild(del);
    tr.append(td1, td2, td3);
    t.appendChild(tr);
  });
  alvo.appendChild(t);
}

async function gravarSetores(lista){
  if(!window.FB || !FB.usuarioLogado()) { showToast('Entre no sistema para salvar os setores.'); return false; }
  try {
    await FB.salvarSetores(lista);
    definirSetores(lista);
    desenharSetores();
    return true;
  } catch(e){
    console.error(e);
    showToast('Não foi possível salvar os setores. Verifique a conexão e a conta de administradora.');
    return false;
  }
}

async function adicionarSetor(){
  if(!isAdmin(currentOperator)) return showToast('Apenas a administradora pode cadastrar setores.');
  const nomeEl = document.getElementById('setorNovoNome');
  const siglaEl = document.getElementById('setorNovoSigla');
  const nome = (nomeEl.value || '').trim();
  if(!nome) return showToast('Digite o nome do setor.');
  let sigla = (siglaEl.value || '').trim().toUpperCase() || siglaDeNome(nome);
  if(SETORES_DETALHE.some(s => s.nome.toLowerCase() === nome.toLowerCase() || s.sigla === sigla)){
    return showToast('Já existe um setor com esse nome ou sigla.');
  }
  const lista = [...SETORES_DETALHE, { sigla, nome, superior: '' }];
  if(await gravarSetores(lista)){
    nomeEl.value = ''; siglaEl.value = '';
    showToast('Setor cadastrado.');
  }
}

async function removerSetor(sigla){
  if(!isAdmin(currentOperator)) return showToast('Apenas a administradora pode remover setores.');
  const lista = SETORES_DETALHE.filter(s => s.sigla !== sigla);
  if(await gravarSetores(lista)) showToast('Setor removido.');
}
