/* =====================================================
   MÓDULO: MOVIMENTAÇÃO DE ESTOQUE DE PEÇAS (ORGANIZADO & MÚLTIPLOS ITENS)
===================================================== */
let movSession = {
  items: [],
  origemTipo: "Almoxarifado TI (Estoque Central)",
  origemOutro: "",
  destinoTipo: "patrimonio",
  destinoPatrimonio: "",
  destinoPatrimonioOutro: "",
  destinoSecretaria: "",
  destinoSecretariaOutro: "",
  destinoOutro: "",
  responsavel: "",
  responsavelOutro: "",
  dataMov: "",
  motivo: ""
};

function openMovimentacaoDrawer(prefill){
  drawerState = {module: "movimentacao", idx: null, mode: "new"};
  const todayStr = new Date().toLocaleDateString('pt-BR');

  movSession = {
    items: [],
    origemTipo: "Almoxarifado TI (Estoque Central)",
    origemOutro: "",
    destinoTipo: "patrimonio",
    destinoPatrimonio: "",
    destinoPatrimonioOutro: "",
    destinoSecretaria: "",
    destinoSecretariaOutro: "",
    destinoOutro: "",
    responsavel: (usuarios.length ? usuarios[0].nome : "Setor de TI"),
    responsavelOutro: "",
    dataMov: todayStr,
    motivo: ""
  };

  if(prefill && prefill.pecaNome){
    const found = pecasAvulsas.find(p=>p.nome === prefill.pecaNome);
    if(found){
      movSession.items.push({
        id: found.id,
        nome: found.nome,
        categoria: found.categoria,
        marcaModelo: found.marcaModelo,
        maxQtd: Number(found.quantidade) || 0,
        qtd: 1
      });
    }
  }

  document.getElementById('drawerTitle').textContent = "Movimentação de Estoque de Peças";
  const drawerSub = document.getElementById('drawerSubtitle');
  if(drawerSub) drawerSub.textContent = "Registro de saída ou entrada de peças com seleção múltipla de itens";

  renderMovimentacaoBody();

  const foot = document.getElementById('drawerFoot');
  foot.innerHTML = `
    <button type="button" class="btn btn-secondary" data-drawer-cancel>Cancelar</button>
    <button type="button" class="btn btn-primary" id="btn-submit-movimentacao">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg>
      Registrar Movimentação
    </button>
  `;

  document.getElementById('btn-submit-movimentacao')?.addEventListener('click', handleSaveMovimentacao);

  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('open');
}

function renderMovSelectedItemsHtml(){
  if(!movSession.items.length){
    return `<div class="mov-empty-list">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="margin-bottom:4px;display:block;margin-left:auto;margin-right:auto;opacity:0.6;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      Nenhuma peça selecionada ainda. Selecione uma peça na caixa acima para incluir nesta movimentação.
    </div>`;
  }

  return `
    <div class="mov-items-table">
      ${movSession.items.map((it, idx)=>{
        const isCritical = it.maxQtd <= 0;
        const isOver = it.qtd > it.maxQtd && movSession.destinoTipo !== 'almoxarifado' && !movSession.origemTipo.includes('Fornecedor');
        return `
          <div class="mov-item-row" data-item-idx="${idx}">
            <div class="mov-item-info">
              <div class="mov-item-name">${it.nome}</div>
              <div class="mov-item-meta">
                <span class="badge neutral">${it.categoria}</span>
                ${it.marcaModelo ? `<span>${it.marcaModelo}</span>` : ''}
                <span>Disponível em estoque: <strong style="color:${isCritical?'var(--red-700)':'var(--green-700)'};">${it.maxQtd} un</strong></span>
                ${isOver ? `<span style="color:var(--orange-700);font-weight:600;">(Excede estoque atual)</span>` : ''}
              </div>
            </div>
            <div class="mov-item-controls">
              <div class="qty-counter">
                <button type="button" class="qty-btn" data-mov-delta="-1" data-idx="${idx}" title="Diminuir 1 unidade">-</button>
                <span class="qty-val">${it.qtd}</span>
                <button type="button" class="qty-btn" data-mov-delta="1" data-idx="${idx}" title="Adicionar 1 unidade">+</button>
              </div>
              <button type="button" class="mov-item-del-btn" data-mov-del="${idx}" title="Remover esta peça da movimentação">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderMovSummaryHtml(){
  const count = movSession.items.length;
  const totalUnits = movSession.items.reduce((acc, it)=>acc + (Number(it.qtd)||1), 0);
  const origemInputEl = document.getElementById('mov-origem-input');
  const origemDesc = (origemInputEl ? origemInputEl.value.trim() : "") || (movSession.origemTipo === "Outro" ? movSession.origemOutro : movSession.origemTipo) || "Almoxarifado TI (Estoque Central)";
  const isEntrada = movSession.destinoTipo === 'almoxarifado' || origemDesc.toLowerCase().includes('fornecedor') || origemDesc.toLowerCase().includes('pregão') || origemDesc.toLowerCase().includes('compra') || origemDesc.toLowerCase().includes('recebimento');

  let destinoDesc = "—";
  if(movSession.destinoTipo === "patrimonio"){
    destinoDesc = movSession.destinoPatrimonio === "Outro" ? (movSession.destinoPatrimonioOutro || "Patrimônio não especificado") : (movSession.destinoPatrimonio || "Patrimônio não selecionado");
  } else if(movSession.destinoTipo === "secretaria"){
    destinoDesc = movSession.destinoSecretaria === "Outro" ? (movSession.destinoSecretariaOutro || "Sec. não especificada") : (movSession.destinoSecretaria || "Sec. não selecionada");
  } else if(movSession.destinoTipo === "almoxarifado"){
    destinoDesc = "Almoxarifado TI (Estoque Central)";
  } else if(movSession.destinoTipo === "descarte"){
    destinoDesc = "Descarte / Sucata";
  } else {
    destinoDesc = movSession.destinoOutro || "Outro destino";
  }

  return `
    <div class="mov-summary-badge ${isEntrada ? 'entrada' : ''}">
      <div>
        <strong>${isEntrada ? '📥 Entrada em Estoque' : '📤 Saída / Aplicação de Peça'}</strong>:
        <span>${origemDesc} ➔ ${destinoDesc}</span>
      </div>
      <div>
        <span>Total: <strong>${count} item(ns)</strong> (${totalUnits} unidades)</span>
      </div>
    </div>
  `;
}

function renderMovimentacaoBody(){
  const body = document.getElementById('drawerBody');
  if(!body) return;

  const sortedPecas = [...pecasAvulsas].sort((a,b)=>a.nome.localeCompare(b.nome));
  const pecasOptions = sortedPecas.map(p => {
    const isAlready = movSession.items.some(it => it.id === p.id);
    return `<option value="${p.id}">${p.nome} — [${p.categoria}] (${p.quantidade} un em estoque)${isAlready ? ' ✓ (Na lista)' : ''}</option>`;
  }).join('');

  const todayStr = movSession.dataMov || new Date().toLocaleDateString('pt-BR');

  const patOptions = inventario.map(i => {
    return `<option value="${i.patrimonio}" ${movSession.destinoPatrimonio === i.patrimonio ? 'selected' : ''}>${i.patrimonio} — ${i.equipamento} (${i.setor || 'Sem setor'})</option>`;
  }).join('');

  const secOptions = SETORES.map(s => {
    const sigla = SECRETARIAS_SIGLAS[s];
    return `<option value="${s}" ${movSession.destinoSecretaria === s ? 'selected' : ''}>${s}${sigla ? ' (' + sigla + ')' : ''}</option>`;
  }).join('');

  const usrOptions = usuarios.map(u => {
    return `<option value="${u.nome}" ${movSession.responsavel === u.nome ? 'selected' : ''}>${u.nome} (${u.setor || 'Servidor'})</option>`;
  }).join('');

  const currentOrigemVal = (movSession.origemTipo === 'Outro' ? movSession.origemOutro : movSession.origemTipo) || 'Almoxarifado TI (Estoque Central)';

  body.innerHTML = `
    <!-- SEÇÃO 1: ITENS / PEÇAS AVULSAS -->
    <div class="mov-section-title">
      <span class="mov-step-badge">1</span>
      <div>
        <strong>Peças da Movimentação</strong>
        <span class="mov-section-sub">Selecione uma ou mais peças. Cada peça aparecerá na lista abaixo com controles de quantidade.</span>
      </div>
    </div>

    <div style="margin-bottom:12px;">
      <select id="mov-peca-select" class="filter-select" style="width:100%;height:38px;padding:6px 12px;font-size:13px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--surface);">
        <option value="">+ Clique para selecionar uma peça avulsa e adicionar à movimentação...</option>
        ${pecasOptions}
      </select>
    </div>

    <!-- LISTA DE PEÇAS SELECIONADAS -->
    <div id="mov-selected-items-container">
      ${renderMovSelectedItemsHtml()}
    </div>

    <!-- SEÇÃO 2: ORIGEM E DESTINO -->
    <div class="mov-section-title" style="margin-top:22px;">
      <span class="mov-step-badge">2</span>
      <div>
        <strong>Origem e Destino</strong>
        <span class="mov-section-sub">Defina a origem do material e escolha entre Patrimônio ou Sec./Órgão como destino.</span>
      </div>
    </div>

    <div class="mov-grid-2col">
      <!-- CAMPO ORIGEM: ESCRITA LIVRE + SUGESTÕES REGISTRADAS NA TABELA -->
      <div class="field combo-wrap" data-combo-preset="origemFornecedor" style="margin-bottom:0;">
        <label>Origem da Peça (selecionar da tabela ou digitar livremente)</label>
        <div class="combo-input-wrap">
          <input type="text" id="mov-origem-input" data-field="origem" placeholder="Selecione da lista da tabela ou digite livremente..." value="${currentOrigemVal}" autocomplete="off">
          <button type="button" class="combo-toggle" tabindex="-1" title="Ver origens registradas na tabela">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>
        <div class="combo-menu"></div>
        <div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">Origens registradas na tabela disponíveis acima para padronização. Você pode digitar livremente qualquer outra origem.</div>
      </div>

      <!-- SELETOR DE TIPO DE DESTINO -->
      <div class="field" style="margin-bottom:0;">
        <label>Tipo de Destino</label>
        <select id="mov-destino-tipo-select">
          <option value="patrimonio" ${movSession.destinoTipo==='patrimonio'?'selected':''}>Patrimônio (Equipamento do Inventário)</option>
          <option value="secretaria" ${movSession.destinoTipo==='secretaria'?'selected':''}>Sec. (Órgão / Setor Municipal)</option>
          <option value="almoxarifado" ${movSession.destinoTipo==='almoxarifado'?'selected':''}>Almoxarifado TI (Devolução / Entrada em Estoque)</option>
          <option value="descarte" ${movSession.destinoTipo==='descarte'?'selected':''}>Descarte / Sucata</option>
          <option value="outro" ${movSession.destinoTipo==='outro'?'selected':''}>Outro Destino (Especificar)</option>
        </select>
      </div>
    </div>

    <!-- LISTAS DE DESTINO DEPENDENTES DO TIPO -->
    <div id="mov-dest-patrimonio-wrap" class="field" style="margin-top:12px;display:${movSession.destinoTipo==='patrimonio'?'block':'none'};">
      <label>Patrimônio / Equipamento de Destino</label>
      <select id="mov-destino-patrimonio-select">
        <option value="">Selecione o patrimônio do inventário...</option>
        ${patOptions}
        <option value="Outro" ${movSession.destinoPatrimonio==='Outro'?'selected':''}>Outro (Digitar patrimônio / identificação...)</option>
      </select>
      <div id="mov-dest-pat-outro-wrap" style="display:${movSession.destinoPatrimonio==='Outro'?'block':'none'};margin-top:6px;">
        <input type="text" id="mov-destino-pat-outro" placeholder="Digite o número de patrimônio ou identificação da máquina..." value="${movSession.destinoPatrimonioOutro||''}">
      </div>
    </div>

    <div id="mov-dest-secretaria-wrap" class="field" style="margin-top:12px;display:${movSession.destinoTipo==='secretaria'?'block':'none'};">
      <label>Sec. / Órgão Municipal de Destino</label>
      <select id="mov-destino-secretaria-select">
        <option value="">Selecione a sec...</option>
        ${secOptions}
        <option value="Outro" ${movSession.destinoSecretaria==='Outro'?'selected':''}>Outro (Digitar sec., anexo ou órgão...)</option>
      </select>
      <div id="mov-dest-sec-outro-wrap" style="display:${movSession.destinoSecretaria==='Outro'?'block':'none'};margin-top:6px;">
        <input type="text" id="mov-destino-sec-outro" placeholder="Digite o nome da sec. ou anexo municipal..." value="${movSession.destinoSecretariaOutro||''}">
      </div>
    </div>

    <div id="mov-dest-outro-wrap" class="field" style="margin-top:12px;display:${movSession.destinoTipo==='outro'?'block':'none'};">
      <label>Destino Específico</label>
      <input type="text" id="mov-destino-outro" placeholder="Especifique o destino da peça..." value="${movSession.destinoOutro||''}">
    </div>

    <!-- SEÇÃO 3: RESPONSÁVEL E DATA -->
    <div class="mov-section-title" style="margin-top:22px;">
      <span class="mov-step-badge">3</span>
      <div>
        <strong>Responsável e Data</strong>
        <span class="mov-section-sub">Data pré-definida no dia atual (editável) e lista de operadors responsáveis.</span>
      </div>
    </div>

    <div class="mov-grid-2col">
      <div class="field" style="margin-bottom:0;">
        <label>Responsável pela Movimentação</label>
        <select id="mov-responsavel-select">
          <option value="">Selecione o usuário responsável...</option>
          ${usrOptions}
          <option value="Outro" ${movSession.responsavel==='Outro'?'selected':''}>Outro (Digitar técnico / terceiro...)</option>
        </select>
        <div id="mov-resp-outro-wrap" style="display:${movSession.responsavel==='Outro'?'block':'none'};margin-top:6px;">
          <input type="text" id="mov-resp-outro" placeholder="Digite o nome do responsável..." value="${movSession.responsavelOutro||''}">
        </div>
      </div>

      <div class="field date-field-wrap" style="margin-bottom:0;">
        <label>Data da Movimentação (dd/mm/aaaa)</label>
        <div style="position:relative;display:flex;align-items:center;">
          <input type="text" id="mov-data-input" value="${todayStr}" placeholder="dd/mm/aaaa" style="padding-right:75px;" autocomplete="off">
          <button type="button" class="btn-quick-date-today" id="btn-quick-mov-today" title="Preencher com a data de hoje (${todayStr})" style="position:absolute;right:6px;background:#f0fdf4;border:1px solid #86efac;border-radius:4px;color:#15803d;cursor:pointer;padding:3px 8px;font-size:11px;font-weight:600;display:flex;align-items:center;gap:3px;transition:all 0.15s ease;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span>Hoje</span>
          </button>
        </div>
        <div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">Data atual predefinida. Digite livremente caso deseje uma data personalizada.</div>
      </div>
    </div>

    <!-- MOTIVO / OBSERVAÇÕES -->
    <div class="field" style="margin-top:14px;margin-bottom:0;">
      <label>Motivo / Observações Adicionais (Opcional)</label>
      <textarea id="mov-motivo-input" style="min-height:55px;" placeholder="Ex.: Manutenção preventiva, atendimento a chamado, substituição de componente danificado...">${movSession.motivo||''}</textarea>
    </div>

    <!-- BANNER DE RESUMO DINÂMICO -->
    <div id="mov-summary-container">
      ${renderMovSummaryHtml()}
    </div>
  `;

  bindMovimentacaoEvents(body);
}

function bindMovimentacaoEvents(body){
  const pecaSelect = body.querySelector('#mov-peca-select');
  if(pecaSelect){
    pecaSelect.addEventListener('change', ()=>{
      const pId = pecaSelect.value;
      if(!pId) return;
      const found = pecasAvulsas.find(p=>p.id === pId);
      if(found){
        const existing = movSession.items.find(it=>it.id === found.id);
        if(existing){
          existing.qtd = (Number(existing.qtd)||1) + 1;
        } else {
          movSession.items.push({
            id: found.id,
            nome: found.nome,
            categoria: found.categoria,
            marcaModelo: found.marcaModelo,
            maxQtd: Number(found.quantidade) || 0,
            qtd: 1
          });
        }
        updateMovItemsAndSummary();
      }
      pecaSelect.value = "";
    });
  }

  const itemsContainer = body.querySelector('#mov-selected-items-container');
  if(itemsContainer){
    itemsContainer.addEventListener('click', (e)=>{
      const deltaBtn = e.target.closest('[data-mov-delta]');
      if(deltaBtn){
        const idx = Number(deltaBtn.dataset.idx);
        const delta = Number(deltaBtn.dataset.movDelta);
        if(movSession.items[idx]){
          movSession.items[idx].qtd = Math.max(1, (Number(movSession.items[idx].qtd)||1) + delta);
          updateMovItemsAndSummary();
        }
        return;
      }
      const delBtn = e.target.closest('[data-mov-del]');
      if(delBtn){
        const idx = Number(delBtn.dataset.movDel);
        if(movSession.items[idx]){
          movSession.items.splice(idx, 1);
          updateMovItemsAndSummary();
        }
        return;
      }
    });
  }

  setupComboFields(body);

  const origInput = body.querySelector('#mov-origem-input');
  if(origInput){
    origInput.addEventListener('input', ()=>{
      movSession.origemTipo = origInput.value;
      movSession.origemOutro = origInput.value;
      updateMovSummary();
    });
    origInput.addEventListener('change', ()=>{
      movSession.origemTipo = origInput.value;
      movSession.origemOutro = origInput.value;
      updateMovSummary();
    });
  }

  const destTipoSelect = body.querySelector('#mov-destino-tipo-select');
  const destPatWrap = body.querySelector('#mov-dest-patrimonio-wrap');
  const destSecWrap = body.querySelector('#mov-dest-secretaria-wrap');
  const destOutroWrap = body.querySelector('#mov-dest-outro-wrap');
  if(destTipoSelect){
    destTipoSelect.addEventListener('change', ()=>{
      movSession.destinoTipo = destTipoSelect.value;
      if(destPatWrap) destPatWrap.style.display = destTipoSelect.value === 'patrimonio' ? 'block' : 'none';
      if(destSecWrap) destSecWrap.style.display = destTipoSelect.value === 'secretaria' ? 'block' : 'none';
      if(destOutroWrap) destOutroWrap.style.display = destTipoSelect.value === 'outro' ? 'block' : 'none';
      updateMovSummary();
    });
  }

  const destPatSelect = body.querySelector('#mov-destino-patrimonio-select');
  const destPatOutroWrap = body.querySelector('#mov-dest-pat-outro-wrap');
  const destPatOutroInput = body.querySelector('#mov-destino-pat-outro');
  if(destPatSelect){
    destPatSelect.addEventListener('change', ()=>{
      movSession.destinoPatrimonio = destPatSelect.value;
      if(destPatOutroWrap) destPatOutroWrap.style.display = destPatSelect.value === 'Outro' ? 'block' : 'none';
      updateMovSummary();
    });
  }
  if(destPatOutroInput){
    destPatOutroInput.addEventListener('input', ()=>{
      movSession.destinoPatrimonioOutro = destPatOutroInput.value;
      updateMovSummary();
    });
  }

  const destSecSelect = body.querySelector('#mov-destino-secretaria-select');
  const destSecOutroWrap = body.querySelector('#mov-dest-sec-outro-wrap');
  const destSecOutroInput = body.querySelector('#mov-destino-sec-outro');
  if(destSecSelect){
    destSecSelect.addEventListener('change', ()=>{
      movSession.destinoSecretaria = destSecSelect.value;
      if(destSecOutroWrap) destSecOutroWrap.style.display = destSecSelect.value === 'Outro' ? 'block' : 'none';
      updateMovSummary();
    });
  }
  if(destSecOutroInput){
    destSecOutroInput.addEventListener('input', ()=>{
      movSession.destinoSecretariaOutro = destSecOutroInput.value;
      updateMovSummary();
    });
  }

  const destOutroInput = body.querySelector('#mov-destino-outro');
  if(destOutroInput){
    destOutroInput.addEventListener('input', ()=>{
      movSession.destinoOutro = destOutroInput.value;
      updateMovSummary();
    });
  }

  const respSelect = body.querySelector('#mov-responsavel-select');
  const respOutroWrap = body.querySelector('#mov-resp-outro-wrap');
  const respOutroInput = body.querySelector('#mov-resp-outro');
  if(respSelect){
    respSelect.addEventListener('change', ()=>{
      movSession.responsavel = respSelect.value;
      if(respOutroWrap) respOutroWrap.style.display = respSelect.value === 'Outro' ? 'block' : 'none';
    });
  }
  if(respOutroInput){
    respOutroInput.addEventListener('input', ()=>{
      movSession.responsavelOutro = respOutroInput.value;
    });
  }

  const btnMovToday = body.querySelector('#btn-quick-mov-today');
  const dataInput = body.querySelector('#mov-data-input');
  if(btnMovToday && dataInput){
    btnMovToday.addEventListener('click', ()=>{
      const today = new Date().toLocaleDateString('pt-BR');
      dataInput.value = today;
      movSession.dataMov = today;
      showToast(`Data atual (${today}) preenchida.`);
    });
  }
  if(dataInput){
    dataInput.addEventListener('input', ()=>{
      movSession.dataMov = dataInput.value;
    });
  }
  const motivoInput = body.querySelector('#mov-motivo-input');
  if(motivoInput){
    motivoInput.addEventListener('input', ()=>{
      movSession.motivo = motivoInput.value;
    });
  }
}

function updateMovItemsAndSummary(){
  const itemsContainer = document.getElementById('mov-selected-items-container');
  if(itemsContainer) itemsContainer.innerHTML = renderMovSelectedItemsHtml();
  updateMovSummary();
}

function updateMovSummary(){
  const sumEl = document.getElementById('mov-summary-container');
  if(sumEl) sumEl.innerHTML = renderMovSummaryHtml();
}

function handleSaveMovimentacao(){
  if(!movSession.items.length){
    showToast("Adicione pelo menos uma peça avulsa para movimentar.");
    return;
  }

  const origemInputEl = document.getElementById('mov-origem-input');
  const origemVal = (origemInputEl ? origemInputEl.value.trim() : "") || (movSession.origemTipo === "Outro" ? movSession.origemOutro : movSession.origemTipo) || "Almoxarifado TI (Estoque Central)";
  if(!origemVal){
    showToast("Informe a origem da movimentação.");
    return;
  }
  addHardwarePreset("origemFornecedor", origemVal);

  let destinoVal = "";
  if(movSession.destinoTipo === "patrimonio"){
    destinoVal = movSession.destinoPatrimonio === "Outro" ? (movSession.destinoPatrimonioOutro||"").trim() : movSession.destinoPatrimonio;
    if(!destinoVal){
      showToast("Selecione ou informe o patrimônio de destino.");
      return;
    }
  } else if(movSession.destinoTipo === "secretaria"){
    destinoVal = movSession.destinoSecretaria === "Outro" ? (movSession.destinoSecretariaOutro||"").trim() : movSession.destinoSecretaria;
    if(!destinoVal){
      showToast("Selecione ou informe a sec. de destino.");
      return;
    }
  } else if(movSession.destinoTipo === "almoxarifado"){
    destinoVal = "Almoxarifado TI (Estoque Central)";
  } else if(movSession.destinoTipo === "descarte"){
    destinoVal = "Descarte / Sucata";
  } else {
    destinoVal = (movSession.destinoOutro || "").trim();
    if(!destinoVal){
      showToast("Informe o destino específico da movimentação.");
      return;
    }
  }

  const dataVal = (document.getElementById('mov-data-input')?.value || movSession.dataMov || new Date().toLocaleDateString('pt-BR')).trim();
  const respVal = (movSession.responsavel === "Outro" ? (movSession.responsavelOutro||"").trim() : movSession.responsavel).trim();
  if(!respVal){
    showToast("Selecione ou informe o responsável pela movimentação.");
    return;
  }

  const motivoVal = (document.getElementById('mov-motivo-input')?.value || movSession.motivo || "").trim();
  const isEntrada = movSession.destinoTipo === "almoxarifado";

  let totalUnits = 0;
  movSession.items.forEach(it => {
    const piece = pecasAvulsas.find(p => p.id === it.id || p.nome === it.nome);
    if(piece){
      const qtd = Math.max(1, Number(it.qtd) || 1);
      totalUnits += qtd;
      if(isEntrada){
        piece.quantidade = (Number(piece.quantidade) || 0) + qtd;
      } else {
        piece.quantidade = Math.max(0, (Number(piece.quantidade) || 0) - qtd);
      }
      if(!Array.isArray(piece.movimentacoes)) piece.movimentacoes = [];
      piece.movimentacoes.unshift({
        data: dataVal,
        tipo: isEntrada ? "Entrada" : "Saída",
        qtd: qtd,
        origem: origemVal,
        destino: destinoVal,
        patrimonio: movSession.destinoTipo === "patrimonio" ? destinoVal : "—",
        secretaria: movSession.destinoTipo === "secretaria" ? destinoVal : "—",
        responsavel: respVal,
        motivo: motivoVal || "—"
      });
    }
  });

  saveAppState();
  renderPecas();
  renderRelatorio();
  showToast(`Movimentação registrada com sucesso (${isEntrada ? '+' : '-'}${totalUnits} un em ${movSession.items.length} item(ns))!`);
  closeDrawer();
}

