/* Importação do formulário de inventário.
   A pessoa confere e edita cada linha antes de confirmar. Os campos são os da própria planilha. */

function lerCSV(t){
  const linhas = []; let l = [], c = '', aspas = false;
  t = t.replace(/^\uFEFF/, '');
  for(let i = 0; i < t.length; i++){
    const ch = t[i];
    if(aspas){ if(ch === '"'){ if(t[i+1] === '"'){ c += '"'; i++; } else aspas = false; } else c += ch; }
    else if(ch === '"') aspas = true;
    else if(ch === ','){ l.push(c); c = ''; }
    else if(ch === '\n'){ l.push(c); linhas.push(l); l = []; c = ''; }
    else if(ch !== '\r') c += ch;
  }
  if(c || l.length){ l.push(c); linhas.push(l); }
  return linhas;
}

const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Regras de classificação: palavra encontrada no texto -> sigla do setor (o nome vem do banco)
const REGRAS_SETOR = [
  [/procon/, "GP-PROCON"], [/procuradoria/, "GP-PG"],
  [/saude|ubs|\btfd\b|farmacia|epidemi|regulacao/, "SSAU"],
  [/educa|seduc|ensino|merenda|comcreche|alfabetiza/, "SEDUC"],
  [/rural|recursos hidricos|incra/, "SDR"],
  [/social|bolsa familia|crianca feliz|convivencia/, "SDS"],
  [/cultura|esporte/, "SCE"], [/obras/, "SDUO"], [/servicos publicos/, "SSP"],
  [/planejamento|meio ambiente/, "SPMA"], [/ciencia/, "SDECT"],
  [/controladoria/, "GP-UCI"], [/juventude/, "GP-CJUV"], [/mulher/, "GP-CMUL"],
  [/comunicacao/, "GP-CCM"], [/gabinete (do )?prefeito/, "GP"],
  [/tribut|contabil|financas|tesouraria/, "SFIN"], [/^administracao$/, "SADM"]
];
function setorSugerido(local, origem){
  // A secretaria de origem da planilha tem prioridade; a localização só entra se ela estiver vazia ou não for reconhecida
  for(const texto of [origem, local]){
    if(!texto) continue;
    const r = REGRAS_SETOR.find(([re]) => re.test(semAcento(texto)));
    const nome = r && (SETORES_DETALHE.find(d => d.sigla === r[1]) || {}).nome;
    if(nome) return nome;
  }
  return 'A revisar';
}

// Acha a coluna pelo nome do cabeçalho da planilha
function colunaDe(cabecalho, regex){
  return cabecalho.findIndex(h => regex.test(semAcento(h)));
}

function statusSugerido(relato, so, local, estado){
  const txt = semAcento(relato + ' ' + so + ' ' + local);
  if(/nao (esta )?(em uso|sendo utilizado)|nao utilizado|desligado$/.test(txt)) return 'Inativo';
  if(/defeito|inoperante|nao liga/.test(semAcento(estado + ' ' + relato))) return 'Manutenção';
  return 'Em uso';
}

const STATUS_OPCOES = ['Em uso', 'Ativo', 'Manutenção', 'Inativo'];

// Estado da conferência: linhas editáveis
let importacao = null;

function prepararImportacao(linhas){
  const cab = linhas[0].map(h => h.trim());
  const col = {
    tomb: colunaDe(cab, /numero do tombamento|tombamento$/),
    tipo: colunaDe(cab, /tipo de equipamento/),
    cap: colunaDe(cab, /capacidade/),
    tipoArm: colunaDe(cab, /tipo de armazenamento/),
    ram: colunaDe(cab, /^memoria ram$/),
    ddr: colunaDe(cab, /tipo de memoria/),
    cpu: colunaDe(cab, /processador/),
    so: colunaDe(cab, /sistema operacional/),
    estado: colunaDe(cab, /estado de conservacao/),
    relato: colunaDe(cab, /informacoes relatadas/),
    local: colunaDe(cab, /setor|localizacao/),
    origem: colunaDe(cab, /secretaria origem/)
  };
  const existentes = new Set(inventario.map(i => String(i.patrimonio).trim()));
  const linhasImp = linhas.slice(1).filter(x => x.some(v => String(v).trim())).map((x, k) => {
    const celulas = cab.map((_, j) => String(x[j] || '').trim());
    const local = col.local >= 0 ? celulas[col.local] : '';
    const origem = col.origem >= 0 ? celulas[col.origem] : '';
    const so = col.so >= 0 ? celulas[col.so] : '';
    const estado = col.estado >= 0 ? celulas[col.estado] : '';
    const relato = col.relato >= 0 ? celulas[col.relato] : '';
    return {
      linha: k + 2, celulas, col,
      setor: setorSugerido(local, origem),
      status: statusSugerido(relato, so, local, estado),
      excluir: false
    };
  });
  importacao = { cab, col, linhas: linhasImp, existentes };
}

// Tombamento: não pode repetir entre as linhas que serão importadas nem existir no inventário
function verificarLinhas(){
  const vistos = new Map();
  const erros = new Map();
  importacao.linhas.forEach(r => {
    r.erro = '';
    if(r.excluir) return;
    const tomb = importacao.col.tomb >= 0 ? r.celulas[importacao.col.tomb] : '';
    if(!tomb){ r.aviso = 'Sem tombamento (código gerado)'; return; }
    r.aviso = '';
    if(importacao.existentes.has(tomb)) r.erro = 'Tombamento já existe no inventário';
    else if(vistos.has(tomb)) { r.erro = `Repetido (igual à linha ${vistos.get(tomb)})`; erros.set(tomb, true); }
    else vistos.set(tomb, r.linha);
  });
  importacao.linhas.forEach(r => { if(!r.excluir && r.erro === '' && r.celulas[importacao.col.tomb] && erros.has(r.celulas[importacao.col.tomb])) r.erro = 'Repetido com outra linha'; });
  return importacao.linhas.filter(r => !r.excluir && r.erro).length;
}

function linhaParaItem(r){
  const c = r.celulas, col = r.col;
  const pat = (col.tomb >= 0 && c[col.tomb]) || ('SEM-TOMB-' + String(r.linha).padStart(4, '0'));
  const carimbo = c[0] || '';
  const v = (i) => (i >= 0 ? c[i] : '');
  const armazenamento = /^\d+$/.test(v(col.cap)) ? v(col.cap) + 'GB' : v(col.cap);
  const memoria = [/^\d+$/.test(v(col.ram)) ? v(col.ram) + 'GB' : v(col.ram), /^DDR\d/i.test(v(col.ddr)) ? v(col.ddr).toUpperCase() : ''].filter(Boolean).join(' ');
  const campos = {};
  importacao.cab.forEach((h, j) => { campos[h] = c[j]; });
  return {
    id: `form-${carimbo}-${pat}`.replace(/[\/\s]/g, '_'),
    patrimonio: pat,
    equipamento: v(col.tipo) || 'Não informado',
    setor: r.setor,
    usuario: '',
    processador: v(col.cpu),
    ram: memoria,
    tipoArmazenamento: v(col.tipoArm),
    armazenamento,
    complemento: '—',
    so: v(col.so),
    especificacoes: [v(col.cpu), memoria, [v(col.tipoArm), armazenamento].filter(Boolean).join(' ')].filter(Boolean).join(' / '),
    status: r.status,
    dataCadastro: carimbo.split(' ')[0],
    observacoes: [v(col.relato) && `Relato: ${v(col.relato)}`, v(col.estado) && `Estado: ${v(col.estado)}`, v(col.local) && `Localização: ${v(col.local)}`, v(col.origem) && `Origem: ${v(col.origem)}`].filter(Boolean).join(' | '),
    campos
  };
}

function criarElemento(tag, estilo, texto){
  const el = document.createElement(tag);
  if(estilo) el.style.cssText = estilo;
  if(texto !== undefined) el.textContent = texto;
  return el;
}

function abrirConferencia(){
  document.getElementById('importConferencia')?.remove();
  const fundo = criarElemento('div', 'position:fixed;inset:0;background:rgba(20,10,25,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;');
  fundo.id = 'importConferencia';
  const caixa = criarElemento('div', 'background:#fff;border-radius:12px;max-width:1100px;width:100%;max-height:92vh;display:flex;flex-direction:column;padding:20px;color:#2a1a2b;');
  const topo = criarElemento('div', 'display:flex;justify-content:space-between;align-items:flex-start;gap:12px;');
  const titulos = criarElemento('div');
  titulos.appendChild(criarElemento('h2', 'margin:0 0 4px;font-size:20px;', 'Conferir importação'));
  const resumo = criarElemento('p', 'margin:0;font-size:13px;');
  resumo.id = 'importResumo';
  titulos.appendChild(resumo);
  topo.appendChild(titulos);
  const ajuda = criarElemento('p', 'margin:6px 0 10px;font-size:12px;color:#6b6070;', 'Edite qualquer campo antes de importar. Linhas em vermelho têm tombamento repetido ou já existente: corrija o número ou marque "Excluir".');
  if(!SETORES_DETALHE.length){
    ajuda.textContent = 'Atenção: a lista de setores ainda não está no banco. Sem ela, todas as linhas ficam em "A revisar". Feche esta janela, clique em Setores e importe o arquivo setores-prefeitura.csv.';
    ajuda.style.color = '#9b1c1c'; ajuda.style.fontWeight = '600';
  }
  const area = criarElemento('div', 'overflow:auto;border:1px solid #e5e1ea;border-radius:8px;flex:1;min-height:200px;');
  area.id = 'importArea';
  const rodape = criarElemento('div', 'display:flex;justify-content:flex-end;gap:10px;margin-top:14px;');
  const cancelar = criarElemento('button', '', 'Cancelar'); cancelar.type = 'button'; cancelar.className = 'btn btn-secondary';
  cancelar.onclick = () => fundo.remove();
  const confirmar = criarElemento('button', ''); confirmar.type = 'button'; confirmar.className = 'btn btn-primary'; confirmar.id = 'importConfirmar';
  confirmar.onclick = () => confirmarImportacao(fundo);
  rodape.append(cancelar, confirmar);
  caixa.append(topo, ajuda, area, rodape);
  fundo.appendChild(caixa);
  document.body.appendChild(fundo);
  desenharTabela();
}

function atualizarResumo(){
  const ativos = importacao.linhas.filter(r => !r.excluir);
  const comErro = ativos.filter(r => r.erro).length;
  const semTomb = ativos.filter(r => r.aviso).length;
  const aRevisar = ativos.filter(r => r.setor === 'A revisar').length;
  document.getElementById('importResumo').textContent =
    `Linhas: ${importacao.linhas.length} · Serão importadas: ${ativos.length - comErro} · Com erro: ${comErro} · Sem tombamento: ${semTomb} · Setor a revisar: ${aRevisar}`;
  const b = document.getElementById('importConfirmar');
  b.textContent = comErro > 0 ? `Confirmar importação (${ativos.length - comErro}) — ${comErro} com erro` : `Confirmar importação (${ativos.length})`;
  b.disabled = (ativos.length - comErro) === 0;
  const res = document.getElementById('importResumo');
  res.style.color = comErro > 0 ? '#9b1c1c' : '';
  res.style.fontWeight = comErro > 0 ? '600' : '';
}

function desenharTabela(){
  const area = document.getElementById('importArea');
  area.innerHTML = '';
  verificarLinhas();
  const t = document.createElement('table');
  t.style.cssText = 'border-collapse:collapse;font-size:12px;min-width:100%;';
  const thead = document.createElement('tr');
  const cabecalhos = ['Linha', ...importacao.cab, 'Setor do sistema', 'Status', 'Situação', 'Excluir'];
  cabecalhos.forEach(h => {
    const th = criarElemento('th', 'position:sticky;top:0;background:#f4f2f6;text-align:left;padding:6px;border-bottom:1px solid #ddd;white-space:nowrap;z-index:1;', h);
    thead.appendChild(th);
  });
  t.appendChild(thead);
  importacao.linhas.forEach(r => {
    const tr = document.createElement('tr');
    if(r.excluir) tr.style.opacity = '.4';
    if(r.erro) tr.style.background = '#fdecec';
    const td0 = criarElemento('td', 'padding:4px 6px;border-bottom:1px solid #eee;color:#6b6070;', String(r.linha));
    tr.appendChild(td0);
    importacao.cab.forEach((h, j) => {
      const td = criarElemento('td', 'padding:3px 4px;border-bottom:1px solid #eee;');
      const inp = document.createElement('input');
      inp.type = 'text'; inp.value = r.celulas[j] || '';
      inp.style.cssText = 'width:150px;padding:3px 5px;border:1px solid #d6d0dc;border-radius:5px;font-size:12px;';
      inp.addEventListener('input', () => { r.celulas[j] = inp.value.trim(); desenharTabela(); focarCampo(r.linha, j); });
      td.appendChild(inp); tr.appendChild(td);
    });
    const tdSetor = criarElemento('td', 'padding:3px 4px;border-bottom:1px solid #eee;');
    const selSetor = document.createElement('select');
    selSetor.style.cssText = 'width:200px;padding:3px;font-size:12px;';
    const opcoes = (typeof SETORES !== 'undefined' && SETORES.length) ? SETORES : ['A revisar'];
    opcoes.forEach(s => { const o = criarElemento('option', '', s); o.value = s; selSetor.appendChild(o); });
    selSetor.value = r.setor;
    selSetor.addEventListener('change', () => { r.setor = selSetor.value; atualizarResumo(); });
    tdSetor.appendChild(selSetor); tr.appendChild(tdSetor);
    const tdStatus = criarElemento('td', 'padding:3px 4px;border-bottom:1px solid #eee;');
    const selStatus = document.createElement('select');
    selStatus.style.cssText = 'padding:3px;font-size:12px;';
    STATUS_OPCOES.forEach(s => { const o = criarElemento('option', '', s); o.value = s; selStatus.appendChild(o); });
    selStatus.value = r.status;
    selStatus.addEventListener('change', () => { r.status = selStatus.value; });
    tdStatus.appendChild(selStatus); tr.appendChild(tdStatus);
    const tdSit = criarElemento('td', 'padding:4px 6px;border-bottom:1px solid #eee;white-space:nowrap;');
    if(r.excluir) tdSit.textContent = 'Excluída';
    else if(r.erro) { tdSit.textContent = r.erro; tdSit.style.color = '#9b1c1c'; tdSit.style.fontWeight = '600'; }
    else if(r.aviso) { tdSit.textContent = r.aviso; tdSit.style.color = '#8a6100'; }
    else tdSit.textContent = 'OK';
    tr.appendChild(tdSit);
    const tdEx = criarElemento('td', 'padding:4px 6px;border-bottom:1px solid #eee;text-align:center;');
    const chk = document.createElement('input'); chk.type = 'checkbox'; chk.checked = r.excluir;
    chk.addEventListener('change', () => { r.excluir = chk.checked; desenharTabela(); });
    tdEx.appendChild(chk); tr.appendChild(tdEx);
    t.appendChild(tr);
  });
  area.appendChild(t);
  atualizarResumo();
}

// Mantém o foco no campo que a pessoa está digitando ao redesenhar a tabela
function focarCampo(linha, j){
  requestAnimationFrame(() => {
    const trs = document.querySelectorAll('#importArea tr');
    const idx = importacao.linhas.findIndex(r => r.linha === linha);
    if(idx < 0 || !trs[idx + 1]) return;
    const inputs = trs[idx + 1].querySelectorAll('input[type="text"]');
    const alvo = inputs[j];
    if(alvo){ alvo.focus(); const n = alvo.value.length; alvo.setSelectionRange(n, n); }
  });
}

function confirmarImportacao(fundo){
  const erros = verificarLinhas();
  if(erros){
    const primeiro = importacao.linhas.find(r => !r.excluir && r.erro);
    showToast(`Não importei: ${erros} linha(s) com tombamento repetido ou já cadastrado. Corrija o número ou marque "Excluir".`);
    desenharTabela();
    if(primeiro){
      const tr = [...document.querySelectorAll('#importArea tr')].find(x => x.firstChild && x.firstChild.textContent === String(primeiro.linha));
      if(tr){ tr.scrollIntoView({ block: 'center' }); tr.style.outline = '2px solid #9b1c1c'; }
    }
    return;
  }
  const itens = importacao.linhas.filter(r => !r.excluir).map(linhaParaItem);
  const existentes = new Set(inventario.map(i => i.id));
  const novos = itens.filter(i => !existentes.has(i.id));
  inventario.push(...novos);
  saveAppState();
  fundo.remove();
  FORMS.inventario.render();
  showToast(`${novos.length} equipamentos importados.`);
}

(function(){
  const novo = document.querySelector('[data-new="inventario"]');
  if(!novo) return;
  const botao = document.createElement('button');
  botao.type = 'button'; botao.className = 'btn'; botao.id = 'btnImportarCSV'; botao.textContent = 'Importar planilha (CSV)';
  const campo = document.createElement('input');
  campo.type = 'file'; campo.accept = '.csv'; campo.hidden = true;
  novo.before(botao, campo);
  botao.addEventListener('click', () => {
    if(isVisitor(currentOperator)) return showToast('Modo Visitante: apenas visualização.');
    campo.click();
  });
  campo.addEventListener('change', async () => {
    const arquivo = campo.files[0]; campo.value = '';
    if(!arquivo) return;
    const linhas = lerCSV(await arquivo.text());
    if(!linhas.length || !/tombamento/i.test(linhas[0].join())) return showToast('Essa planilha não é a do formulário de inventário.');
    prepararImportacao(linhas);
    abrirConferencia();
  });
})();
