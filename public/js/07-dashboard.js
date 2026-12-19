/* =====================================================
   GRÁFICO DE PIZZA D3.JS & STATUS DO INVENTÁRIO NO DASHBOARD
===================================================== */
const SECTOR_COLORS = [
  "#4A1450",
  "#6E1E6A",
  "#6B8E6E",
  "#E4561B",
  "#C88A4B",
  "#9A4636",
  "#5B7065",
  "#7E8271",
  "#3E54AC",
  "#8B5E3C"
];

function renderDashInventoryChart(){
  const totalInv = inventario.length || 1;
  const countAtivo = inventario.filter(i=>i.status==="Em uso" || i.status==="Ativo").length;
  const countManut = inventario.filter(i=>i.status==="Manutenção").length;
  const countInat = inventario.filter(i=>i.status==="Inativo").length;

  const pctAtivo = Math.round((countAtivo / totalInv) * 100);
  const pctManut = Math.round((countManut / totalInv) * 100);
  const pctInat = Math.round((countInat / totalInv) * 100);

  const barG = document.getElementById('dashBarGreen');
  const barO = document.getElementById('dashBarOrange');
  const barR = document.getElementById('dashBarRed');
  if(barG){
    barG.style.width = `${pctAtivo}%`;
    document.getElementById('dashValGreen').textContent = `${countAtivo} (${pctAtivo}%)`;
  }
  if(barO){
    barO.style.width = `${pctManut}%`;
    document.getElementById('dashValOrange').textContent = `${countManut} (${pctManut}%)`;
  }
  if(barR){
    barR.style.width = `${pctInat}%`;
    document.getElementById('dashValRed').textContent = `${countInat} (${pctInat}%)`;
  }

  const filterEl = document.getElementById('dash-pie-status-filter');
  const statusFilter = filterEl ? filterEl.value : "";

  const filteredInv = inventario.filter(item=>{
    if(!statusFilter) return true;
    if(statusFilter === "Ativo") return item.status === "Em uso" || item.status === "Ativo";
    return item.status === statusFilter;
  });

  const sectorMap = new Map();
  inventario.forEach(item=>{
    if(!sectorMap.has(item.setor)){
      sectorMap.set(item.setor, {setor: item.setor, count: 0, ativos: 0, manutencao: 0, inativos: 0});
    }
    const entry = sectorMap.get(item.setor);
    if(item.status === "Em uso" || item.status === "Ativo") entry.ativos++;
    else if(item.status === "Manutenção") entry.manutencao++;
    else if(item.status === "Inativo") entry.inativos++;
  });

  filteredInv.forEach(item=>{
    const entry = sectorMap.get(item.setor);
    if(entry) entry.count++;
  });

  const dataset = Array.from(sectorMap.values())
    .filter(d=>d.count > 0)
    .sort((a,b)=>b.count - a.count);

  const totalFiltered = filteredInv.length;
  const centerNumEl = document.getElementById('dashPieCenterNum');
  const centerLblEl = document.getElementById('dashPieCenterLabel');
  if(centerNumEl) centerNumEl.textContent = totalFiltered;
  if(centerLblEl){
    centerLblEl.textContent = statusFilter
      ? `Status: ${statusFilter === 'Ativo' ? 'Em uso / Ativo' : statusFilter}`
      : 'Total de equipamentos';
  }

  const chartContainer = document.getElementById('dashSectorPieChart');
  const legendContainer = document.getElementById('dashSectorPieLegend');
  if(!chartContainer || !legendContainer) return;

  chartContainer.innerHTML = "";
  if(!dataset.length){
    chartContainer.innerHTML = `<div class="empty-state" style="padding:30px 10px;">Sem equipamentos para este status.</div>`;
    legendContainer.innerHTML = `<div class="empty-state" style="grid-column:1/-1;padding:24px;">Nenhum setor possui equipamentos com o filtro selecionado.</div>`;
    return;
  }

  let tooltip = document.getElementById('dashPieTooltip');
  if(!tooltip){
    tooltip = document.createElement('div');
    tooltip.id = 'dashPieTooltip';
    tooltip.className = 'pie-tooltip';
    document.body.appendChild(tooltip);
  }

  const colorScale = (idx)=>SECTOR_COLORS[idx % SECTOR_COLORS.length];

  if(typeof window.d3 !== "undefined"){
    const width = 248;
    const height = 248;
    const radius = Math.min(width, height) / 2 - 10;

    const svg = d3.select(chartContainer)
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${width / 2}, ${height / 2})`);

    const pie = d3.pie()
      .value(d => d.count)
      .sort(null)
      .padAngle(0.02);

    const arc = d3.arc()
      .innerRadius(radius * 0.54)
      .outerRadius(radius)
      .cornerRadius(4);

    const arcHover = d3.arc()
      .innerRadius(radius * 0.54)
      .outerRadius(radius + 7)
      .cornerRadius(4);

    const labelArc = d3.arc()
      .innerRadius(radius * 0.77)
      .outerRadius(radius * 0.77);

    const arcs = svg.selectAll(".pie-slice")
      .data(pie(dataset))
      .enter()
      .append("g")
      .attr("class", "pie-slice")
      .style("cursor", "pointer");

    arcs.append("path")
      .attr("d", arc)
      .attr("fill", (d, i) => colorScale(i))
      .attr("stroke", "#FFFFFF")
      .attr("stroke-width", 2)
      .attr("data-slice-idx", (d, i) => i)
      .on("mouseenter", function(event, d){
        const idx = dataset.indexOf(d.data);
        d3.select(this)
          .transition()
          .duration(160)
          .attr("d", arcHover);

        const pct = ((d.data.count / totalFiltered) * 100).toFixed(1).replace('.0','');
        if(centerNumEl) centerNumEl.textContent = `${d.data.count}`;
        if(centerLblEl) centerLblEl.textContent = `${d.data.setor} (${pct}%)`;

        legendContainer.querySelectorAll('.pie-legend-item').forEach((el, i)=>{
          el.classList.toggle('active', i === idx);
        });

        tooltip.innerHTML = `
          <div class="pie-tooltip-title">
            <span>${d.data.setor}</span>
            <span>${pct}%</span>
          </div>
          <div class="pie-tooltip-row"><span>Equipamentos no filtro:</span><strong>${d.data.count}</strong></div>
          <div class="pie-tooltip-row"><span>Em uso / Ativos:</span><strong>${d.data.ativos}</strong></div>
          <div class="pie-tooltip-row"><span>Em manutenção:</span><strong>${d.data.manutencao}</strong></div>
          <div class="pie-tooltip-row"><span>Inativos:</span><strong>${d.data.inativos}</strong></div>
        `;
        tooltip.style.opacity = "1";
      })
      .on("mousemove", function(event){
        tooltip.style.left = (event.clientX + 14) + "px";
        tooltip.style.top = (event.clientY - 18) + "px";
      })
      .on("mouseleave", function(){
        d3.select(this)
          .transition()
          .duration(160)
          .attr("d", arc);

        if(centerNumEl) centerNumEl.textContent = totalFiltered;
        if(centerLblEl){
          centerLblEl.textContent = statusFilter
            ? `Status: ${statusFilter === 'Ativo' ? 'Em uso / Ativo' : statusFilter}`
            : 'Total de equipamentos';
        }
        legendContainer.querySelectorAll('.pie-legend-item').forEach(el=>el.classList.remove('active'));
        tooltip.style.opacity = "0";
      })
      .on("click", function(event, d){
        tooltip.style.opacity = "0";
        state.inv.setor = d.data.setor;
        const sel = document.getElementById('inv-filter-setor');
        if(sel) sel.value = d.data.setor;
        renderInventario();
        switchView('inventario');
        showToast(`Filtrando inventário: ${d.data.setor}`);
      });

    arcs.append("text")
      .attr("transform", d => `translate(${labelArc.centroid(d)})`)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .style("fill", "#FFFFFF")
      .style("font-size", "11px")
      .style("font-weight", "600")
      .style("pointer-events", "none")
      .text(d => {
        const pct = Math.round((d.data.count / totalFiltered) * 100);
        return pct >= 9 ? `${pct}%` : "";
      });
  }

  legendContainer.innerHTML = dataset.map((d, idx)=>{
    const pct = ((d.count / totalFiltered) * 100).toFixed(1).replace('.0','');
    const color = colorScale(idx);
    const detailTitle = `${d.setor}: ${d.count} equipamento(s) (${pct}%) — ${d.ativos} ativo(s)${d.manutencao ? `, ${d.manutencao} em manutenção` : ''}${d.inativos ? `, ${d.inativos} inativo(s)` : ''}`;
    return `
      <div class="pie-legend-item" data-pie-sector="${d.setor}" data-pie-idx="${idx}" title="${detailTitle}">
        <div class="pie-legend-left">
          <span class="pie-legend-swatch" style="background:${color}"></span>
          <span class="pie-legend-name" title="${d.setor}">${d.setor}</span>
        </div>
        <div class="pie-legend-right">
          <span class="pie-legend-count">${d.count}</span>
          <span class="pie-legend-pct">${pct}%</span>
        </div>
      </div>
    `;
  }).join('');

  legendContainer.querySelectorAll('.pie-legend-item').forEach(item=>{
    const idx = Number(item.dataset.pieIdx);
    const d = dataset[idx];
    item.addEventListener('mouseenter', ()=>{
      item.classList.add('active');
      const pct = ((d.count / totalFiltered) * 100).toFixed(1).replace('.0','');
      if(centerNumEl) centerNumEl.textContent = `${d.count}`;
      if(centerLblEl) centerLblEl.textContent = `${d.setor} (${pct}%)`;
      if(typeof window.d3 !== "undefined"){
        const pathEl = chartContainer.querySelector(`path[data-slice-idx="${idx}"]`);
        if(pathEl){
          d3.select(pathEl).dispatch('mouseenter');
          tooltip.style.opacity = "0";
        }
      }
    });
    item.addEventListener('mouseleave', ()=>{
      item.classList.remove('active');
      if(typeof window.d3 !== "undefined"){
        const pathEl = chartContainer.querySelector(`path[data-slice-idx="${idx}"]`);
        if(pathEl) d3.select(pathEl).dispatch('mouseleave');
      }
    });
    item.addEventListener('click', ()=>{
      state.inv.setor = d.setor;
      const sel = document.getElementById('inv-filter-setor');
      if(sel) sel.value = d.setor;
      renderInventario();
      switchView('inventario');
      showToast(`Filtrando inventário: ${d.setor}`);
    });
  });
}

/* =====================================================
   ALERTAS NO DASHBOARD
===================================================== */
function renderKpisHardware(){
  const so = i => String(i.so || (String(i.observacoes||'').match(/SO: ([^|]*)/)||[])[1] || '');
  const por = (id, teste) => { const el = document.getElementById(id); if(el) el.textContent = inventario.filter(teste).length; };
  por('dashKpiSoHd', i => String(i.tipoArmazenamento||'').trim().toUpperCase()==='HD');
  por('dashKpiRamBaixa', i => { const gb = parseInt(i.ram,10); return gb>0 && gb<=4; });
  por('dashKpiWinAntigo', i => /^win(dows)?\s*(7|8|10)/i.test(so(i).trim()));
}

function renderDashAlerts(){
  renderKpisHardware();
  const kpiTotalAtivos = document.getElementById('dashKpiTotalAtivos');
  const kpiPecas = document.getElementById('dashKpiPecas') || document.getElementById('dashKpiAcessos');
  const kpiBackupsFalha = document.getElementById('dashKpiBackupsFalha');
  const kpiManutencao = document.getElementById('dashKpiManutencao');
  const kpiSecCount = document.getElementById('dashKpiSecCount');

  if(kpiTotalAtivos) kpiTotalAtivos.textContent = inventario.length;
  if(kpiPecas) kpiPecas.textContent = (typeof pecasAvulsas !== 'undefined' && Array.isArray(pecasAvulsas)) ? pecasAvulsas.length : 0;
  if(kpiBackupsFalha) kpiBackupsFalha.textContent = backups.filter(b=>b.status==='Falhou'||b.status==='Atrasado').length;
  if(kpiManutencao) kpiManutencao.textContent = inventario.filter(i=>i.status==='Manutenção').length;

  const distinctSecs = new Set(inventario.map(i=>i.setor).filter(Boolean));
  if(kpiSecCount) kpiSecCount.textContent = `${distinctSecs.size || SETORES.length} sec./órgãos`;

  const rows = backups.filter(b=>b.status==="Falhou"||b.status==="Atrasado"||b.riscoPerda==="Risco Alto");
  const tbody = document.getElementById('dashBackupAlerts');
  if(!tbody) return;
  if(!rows.length){
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state">Nenhuma pendência no momento.</div></td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map(r=>{
    const invItem = getInvByPatrimonio(r.patrimonio);
    const nomeEq = invItem ? `${r.patrimonio} — ${invItem.equipamento}` : r.patrimonio;
    const rawSetor = invItem ? invItem.setor : r.setor;
    const formattedSetor = formatSecretariaNome(rawSetor);
    const sigla = SECRETARIAS_SIGLAS[formattedSetor] || SECRETARIAS_SIGLAS[rawSetor];
    return `
      <tr>
        <td>${nomeEq}</td>
        <td>${formattedSetor}${sigla ? ` <span class="badge neutral" style="font-size:10.5px;padding:1px 6px;margin-left:4px;font-weight:700;">${sigla}</span>` : ''}</td>
        <td>${badge(r.riscoPerda)}</td>
        <td class="cell-muted">${r.ultimaExecucao}</td>
        <td>${badge(r.status)}</td>
      </tr>
    `;
  }).join('');
}



/* ---------- Cards do dashboard: clicar leva à página certa ---------- */
const RAPIDO_ROTULO = { hd:'Só HD', ram4:'4 GB de RAM ou menos', winAntigo:'Windows 7, 8 ou 10', manutencao:'Em manutenção' };

function soDoEquipamento(i){
  return String(i.so || (String(i.observacoes||'').match(/SO: ([^|]*)/)||[])[1] || '').trim();
}

function filtroRapidoOk(r, f){
  if(!f) return true;
  if(f === 'hd') return String(r.tipoArmazenamento||'').trim().toUpperCase() === 'HD';
  if(f === 'ram4'){ const gb = parseInt(r.ram,10); return gb > 0 && gb <= 4; }
  if(f === 'winAntigo') return /^win(dows)?\s*(7|8|10)/i.test(soDoEquipamento(r));
  if(f === 'manutencao') return r.status === 'Manutenção';
  return true;
}

function irParaPagina(view, filtro){
  if(view === 'inventario'){
    state.inv = { q:'', setor:'', status:'', ram:[], armazenamento:'', rapido: filtro || '' };
    const busca = document.getElementById('inv-search'); if(busca) busca.value = '';
    const setor = document.getElementById('inv-filter-setor'); if(setor) setor.value = '';
    const status = document.getElementById('inv-filter-status'); if(status) status.value = '';
    document.querySelectorAll('#inv-ram-options input').forEach(c => c.checked = false);
    const lbl = document.getElementById('inv-ram-btn-label'); if(lbl) lbl.textContent = 'RAM (info - DDR): Todas';
    const arm = document.getElementById('inv-filter-armazenamento'); if(arm) arm.value = '';
  }
  switchView(view);
  if(view === 'inventario') renderInventario();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', (e) => {
  const card = e.target.closest('[data-ir]');
  if(!card) return;
  irParaPagina(card.dataset.ir, card.dataset.filtro || '');
});
