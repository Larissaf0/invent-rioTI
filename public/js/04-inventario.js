/* =====================================================
   RENDER: INVENTÁRIO
===================================================== */
function renderObsHistory(hist){
  const list = Array.isArray(hist) ? hist : [];
  if(!list.length){
    return `
      <details class="obs-history">
        <summary>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          Histórico de observações (0)
        </summary>
        <ul class="obs-history-list">
          <li class="obs-history-item"><span class="obs-history-text">Nenhuma observação anterior registrada.</span></li>
        </ul>
      </details>
    `;
  }
  return `
    <details class="obs-history">
      <summary>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        Histórico de observações (${list.length})
      </summary>
      <ul class="obs-history-list">
        ${list.map(h=>`
          <li class="obs-history-item">
            <span class="obs-history-date">${h.data}</span>
            <span class="obs-history-text">${h.texto}</span>
          </li>
        `).join('')}
      </ul>
    </details>
  `;
}

function moreDotsBtn(module, idx){
  return `
    <button class="row-btn" data-details="${module}" data-idx="${idx}" title="Ver detalhes e opções">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="5" r="1.5"/>
        <circle cx="12" cy="12" r="1.5"/>
        <circle cx="12" cy="19" r="1.5"/>
      </svg>
    </button>
  `;
}

function getSelectedRams(){
  if(Array.isArray(state.inv.ram)) return state.inv.ram;
  if(typeof state.inv.ram === 'string' && state.inv.ram.trim()) return [state.inv.ram.trim()];
  return [];
}

function updateRamBtnLabel(){
  const labelEl = document.getElementById('inv-ram-btn-label');
  const btn = document.getElementById('inv-ram-btn');
  const selected = getSelectedRams();
  if(!labelEl || !btn) return;

  if(!selected.length){
    labelEl.textContent = "RAM (info - DDR): Todas";
    btn.classList.remove('active-filter');
    btn.title = "Filtrar por quantidade de RAM (clique para selecionar uma ou mais)";
  } else if(selected.length === 1){
    labelEl.textContent = `RAM: ${selected[0]}`;
    btn.classList.add('active-filter');
    btn.title = `RAM selecionada: ${selected[0]}`;
  } else {
    labelEl.textContent = `RAM: ${selected.length} selecionadas`;
    btn.classList.add('active-filter');
    btn.title = `RAMs selecionadas: ${selected.join(', ')}`;
  }
}

function getReportSelectedRams(){
  if(Array.isArray(state.rep?.ram)) return state.rep.ram;
  if(typeof state.rep?.ram === 'string' && state.rep.ram.trim()) return [state.rep.ram.trim()];
  return [];
}

function updateReportRamBtnLabel(){
  const labelEl = document.getElementById('rep-ram-btn-label');
  const btn = document.getElementById('rep-ram-btn');
  const selected = getReportSelectedRams();
  if(!labelEl || !btn) return;

  if(!selected.length){
    labelEl.textContent = "RAM (info - DDR): Todas";
    btn.classList.remove('active-filter');
    btn.title = "Filtrar por quantidade de RAM (clique para selecionar uma ou mais)";
  } else if(selected.length === 1){
    labelEl.textContent = `RAM: ${selected[0]}`;
    btn.classList.add('active-filter');
    btn.title = `RAM selecionada: ${selected[0]}`;
  } else {
    labelEl.textContent = `RAM: ${selected.length} selecionadas`;
    btn.classList.add('active-filter');
    btn.title = `RAMs selecionadas: ${selected.join(', ')}`;
  }
}

function matchRamFilter(itemRam, filterRams){
  const list = Array.isArray(filterRams) ? filterRams : (filterRams ? [filterRams] : []);
  if(!list.length) return true;
  if(!itemRam) return false;
  const iR = itemRam.trim().toLowerCase();

  return list.some(f => {
    const fR = f.trim().toLowerCase();
    if(fR === "não aplicável") return iR.includes("não aplicável") || iR === "—";
    return iR === fR || iR.includes(fR);
  });
}

function matchArmazenamentoFilter(item, filterVal){
  if(!filterVal) return true;
  const f = filterVal.trim().toUpperCase();
  const arm = (item.armazenamento || "").toUpperCase();
  const tipo = (item.tipoArmazenamento || "").toUpperCase();
  const esp = (item.especificacoes || "").toUpperCase();
  const combined = `${arm} ${tipo} ${esp}`;

  if(f === "SSD") {
    return combined.includes("SSD");
  }
  if(f === "HD" || f === "HDD") {
    return (combined.includes("HD") || combined.includes("HDD")) && !combined.includes("SSD");
  }
  if(f === "NÃO APLICÁVEL" || f === "NAO APLICAVEL") {
    return (tipo.includes("NÃO APLICÁVEL") || tipo.includes("NAO APLICAVEL") || arm.includes("NÃO APLICÁVEL") || arm.includes("NAO APLICAVEL")) && !combined.includes("SSD") && !combined.includes("HD");
  }
  return true;
}

function quickFilterInv(type, value){
  if(type === 'ram'){
    const selected = getSelectedRams();
    if(selected.includes(value)){
      state.inv.ram = selected.filter(v => v !== value);
    } else {
      state.inv.ram = [...selected, value];
    }
    document.querySelectorAll('#inv-ram-options [data-ram-checkbox]').forEach(cb => {
      cb.checked = state.inv.ram.includes(cb.value);
    });
    updateRamBtnLabel();
  } else if(type === 'armazenamento'){
    const valUpper = (value || "").toUpperCase();
    const isSSD = valUpper.includes("SSD");
    const isHD = (valUpper.includes("HD") || valUpper.includes("HDD")) && !isSSD;
    const targetVal = isSSD ? "SSD" : (isHD ? "HD" : "");
    state.inv.armazenamento = targetVal;
    const el = document.getElementById('inv-filter-armazenamento');
    if(el) el.value = targetVal;
  }
  renderInventario();
  showToast(`Filtro atualizado: ${value}`);
}

function clearInventarioFilters(){
  state.inv.q = "";
  state.inv.setor = "";
  state.inv.status = "";
  state.inv.ram = [];
  state.inv.armazenamento = "";
  const qEl = document.getElementById('inv-search');
  const setEl = document.getElementById('inv-filter-setor');
  const stEl = document.getElementById('inv-filter-status');
  const armEl = document.getElementById('inv-filter-armazenamento');
  if(qEl) qEl.value = "";
  if(setEl) setEl.value = "";
  if(stEl) stEl.value = "";
  if(armEl) armEl.value = "";
  document.querySelectorAll('#inv-ram-options [data-ram-checkbox]').forEach(cb => { cb.checked = false; });
  updateRamBtnLabel();
  renderInventario();
  showToast("Filtros do inventário limpos");
}

function populateInvSpecFilters(){
  const container = document.getElementById('inv-ram-options');
  if(container){
    const selected = getSelectedRams();
    const setRam = new Set();
    (HARDWARE_PRESETS.ram || []).forEach(r => { if(r && r !== "—") setRam.add(r); });
    inventario.forEach(i => { if(i.ram && i.ram !== "—") setRam.add(i.ram); });

    function parseRamSortVal(str){
      if(!str) return 0;
      const s = String(str).toUpperCase();
      const num = parseFloat(s) || 0;
      if(s.includes("MB")) return num;
      if(s.includes("GB")) return num * 1024;
      if(s.includes("TB")) return num * 1024 * 1024;
      return num * 1024;
    }

    const sortedRams = Array.from(setRam).filter(r => r !== "Não aplicável" && !r.includes("Personalizado")).sort((a,b)=>{
      const numA = parseRamSortVal(a);
      const numB = parseRamSortVal(b);
      if(numA !== numB) return numA - numB;
      return a.localeCompare(b);
    });
    if(setRam.has("Não aplicável")) sortedRams.push("Não aplicável");

    container.innerHTML = sortedRams.map(r => {
      const isChecked = selected.includes(r);
      const safeId = 'chk-ram-' + r.replace(/[^a-zA-Z0-9]/g, '-');
      return `
        <label class="multi-select-item" for="${safeId}">
          <input type="checkbox" id="${safeId}" value="${r}" ${isChecked ? 'checked' : ''} data-ram-checkbox>
          <span>${r}</span>
        </label>
      `;
    }).join('');

    updateRamBtnLabel();
  }

  const armEl = document.getElementById('inv-filter-armazenamento');
  if(armEl){
    if(state.inv.armazenamento) armEl.value = state.inv.armazenamento;
  }
}

function populateReportSpecFilters(){
  const container = document.getElementById('rep-ram-options');
  if(container){
    const selected = getReportSelectedRams();
    const setRam = new Set();
    (HARDWARE_PRESETS.ram || []).forEach(r => { if(r && r !== "—") setRam.add(r); });
    inventario.forEach(i => { if(i.ram && i.ram !== "—") setRam.add(i.ram); });

    function parseRamSortVal(str){
      if(!str) return 0;
      const s = String(str).toUpperCase();
      const num = parseFloat(s) || 0;
      if(s.includes("MB")) return num;
      if(s.includes("GB")) return num * 1024;
      if(s.includes("TB")) return num * 1024 * 1024;
      return num * 1024;
    }

    const sortedRams = Array.from(setRam).filter(r => r !== "Não aplicável" && !r.includes("Personalizado")).sort((a,b)=>{
      const numA = parseRamSortVal(a);
      const numB = parseRamSortVal(b);
      if(numA !== numB) return numA - numB;
      return a.localeCompare(b);
    });
    if(setRam.has("Não aplicável")) sortedRams.push("Não aplicável");

    container.innerHTML = sortedRams.map(r => {
      const isChecked = selected.includes(r);
      const safeId = 'chk-rep-ram-' + r.replace(/[^a-zA-Z0-9]/g, '-');
      return `
        <label class="multi-select-item" for="${safeId}">
          <input type="checkbox" id="${safeId}" value="${r}" ${isChecked ? 'checked' : ''} data-rep-ram-checkbox>
          <span>${r}</span>
        </label>
      `;
    }).join('');

    updateReportRamBtnLabel();
  }

  const armEl = document.getElementById('rep-filter-armazenamento');
  if(armEl && state.rep?.armazenamento){
    armEl.value = state.rep.armazenamento;
  }
  const stEl = document.getElementById('rep-filter-status');
  if(stEl && state.rep?.status){
    stEl.value = state.rep.status;
  }
}

function clearReportFilters(){
  const startEl = document.getElementById('rep-date-start');
  const endEl = document.getElementById('rep-date-end');
  if(startEl) startEl.value = "2025-01-01";
  if(endEl) endEl.value = "2026-12-31";

  document.querySelectorAll('[data-rep-preset]').forEach(b=>b.classList.remove('active'));
  document.querySelector('[data-rep-preset="tudo"]')?.classList.add('active');

  const setEl = document.getElementById('rep-filter-setor');
  if(setEl) setEl.value = "";
  const armEl = document.getElementById('rep-filter-armazenamento');
  if(armEl) armEl.value = "";
  const stEl = document.getElementById('rep-filter-status');
  if(stEl) stEl.value = "";
  const rscEl = document.getElementById('rep-filter-risco');
  if(rscEl) rscEl.value = "";
  const pecasCatEl = document.getElementById('rep-filter-pecas-cat');
  if(pecasCatEl) pecasCatEl.value = "";

  state.rep.ram = [];
  state.rep.armazenamento = "";
  state.rep.status = "";

  document.querySelectorAll('#rep-ram-options [data-rep-ram-checkbox]').forEach(cb=>{ cb.checked = false; });
  updateReportRamBtnLabel();
  renderRelatorio();
  showToast("Filtros do relatório redefinidos");
}

function renderInventario(){
  const s = state.inv;
  const selectedRams = getSelectedRams();
  const rows = inventario.filter(r=>{
    const q = s.q.trim().toLowerCase();
    const matchQ = !q || [r.patrimonio, r.equipamento, r.usuario, r.especificacoes, r.ram, r.armazenamento, r.tipoArmazenamento].join(' ').toLowerCase().includes(q);
    const matchSetor = !s.setor || r.setor === s.setor;
    const matchStatus = !s.status || r.status === s.status;
    const matchRam = matchRamFilter(r.ram, selectedRams);
    const matchArm = matchArmazenamentoFilter(r, s.armazenamento);
    const matchRapido = filtroRapidoOk(r, s.rapido);
    return matchQ && matchSetor && matchStatus && matchRam && matchArm && matchRapido;
  });

  const clearBtn = document.getElementById('inv-btn-clear-filters');
  const hasFilterActive = Boolean(s.q || s.setor || s.status || selectedRams.length || s.armazenamento || s.rapido);
  if(clearBtn) clearBtn.style.display = hasFilterActive ? 'inline-flex' : 'none';

  const tbody = document.getElementById('inv-tbody');
  const sigInv = JSON.stringify([s.q, s.setor, s.status, s.armazenamento, selectedRams, s.rapido]);
  const pagInv = paginar('inv', rows, sigInv);
  montarPaginador('inv', pagInv, renderInventario, tbody.closest('table'));
  const elCount = document.getElementById('inv-count');
  elCount.textContent = `${rows.length} de ${inventario.length} itens` + (s.rapido ? ` · ${RAPIDO_ROTULO[s.rapido]} (clique para limpar)` : '');
  elCount.style.cursor = s.rapido ? 'pointer' : '';
  elCount.onclick = () => { if(!state.inv.rapido) return; state.inv.rapido = ''; renderInventario(); };

  if(!rows.length){
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state">Nenhum item encontrado para as especificações e filtros aplicados. <button class="btn btn-secondary btn-sm" onclick="clearInventarioFilters()" style="margin-top:10px;">Limpar filtros</button></div></td></tr>`;
    return;
  }
  tbody.innerHTML = pagInv.itens.map(r=>{
    const idx = inventario.indexOf(r);
    const ramBadge = r.ram && r.ram !== "Não aplicável" && r.ram !== "—" ? `<span class="badge neutral" title="Clique para filtrar por esta memória RAM" style="font-size:10.5px;padding:1px 6px;cursor:pointer;border:1px solid var(--border);" onclick="quickFilterInv('ram', '${r.ram.replace(/'/g, "\\'")}')">RAM: ${r.ram}</span>` : '';
    const armBadge = r.tipoArmazenamento && r.tipoArmazenamento !== "Não aplicável" && r.tipoArmazenamento !== "—" ? `<span class="badge neutral" title="Clique para filtrar por este armazenamento" style="font-size:10.5px;padding:1px 6px;cursor:pointer;border:1px solid var(--border);" onclick="quickFilterInv('armazenamento', '${r.tipoArmazenamento.replace(/'/g, "\\'")}')">${r.tipoArmazenamento}</span>` : (r.armazenamento && r.armazenamento !== "Não aplicável" && r.armazenamento !== "—" ? `<span class="badge neutral" title="Clique para filtrar por este armazenamento" style="font-size:10.5px;padding:1px 6px;cursor:pointer;border:1px solid var(--border);" onclick="quickFilterInv('armazenamento', '${r.armazenamento.replace(/'/g, "\\'")}')">${r.armazenamento}</span>` : '');

    return `<tr>
      <td><strong>${r.patrimonio}</strong></td>
      <td>${r.equipamento}</td>
      <td>${r.setor}${SECRETARIAS_SIGLAS[r.setor] ? ` <span class="badge neutral" style="font-size:10.5px;padding:1px 6px;margin-left:4px;font-weight:700;">${SECRETARIAS_SIGLAS[r.setor]}</span>` : ''}</td>
      <td>${r.usuario}</td>
      <td>
        <div style="font-weight:600;font-size:12.5px;color:var(--text);">${r.especificacoes}</div>
        ${(ramBadge || armBadge) ? `<div style="display:flex;gap:4px;margin-top:4px;flex-wrap:wrap;">${ramBadge} ${armBadge}</div>` : ''}
      </td>
      <td>${badge(r.status)}</td>
      <td class="cell-actions">
        <button class="row-btn" data-mod-pecas="${idx}" title="Registrar modificação de peças neste equipamento" style="color:var(--green-700);margin-right:2px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
        </button>
        ${moreDotsBtn('inventario', idx)}
      </td>
    </tr>`;
  }).join('');
  initTableDragScroll();
}

