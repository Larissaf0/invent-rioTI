/* =====================================================
   RENDER: PEÇAS AVULSAS ARMAZENADAS (SEM TOMBAMENTO)
===================================================== */
function quickAdjustPecaStock(idx, delta){
  const item = pecasAvulsas[idx];
  if(!item) return;
  const oldQtd = Number(item.quantidade) || 0;
  const newQtd = Math.max(0, oldQtd + delta);
  if(oldQtd === newQtd) return;
  item.quantidade = newQtd;
  if(!Array.isArray(item.movimentacoes)) item.movimentacoes = [];
  item.movimentacoes.unshift({
    data: new Date().toLocaleDateString('pt-BR'),
    tipo: delta > 0 ? "Entrada" : "Saída",
    qtd: Math.abs(delta),
    destino: delta > 0 ? "Ajuste rápido (+1 un)" : "Ajuste rápido (-1 un retirada)",
    responsavel: "Setor de TI"
  });
  saveAppState();
  renderPecas();
  showToast(`${item.nome}: estoque ${delta > 0 ? 'aumentado (+1)' : 'reduzido (-1)'} para ${newQtd}`);
}

function getPecaSpecDisplay(r){
  if(!r) return "—";
  const cat = String(r.categoria || "").trim();
  if(cat.toUpperCase().includes("RAM")){
    const ram = (r.quantidadeRam && r.quantidadeRam !== "—") ? r.quantidadeRam : "";
    const ddr = (r.tipoDdr && r.tipoDdr !== "—") ? r.tipoDdr : "";
    if(ram || ddr) return `${ram} ${ddr}`.trim();
    const m = (r.nome || "").match(/(\d+(?:GB|MB))\s*(DDR\d)?/i);
    if(m) return `${m[1]} ${m[2] || ''}`.trim();
    return "RAM";
  }
  if(cat.toLowerCase().includes("armazenamento")){
    if(r.tipoDisco && r.tipoDisco !== "—") return r.tipoDisco;
    if(r.tipoArmazenamento && r.tipoArmazenamento !== "—") return r.tipoArmazenamento;
    if((r.nome || "").toUpperCase().includes("SSD")) return "SSD";
    if((r.nome || "").toUpperCase().includes("HD")) return "HD";
    return "SSD / HD";
  }
  return "—";
}

function renderPecas(){
  const s = state.pecas;
  const totalTipos = pecasAvulsas.length;
  const totalUnidades = pecasAvulsas.reduce((acc, p)=>acc + (Number(p.quantidade)||0), 0);
  const totalAbaixoMin = pecasAvulsas.filter(p=>(Number(p.quantidade)||0) <= 2).length;
  const totalNovas = pecasAvulsas.filter(p=>p.estado === "Novo").length;

  const kpiTiposEl = document.getElementById('pecasKpiTipos');
  const kpiUnidEl = document.getElementById('pecasKpiUnidades');
  const kpiAbaixoEl = document.getElementById('pecasKpiAbaixoMin');
  const kpiNovasEl = document.getElementById('pecasKpiNovas');
  if(kpiTiposEl) kpiTiposEl.textContent = totalTipos;
  if(kpiUnidEl) kpiUnidEl.textContent = totalUnidades;
  if(kpiAbaixoEl){
    kpiAbaixoEl.textContent = totalAbaixoMin;
    kpiAbaixoEl.style.color = totalAbaixoMin > 0 ? 'var(--orange-700)' : 'var(--green-700)';
  }
  if(kpiNovasEl) kpiNovasEl.textContent = totalNovas;

  // Atualizar contadores das categorias de Peças
  const countAll = pecasAvulsas.length;
  const countRam = pecasAvulsas.filter(p=>p.categoria === "RAM").length;
  const countArm = pecasAvulsas.filter(p=>p.categoria === "Armazenamento (HDD/SSD)").length;
  const countFontes = pecasAvulsas.filter(p=>p.categoria === "Fontes").length;
  const countCabos = pecasAvulsas.filter(p=>p.categoria === "Cabos").length;
  const countOutros = pecasAvulsas.filter(p=>p.categoria === "Outros").length;

  const elCountAll = document.getElementById('pecas-cat-count-all');
  const elCountRam = document.getElementById('pecas-cat-count-ram');
  const elCountArm = document.getElementById('pecas-cat-count-armazenamento');
  const elCountFontes = document.getElementById('pecas-cat-count-fontes');
  const elCountCabos = document.getElementById('pecas-cat-count-cabos');
  const elCountOutros = document.getElementById('pecas-cat-count-outros');

  if(elCountAll) elCountAll.textContent = countAll;
  if(elCountRam) elCountRam.textContent = countRam;
  if(elCountArm) elCountArm.textContent = countArm;
  if(elCountFontes) elCountFontes.textContent = countFontes;
  if(elCountCabos) elCountCabos.textContent = countCabos;
  if(elCountOutros) elCountOutros.textContent = countOutros;

  // Atualizar botões de categoria ativos
  document.querySelectorAll('.pecas-cat-btn').forEach(btn=>{
    btn.classList.toggle('active', (btn.dataset.pecasCat || "") === (s.cat || ""));
  });

  const selectCatEl = document.getElementById('pecas-filter-cat');
  if(selectCatEl && selectCatEl.value !== (s.cat || "")){
    selectCatEl.value = s.cat || "";
  }

  const rows = pecasAvulsas.filter(r=>{
    const q = s.q.trim().toLowerCase();
    const spec = getPecaSpecDisplay(r).toLowerCase();
    const matchQ = !q || [r.nome, r.categoria, r.marcaModelo, r.localizacao, spec, r.observacoes].join(' ').toLowerCase().includes(q);
    const matchCat = !s.cat || r.categoria === s.cat;
    const matchEstado = !s.estado || r.estado === s.estado;
    const isBaixo = (Number(r.quantidade)||0) <= 2;
    const matchEstoque = !s.estoque || (s.estoque === "baixo" ? isBaixo : !isBaixo);
    return matchQ && matchCat && matchEstado && matchEstoque;
  });

  const countEl = document.getElementById('pecas-count');
  if(countEl) countEl.textContent = `${rows.length} de ${pecasAvulsas.length} itens`;

  const tbody = document.getElementById('pecas-tbody');
  const cardsContainer = document.getElementById('pecas-container-cards');
  const tableContainer = document.getElementById('pecas-container-table');

  const sigPecas = JSON.stringify([s.q, s.cat, s.estado, s.estoque, s.view]);
  const pagPecas = paginar('pecas', rows, sigPecas);
  montarPaginador('pecas', pagPecas, renderPecas, tableContainer ? tableContainer.parentElement : tbody.closest('table'));

  if(s.view === "cards"){
    if(tableContainer) tableContainer.style.display = "none";
    if(cardsContainer) cardsContainer.style.display = "grid";
  } else {
    if(tableContainer) tableContainer.style.display = "block";
    if(cardsContainer) cardsContainer.style.display = "none";
  }

  if(!rows.length){
    if(tbody) tbody.innerHTML = `<tr><td colspan="10"><div class="empty-state">Nenhuma peça avulsa encontrada para os filtros aplicados.</div></td></tr>`;
    if(cardsContainer) cardsContainer.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Nenhuma peça avulsa encontrada para os filtros aplicados.</div>`;
    return;
  }

  if(tbody){
    tbody.innerHTML = pagPecas.itens.map(r=>{
      const idx = pecasAvulsas.indexOf(r);
      const qtd = Number(r.quantidade)||0;
      const isCritical = qtd <= 0;
      const isLow = qtd <= 2;
      const stockBadge = isCritical
        ? `<span class="stock-badge critical">Esgotado (0)</span>`
        : (isLow
            ? `<span class="stock-badge low" title="Estoque baixo">${qtd} un (Baixo)</span>`
            : `<span class="stock-badge ok">${qtd} un</span>`);
      const specLabel = getPecaSpecDisplay(r);

      return `<tr>
        <td>
          <strong style="color:var(--ink);">${r.nome}</strong>
          <span style="display:block;font-size:11.5px;color:var(--ink-faint);margin-top:2px;">Reg.: ${r.dataEntrada || '—'} · ${r.origemFornecedor || '—'}</span>
        </td>
        <td><span class="badge neutral">${r.categoria}</span></td>
        <td class="cell-muted">${r.marcaModelo}</td>
        <td>${stockBadge}</td>
        <td>
          <span style="font-size:12.5px;font-weight:500;color:var(--ink);">${r.localizacao}</span>
        </td>
        <td>${badge(r.estado)}</td>
        <td>
          <span class="badge neutral" style="font-weight:600;">${specLabel}</span>
        </td>
        <td class="cell-actions" style="white-space:nowrap;">
          <div style="display:inline-flex;align-items:center;gap:6px;justify-content:flex-end;">
            <button class="btn btn-secondary btn-sm" data-open-edit-peca="${idx}" title="Editar quantidade em estoque e detalhes com segurança" style="padding:4px 9px;font-size:12px;gap:4px;display:inline-flex;align-items:center;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              <span>Editar</span>
            </button>
            <button class="btn btn-secondary btn-sm" data-open-mov-for="${idx}" title="Registrar movimentação de estoque desta peça" style="padding:4px 8px;font-size:12px;gap:4px;display:inline-flex;align-items:center;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 16 5 5 5-5"/><path d="M12 21V3"/></svg>
              <span>Movimentar</span>
            </button>
            <button class="row-btn" data-details="pecas" data-idx="${idx}" title="Ver detalhes completos e histórico">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
            </button>
          </div>
        </td>
      </tr>`;
    }).join('');
  }

  if(cardsContainer){
    cardsContainer.innerHTML = pagPecas.itens.map(r=>{
      const idx = pecasAvulsas.indexOf(r);
      const qtd = Number(r.quantidade)||0;
      const isCritical = qtd <= 0;
      const isLow = qtd <= 2;
      const stockBadge = isCritical
        ? `<span class="stock-badge critical">Esgotado (0)</span>`
        : (isLow
            ? `<span class="stock-badge low">${qtd} un (Baixo)</span>`
            : `<span class="stock-badge ok">${qtd} un</span>`);
      const specLabel = getPecaSpecDisplay(r);

      return `
        <div class="peca-card">
          <div class="peca-card-head">
            <div>
              <span class="peca-card-cat">${r.categoria}</span>
              <div class="peca-card-title">${r.nome}</div>
              <div class="peca-card-sub">${r.marcaModelo}</div>
            </div>
            ${badge(r.estado)}
          </div>

          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;">
              <span>Estoque atual: <strong>${qtd} un</strong></span>
              <span style="font-weight:600;color:var(--ink);">${specLabel !== '—' ? specLabel : ''}</span>
            </div>
          </div>

          <div class="peca-meta-row">
            <span>Localização:</span>
            <strong>${r.localizacao}</strong>
          </div>
          <div class="peca-meta-row" style="border-bottom:1px solid var(--surface-muted);">
            <span>Tipo / Especificação:</span>
            <span style="text-align:right;max-width:170px;font-weight:600;color:var(--ink);">${specLabel}</span>
          </div>

          <div class="peca-card-foot">
            <div style="display:flex;align-items:center;gap:6px;">
              ${stockBadge}
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <button class="btn btn-secondary" style="padding:5px 9px;font-size:12px;gap:4px;display:inline-flex;align-items:center;" data-open-edit-peca="${idx}" title="Editar quantidade e dados da peça com segurança">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Editar
              </button>
              <button class="btn btn-secondary" style="padding:5px 9px;font-size:12px;" data-open-mov-for="${idx}" title="Registrar movimentação detalhada">
                Movimentar
              </button>
              <button class="row-btn" data-details="pecas" data-idx="${idx}" title="Ver detalhes">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }
  initTableDragScroll();
}

/* =====================================================
   RENDER: USUÁRIOS E ACESSOS
===================================================== */
function renderUsuarios(){
  const tbody = document.getElementById('usr-tbody');
  if(!tbody) return;
  const s = state.usr || {q:"",setor:"",situacao:""};
  const rows = usuarios.filter(r=>{
    const q = (s.q || '').trim().toLowerCase();
    const matchQ = !q || [r.servidor,r.sistemas].join(' ').toLowerCase().includes(q);
    const matchSetor = !s.setor || r.setor === s.setor;
    const matchSituacao = !s.situacao || r.situacao === s.situacao;
    return matchQ && matchSetor && matchSituacao;
  });
  const countEl = document.getElementById('usr-count');
  if(countEl) countEl.textContent = `${rows.length} de ${usuarios.length} registros`;

  if(!rows.length){
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state">Nenhum registro encontrado para os filtros aplicados.</div></td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map(r=>{
    const idx = usuarios.indexOf(r);
    return `<tr>
      <td>${r.servidor}</td>
      <td>${r.setor}${SECRETARIAS_SIGLAS[r.setor] ? ` <span class="badge neutral" style="font-size:10.5px;padding:1px 6px;margin-left:4px;font-weight:700;">${SECRETARIAS_SIGLAS[r.setor]}</span>` : ''}</td>
      <td class="cell-muted">${r.computador}</td>
      <td class="cell-muted">${r.sistemas}</td>
      <td>${r.tipoAcesso}</td>
      <td>${badge(r.situacao)}</td>
      <td class="cell-actions">
        ${moreDotsBtn('usuarios', idx)}
      </td>
    </tr>`;
  }).join('');
  initTableDragScroll();
}

/* =====================================================
   RENDER: BACKUPS (interligado ao Inventário por equipamento)
===================================================== */
function renderBackups(){
  const s = state.bkp;
  const rows = backups.filter(r=>{
    const invItem = getInvByPatrimonio(r.patrimonio);
    const nomeEq = invItem ? invItem.equipamento : "";
    const setorEq = invItem ? invItem.setor : r.setor;
    const q = s.q.trim().toLowerCase();
    const matchQ = !q || [r.patrimonio, nomeEq, r.analiseNecessidade, r.local].join(' ').toLowerCase().includes(q);
    const matchSetor = !s.setor || setorEq === s.setor;
    const matchRisco = !s.risco || r.riscoPerda === s.risco;
    const matchStatus = !s.status || r.status === s.status;
    return matchQ && matchSetor && matchRisco && matchStatus;
  });
  const tbody = document.getElementById('bkp-tbody');
  document.getElementById('bkp-count').textContent = `${rows.length} de ${backups.length} equipamentos analisados`;

  if(!rows.length){
    tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state">Nenhuma rotina encontrada para os filtros aplicados.</div></td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map(r=>{
    const idx = backups.indexOf(r);
    const invItem = getInvByPatrimonio(r.patrimonio);
    const nomeEq = invItem ? invItem.equipamento : "Equipamento não encontrado";
    const setorEq = invItem ? invItem.setor : r.setor;
    return `<tr>
      <td>
        <span class="equip-cell-pat">${r.patrimonio}</span>
        <span class="equip-cell-name">${nomeEq}</span>
      </td>
      <td>${setorEq}${SECRETARIAS_SIGLAS[setorEq] ? ` <span class="badge neutral" style="font-size:10.5px;padding:1px 6px;margin-left:4px;font-weight:700;">${SECRETARIAS_SIGLAS[setorEq]}</span>` : ''}</td>
      <td class="cell-muted">${r.analiseNecessidade}</td>
      <td>${badge(r.riscoPerda)}</td>
      <td class="cell-muted">${r.local}</td>
      <td>${r.frequencia}</td>
      <td class="cell-muted">${r.ultimaExecucao}</td>
      <td>${badge(r.status)}</td>
      <td class="cell-actions">
        ${moreDotsBtn('backups', idx)}
      </td>
    </tr>`;
  }).join('');
  initTableDragScroll();
}

