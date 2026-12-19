/* =====================================================
   MENU LATERAL RETRÁTIL / COLLAPSIBLE SIDEBAR
===================================================== */
function initCollapsibleSidebar(){
  const sidebar = document.getElementById('appSidebar') || document.querySelector('.sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const topbarToggleBtn = document.getElementById('topbarToggleBtn');

  if(!sidebar) return;

  function updateSidebarToggleUI(isCollapsed){
    if(topbarToggleBtn){
      topbarToggleBtn.setAttribute('aria-expanded', !isCollapsed);
      topbarToggleBtn.title = isCollapsed ? "Expandir menu lateral (Ctrl+B)" : "Recolher menu lateral (Ctrl+B)";
    }
  }

  // Restaura preferência salva no localStorage
  try{
    const saved = localStorage.getItem('govti_sidebar_collapsed');
    if(saved === '1' && window.innerWidth > 720){
      sidebar.classList.add('collapsed');
      updateSidebarToggleUI(true);
    }
  }catch(e){}

  function toggleSidebar(forceState){
    const isMobile = window.innerWidth <= 720;
    if(isMobile){
      const willOpen = forceState !== undefined ? forceState : !sidebar.classList.contains('open');
      sidebar.classList.toggle('open', willOpen);
      if(backdrop) backdrop.classList.toggle('active', willOpen);
    } else {
      const willCollapse = forceState !== undefined ? forceState : !sidebar.classList.contains('collapsed');
      sidebar.classList.toggle('collapsed', willCollapse);
      updateSidebarToggleUI(willCollapse);
      try {
        localStorage.setItem('govti_sidebar_collapsed', willCollapse ? '1' : '0');
      } catch(e){}
      // Dispara redimensionamento para ajustar tabelas e gráficos
      setTimeout(()=>{
        window.dispatchEvent(new Event('resize'));
        if(typeof initTableDragScroll === 'function') initTableDragScroll();
      }, 230);
    }
  }

  topbarToggleBtn?.addEventListener('click', (e)=>{
    e.stopPropagation();
    toggleSidebar();
  });

  if(backdrop){
    backdrop.addEventListener('click', ()=>{
      sidebar.classList.remove('open');
      backdrop.classList.remove('active');
    });
  }

  // Fecha no mobile ao clicar em qualquer item
  document.querySelectorAll('.sidebar .nav-item').forEach(btn => {
    btn.addEventListener('click', ()=>{
      if(window.innerWidth <= 720 && sidebar.classList.contains('open')){
        sidebar.classList.remove('open');
        if(backdrop) backdrop.classList.remove('active');
      }
    });
  });

  // Atalho de teclado rápido: Ctrl + B (ou Cmd + B)
  document.addEventListener('keydown', (e)=>{
    if((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')){
      if(e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA'){
        e.preventDefault();
        toggleSidebar();
      }
    }
  });
}

initCollapsibleSidebar();

/* =====================================================
   EVENTOS: filtros
===================================================== */
document.getElementById('inv-search').addEventListener('input', e=>{state.inv.q=e.target.value; renderInventario();});
document.getElementById('inv-filter-setor').addEventListener('change', e=>{state.inv.setor=e.target.value; renderInventario();});
document.getElementById('inv-filter-status').addEventListener('change', e=>{state.inv.status=e.target.value; renderInventario();});
document.getElementById('inv-ram-btn')?.addEventListener('click', e=>{
  e.stopPropagation();
  document.getElementById('inv-ram-popover')?.classList.toggle('open');
});
document.addEventListener('click', e=>{
  const wrap = document.getElementById('inv-ram-multiselect');
  if(wrap && !wrap.contains(e.target)){
    document.getElementById('inv-ram-popover')?.classList.remove('open');
  }
});
document.getElementById('inv-ram-options')?.addEventListener('change', e=>{
  if(e.target && e.target.matches('[data-ram-checkbox]')){
    const checked = Array.from(document.querySelectorAll('#inv-ram-options [data-ram-checkbox]:checked')).map(cb=>cb.value);
    state.inv.ram = checked;
    updateRamBtnLabel();
    renderInventario();
  }
});
document.getElementById('inv-ram-clear-btn')?.addEventListener('click', e=>{
  e.stopPropagation();
  state.inv.ram = [];
  document.querySelectorAll('#inv-ram-options [data-ram-checkbox]').forEach(cb=>{ cb.checked = false; });
  updateRamBtnLabel();
  renderInventario();
});
document.getElementById('inv-ram-select-all-btn')?.addEventListener('click', e=>{
  e.stopPropagation();
  const all = [];
  document.querySelectorAll('#inv-ram-options [data-ram-checkbox]').forEach(cb=>{
    cb.checked = true;
    all.push(cb.value);
  });
  state.inv.ram = all;
  updateRamBtnLabel();
  renderInventario();
});
document.getElementById('inv-ram-close-btn')?.addEventListener('click', e=>{
  e.stopPropagation();
  document.getElementById('inv-ram-popover')?.classList.remove('open');
});
document.getElementById('inv-filter-armazenamento')?.addEventListener('change', e=>{state.inv.armazenamento=e.target.value; renderInventario();});
document.getElementById('inv-btn-clear-filters')?.addEventListener('click', clearInventarioFilters);

document.getElementById('usr-search')?.addEventListener('input', e=>{state.usr.q=e.target.value; renderUsuarios();});
document.getElementById('usr-filter-setor')?.addEventListener('change', e=>{state.usr.setor=e.target.value; renderUsuarios();});
document.getElementById('usr-filter-situacao')?.addEventListener('change', e=>{state.usr.situacao=e.target.value; renderUsuarios();});

document.getElementById('bkp-search').addEventListener('input', e=>{state.bkp.q=e.target.value; renderBackups();});
document.getElementById('bkp-filter-setor').addEventListener('change', e=>{state.bkp.setor=e.target.value; renderBackups();});
document.getElementById('bkp-filter-risco').addEventListener('change', e=>{state.bkp.risco=e.target.value; renderBackups();});
document.getElementById('bkp-filter-status').addEventListener('change', e=>{state.bkp.status=e.target.value; renderBackups();});
document.getElementById('dash-pie-status-filter').addEventListener('change', renderDashInventoryChart);

// Eventos de Filtro: Peças
document.getElementById('pecas-search')?.addEventListener('input', e=>{state.pecas.q=e.target.value; renderPecas();});
document.getElementById('pecas-filter-cat')?.addEventListener('change', e=>{state.pecas.cat=e.target.value; renderPecas();});
document.getElementById('pecas-filter-estado')?.addEventListener('change', e=>{state.pecas.estado=e.target.value; renderPecas();});
document.getElementById('pecas-filter-estoque')?.addEventListener('change', e=>{state.pecas.estoque=e.target.value; renderPecas();});
document.getElementById('pecas-btn-mov')?.addEventListener('click', ()=>{openDrawer('movimentacao', null);});

document.getElementById('pecas-view-table-btn')?.addEventListener('click', ()=>{
  state.pecas.view = 'table';
  document.getElementById('pecas-view-table-btn')?.classList.add('active');
  document.getElementById('pecas-view-cards-btn')?.classList.remove('active');
  renderPecas();
});
document.getElementById('pecas-view-cards-btn')?.addEventListener('click', ()=>{
  state.pecas.view = 'cards';
  document.getElementById('pecas-view-cards-btn')?.classList.add('active');
  document.getElementById('pecas-view-table-btn')?.classList.remove('active');
  renderPecas();
});

// =====================================================
// Eventos: Central de Observações e Anotações (3 Abas)
// =====================================================

// Navegação entre as 3 Abas
document.querySelectorAll('.obs-tab-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    state.obs.activeSubtab = btn.dataset.subtab;
    renderObservacoes();
  });
});

// Botão de Ação Primária do Topo
document.getElementById('obs-primary-action-btn')?.addEventListener('click', ()=>{
  const sub = state.obs.activeSubtab || 'checklist';
  if(sub === 'checklist'){
    openDrawer('tarefas', null);
  } else if(sub === 'notas'){
    openDrawer('bloco_notas', null, {pasta: state.obs.notas.pasta || 'Procedimentos & Tutoriais'});
  } else if(sub === 'secretarias'){
    openDrawer('secretarias_notas', null, {secretaria: state.obs.secretarias.selectedSec || 'Sec. de Administração'});
  }
});

// Botão de Modelos de Rotina Prontos
document.getElementById('btn-routine-templates')?.addEventListener('click', openRoutineTemplatesModal);

// Filtros da Sub-aba 1: Checklist / Tarefas Realizadas
document.getElementById('chk-search')?.addEventListener('input', e=>{ state.obs.checklist.q = e.target.value; renderSubtabChecklist(); });
document.getElementById('chk-filter-tipo')?.addEventListener('change', e=>{ state.obs.checklist.tipo = e.target.value; renderSubtabChecklist(); });
document.getElementById('chk-filter-setor')?.addEventListener('change', e=>{ state.obs.checklist.setor = e.target.value; renderSubtabChecklist(); });
document.getElementById('chk-filter-status')?.addEventListener('change', e=>{ state.obs.checklist.status = e.target.value; renderSubtabChecklist(); });

// Filtros da Sub-aba 2: Bloco de Notas Organizado
document.getElementById('notas-search')?.addEventListener('input', e=>{ state.obs.notas.q = e.target.value; renderSubtabNotas(); });
document.getElementById('notas-sort-select')?.addEventListener('change', e=>{ state.obs.notas.sort = e.target.value; renderSubtabNotas(); });
document.getElementById('notas-mode-cards-btn')?.addEventListener('click', ()=>{
  state.obs.notas.viewMode = 'cards';
  renderSubtabNotas();
});
document.getElementById('notas-mode-split-btn')?.addEventListener('click', ()=>{
  state.obs.notas.viewMode = 'split';
  renderSubtabNotas();
});

// Tecla Enter no input rápido de item do checklist
document.body.addEventListener('keydown', e=>{
  if(e.key === 'Enter' && e.target.classList.contains('task-quick-item-input')){
    const taskIdx = Number(e.target.dataset.taskInputIdx);
    quickAddTaskItem(taskIdx, e.target.value);
    e.target.value = "";
  }
});

// Eventos de Filtro do Relatório: RAM Múltipla Escolha e Armazenamento
document.getElementById('rep-ram-btn')?.addEventListener('click', e=>{
  e.stopPropagation();
  document.getElementById('rep-ram-popover')?.classList.toggle('open');
});
document.addEventListener('click', e=>{
  const wrap = document.getElementById('rep-ram-multiselect');
  if(wrap && !wrap.contains(e.target)){
    document.getElementById('rep-ram-popover')?.classList.remove('open');
  }
});
document.getElementById('rep-ram-options')?.addEventListener('change', e=>{
  if(e.target && e.target.matches('[data-rep-ram-checkbox]')){
    const checked = Array.from(document.querySelectorAll('#rep-ram-options [data-rep-ram-checkbox]:checked')).map(cb=>cb.value);
    state.rep.ram = checked;
    updateReportRamBtnLabel();
    renderRelatorio();
  }
});
document.getElementById('rep-ram-clear-btn')?.addEventListener('click', e=>{
  e.stopPropagation();
  state.rep.ram = [];
  document.querySelectorAll('#rep-ram-options [data-rep-ram-checkbox]').forEach(cb=>{ cb.checked = false; });
  updateReportRamBtnLabel();
  renderRelatorio();
});
document.getElementById('rep-ram-select-all-btn')?.addEventListener('click', e=>{
  e.stopPropagation();
  const all = [];
  document.querySelectorAll('#rep-ram-options [data-rep-ram-checkbox]').forEach(cb=>{
    cb.checked = true;
    all.push(cb.value);
  });
  state.rep.ram = all;
  updateReportRamBtnLabel();
  renderRelatorio();
});
document.getElementById('rep-ram-close-btn')?.addEventListener('click', e=>{
  e.stopPropagation();
  document.getElementById('rep-ram-popover')?.classList.remove('open');
});
document.getElementById('rep-filter-armazenamento')?.addEventListener('change', e=>{
  state.rep.armazenamento = e.target.value;
  renderRelatorio();
});
document.getElementById('rep-filter-status')?.addEventListener('change', e=>{
  state.rep.status = e.target.value;
  renderRelatorio();
});
document.getElementById('rep-btn-clear-filters')?.addEventListener('click', clearReportFilters);
document.getElementById('rep-chk-select-all')?.addEventListener('click', ()=>{
  ['rep-chk-inv','rep-chk-pecas','rep-chk-mov','rep-chk-bkp','rep-chk-quadro-obs','rep-chk-obs','rep-chk-notas'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.checked = true;
  });
  renderRelatorio();
});
document.getElementById('rep-chk-clear-all')?.addEventListener('click', ()=>{
  ['rep-chk-inv','rep-chk-pecas','rep-chk-mov','rep-chk-bkp','rep-chk-quadro-obs','rep-chk-obs','rep-chk-notas'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.checked = false;
  });
  renderRelatorio();
});

['rep-date-start','rep-date-end','rep-filter-setor','rep-filter-armazenamento','rep-filter-status','rep-filter-risco','rep-filter-pecas-cat','rep-chk-inv','rep-chk-pecas','rep-chk-mov','rep-chk-bkp','rep-chk-obs','rep-chk-quadro-obs','rep-chk-notas','rep-pdf-orient'].forEach(id=>{
  document.getElementById(id)?.addEventListener('change', renderRelatorio);
});
['rep-head-orgao','rep-head-setor','rep-head-info','rep-head-titulo','rep-foot-resp','rep-foot-texto'].forEach(id=>{
  document.getElementById(id)?.addEventListener('input', renderRelatorio);
});
document.getElementById('rep-btn-pdf')?.addEventListener('click', exportRelatorioPDF);
document.getElementById('rep-btn-print')?.addEventListener('click', ()=>window.print());
document.getElementById('rep-btn-csv')?.addEventListener('click', exportRelatorioCSV);

document.querySelectorAll('[data-rep-preset]').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('[data-rep-preset]').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const p = btn.dataset.repPreset;
    const sEl = document.getElementById('rep-date-start');
    const eEl = document.getElementById('rep-date-end');
    if(p === "30d"){ sEl.value = "2026-08-01"; eEl.value = "2026-08-31"; }
    else if(p === "semestre"){ sEl.value = "2026-07-01"; eEl.value = "2026-12-31"; }
    else if(p === "ano"){ sEl.value = "2026-01-01"; eEl.value = "2026-12-31"; }
    else { sEl.value = "2025-01-01"; eEl.value = "2026-12-31"; }
    renderRelatorio();
  });
});

