/* ====================================================
   EVENTOS: cadastro / detalhes / edição / exclusão (delegação)
===================================================== */
document.body.addEventListener('click', e=>{
  if(!e.target.closest('.combo-wrap')){
    document.querySelectorAll('.combo-menu.open').forEach(m=>m.classList.remove('open'));
  }

  // Abrir edição de peça avulsa diretamente (garante alteração de quantidade segura no ato de editar, prevenindo miss clicks)
  const openEditPecaBtn = e.target.closest('[data-open-edit-peca]');
  if(openEditPecaBtn){
    const idx = Number(openEditPecaBtn.dataset.openEditPeca);
    openDrawer('pecas', idx);
    return;
  }

  // Filtragem por Botão de Categoria de Peças
  const pecasCatBtn = e.target.closest('.pecas-cat-btn');
  if(pecasCatBtn){
    const selectedCat = pecasCatBtn.dataset.pecasCat || "";
    state.pecas.cat = selectedCat;
    const catSelect = document.getElementById('pecas-filter-cat');
    if(catSelect) catSelect.value = selectedCat;
    renderPecas();
    return;
  }

  // Abrir movimentação com peça pré-selecionada
  const openMovBtn = e.target.closest('[data-open-mov-for]');
  if(openMovBtn){
    const idx = Number(openMovBtn.dataset.openMovFor);
    const item = pecasAvulsas[idx];
    openDrawer('movimentacao', null, {pecaNome: item ? item.nome : ''});
    return;
  }

  // Salto para visualização de peça
  const jumpPecaBtn = e.target.closest('[data-jump-peca]');
  if(jumpPecaBtn){
    const pecaIdx = Number(jumpPecaBtn.dataset.jumpPeca);
    switchView('pecas');
    openDetails('pecas', pecaIdx);
    return;
  }

  // Alternar conclusão da observação
  const obsChk = e.target.closest('[data-obs-chk]');
  if(obsChk){
    const idx = Number(obsChk.dataset.obsChk);
    quickToggleObsComplete(idx);
    return;
  }

  // Transicionar status da observação
  const obsNextBtn = e.target.closest('[data-obs-next-status]');
  if(obsNextBtn){
    const idx = Number(obsNextBtn.dataset.obsIdx);
    const nextSt = obsNextBtn.dataset.obsNextStatus;
    quickChangeObsStatus(idx, nextSt);
    return;
  }

  // Filtro por tag rápida
  const obsTagBtn = e.target.closest('[data-obs-tag]');
  if(obsTagBtn){
    const tag = obsTagBtn.dataset.obsTag;
    state.obs.tag = state.obs.tag === tag ? "" : tag;
    renderObservacoes();
    return;
  }

  // --- DELEGAÇÃO: SUB-ABA 1 (CHECKLIST / TAREFAS) ---
  const taskChk = e.target.closest('input[type="checkbox"][data-task-idx][data-item-idx]');
  if(taskChk){
    const taskIdx = Number(taskChk.dataset.taskIdx);
    const itemIdx = Number(taskChk.dataset.itemIdx);
    quickToggleTaskItem(taskIdx, itemIdx);
    return;
  }

  const taskToggleAllBtn = e.target.closest('[data-task-toggle-all]');
  if(taskToggleAllBtn){
    const taskIdx = Number(taskToggleAllBtn.dataset.taskToggleAll);
    quickToggleTaskAll(taskIdx);
    return;
  }

  const taskAddBtn = e.target.closest('[data-task-add-btn]');
  if(taskAddBtn){
    const taskIdx = Number(taskAddBtn.dataset.taskAddBtn);
    const inputEl = document.querySelector(`.task-quick-item-input[data-task-input-idx="${taskIdx}"]`);
    if(inputEl){
      quickAddTaskItem(taskIdx, inputEl.value);
      inputEl.value = "";
    }
    return;
  }

  const editTaskBtn = e.target.closest('[data-edit-task]');
  if(editTaskBtn){
    const taskIdx = Number(editTaskBtn.dataset.editTask);
    openDrawer('tarefas', taskIdx);
    return;
  }

  const delTaskBtn = e.target.closest('[data-del-task]');
  if(delTaskBtn){
    const taskIdx = Number(delTaskBtn.dataset.delTask);
    deleteTask(taskIdx);
    return;
  }

  // --- DELEGAÇÃO: SUB-ABA 2 (BLOCO DE NOTAS) ---
  const notesFolderBtn = e.target.closest('[data-notes-folder]');
  if(notesFolderBtn){
    state.obs.notas.pasta = notesFolderBtn.dataset.notesFolder;
    renderSubtabNotas();
    return;
  }

  const notesTagBtn = e.target.closest('[data-notes-tag]');
  if(notesTagBtn){
    const tag = notesTagBtn.dataset.notesTag;
    state.obs.notas.tag = state.obs.notas.tag === tag ? "" : tag;
    renderSubtabNotas();
    return;
  }

  const notePinBtn = e.target.closest('[data-note-pin]');
  if(notePinBtn){
    const noteIdx = Number(notePinBtn.dataset.notePin);
    quickToggleNotePin(noteIdx);
    return;
  }

  const noteCopyBtn = e.target.closest('[data-note-copy]');
  if(noteCopyBtn){
    const noteIdx = Number(noteCopyBtn.dataset.noteCopy);
    copyNoteContent(noteIdx);
    return;
  }

  const editNoteBtn = e.target.closest('[data-edit-note]');
  if(editNoteBtn){
    const noteIdx = Number(editNoteBtn.dataset.editNote);
    openDrawer('bloco_notas', noteIdx);
    return;
  }

  const delNoteBtn = e.target.closest('[data-del-note]');
  if(delNoteBtn){
    const noteIdx = Number(delNoteBtn.dataset.delNote);
    deleteNote(noteIdx);
    return;
  }

  const splitNoteItem = e.target.closest('[data-split-select-note]');
  if(splitNoteItem){
    state.obs.notas.activeNoteId = splitNoteItem.dataset.splitSelectNote;
    renderSubtabNotas();
    return;
  }

  // --- DELEGAÇÃO: SUB-ABA 3 (ANOTAÇÕES SECRETARIA) ---
  const selectSecCard = e.target.closest('[data-select-sec]');
  if(selectSecCard){
    state.obs.secretarias.selectedSec = selectSecCard.dataset.selectSec;
    renderSubtabSecretarias();
    return;
  }

  const newSecNoteBtn = e.target.closest('[data-new-sec-note]');
  if(newSecNoteBtn){
    const sec = newSecNoteBtn.dataset.newSecNote || state.obs.secretarias.selectedSec;
    openDrawer('secretarias_notas', null, {secretaria: sec});
    return;
  }

  const editSecNoteBtn = e.target.closest('[data-edit-sec-note]');
  if(editSecNoteBtn){
    const secNoteIdx = Number(editSecNoteBtn.dataset.editSecNote);
    openDrawer('secretarias_notas', secNoteIdx);
    return;
  }

  const delSecNoteBtn = e.target.closest('[data-del-sec-note]');
  if(delSecNoteBtn){
    const secNoteIdx = Number(delSecNoteBtn.dataset.delSecNote);
    deleteSecNote(secNoteIdx);
    return;
  }

  const newBtn = e.target.closest('[data-new]');
  if(newBtn){ openDrawer(newBtn.dataset.new, null); return; }

  const detailsBtn = e.target.closest('[data-details]');
  if(detailsBtn){ openDetails(detailsBtn.dataset.details, Number(detailsBtn.dataset.idx)); return; }

  const jumpBkpBtn = e.target.closest('[data-jump-backup]');
  if(jumpBkpBtn){
    const bkpIdx = Number(jumpBkpBtn.dataset.jumpBackup);
    switchView('backups');
    openDetails('backups', bkpIdx);
    return;
  }

  const createBkpForBtn = e.target.closest('[data-create-backup-for]');
  if(createBkpForBtn){
    const pat = createBkpForBtn.dataset.createBackupFor;
    const invItem = getInvByPatrimonio(pat);
    switchView('backups');
    openDrawer('backups', null, {patrimonio: pat, setor: invItem ? invItem.setor : ""});
    return;
  }

  const jumpInvBtn = e.target.closest('[data-jump-inventario]');
  if(jumpInvBtn){
    const invIdx = Number(jumpInvBtn.dataset.jumpInventario);
    switchView('inventario');
    openDetails('inventario', invIdx);
    return;
  }

  // Modificação de Peças: Linha da tabela de inventário
  const modPecasBtn = e.target.closest('[data-mod-pecas]');
  if(modPecasBtn){
    const idx = Number(modPecasBtn.dataset.modPecas);
    openModificacaoDrawer(idx);
    return;
  }

  // Modificação de Peças: Botão no drawer de detalhes ou cards
  const openModForBtn = e.target.closest('[data-open-mod-for]');
  if(openModForBtn){
    const idx = Number(openModForBtn.dataset.openModFor);
    openModificacaoDrawer(idx);
    return;
  }

  // Modificação de Peças: Botão no rodapé do drawer
  const drawerModPecasBtn = e.target.closest('[data-drawer-mod-pecas]');
  if(drawerModPecasBtn){
    const idx = Number(drawerModPecasBtn.dataset.drawerModPecas);
    openModificacaoDrawer(idx);
    return;
  }

  // Modificação de Peças: Exclusão de registro individual de histórico
  const delModHistBtn = e.target.closest('[data-del-mod-history]');
  if(delModHistBtn){
    e.preventDefault();
    e.stopPropagation();
    const raw = delModHistBtn.dataset.delModHistory || delModHistBtn.getAttribute('data-del-mod-history') || "";
    const parts = raw.split(':');
    const eqIdxStr = parts[0];
    const mId = parts[1];
    const modIdx = parts[2];
    deleteModificacaoRecord(eqIdxStr, mId, modIdx);
    return;
  }

  const drawerEditBtn = e.target.closest('[data-drawer-edit]');
  if(drawerEditBtn){
    if(drawerState.module !== null && drawerState.idx !== null){
      openDrawer(drawerState.module, drawerState.idx);
    }
    return;
  }

  const drawerDelBtn = e.target.closest('[data-drawer-del]');
  if(drawerDelBtn){
    const {module, idx} = drawerState;
    if(module !== null && idx !== null){
      const cfg = FORMS[module];
      cfg.data().splice(idx,1);
      saveAppState();
      cfg.render();
      renderDashAlerts();
      renderRelatorio();
      closeDrawer();
      showToast("Registro excluído");
    }
    return;
  }

  const drawerCancelBtn = e.target.closest('[data-drawer-cancel]');
  if(drawerCancelBtn){
    if(drawerState.mode === "edit" && drawerState.module !== null && drawerState.idx !== null){
      openDetails(drawerState.module, drawerState.idx);
    }else{
      closeDrawer();
    }
    return;
  }

  const drawerSaveBtn = e.target.closest('[data-drawer-save]');
  if(drawerSaveBtn){ saveDrawer(); return; }
});

document.getElementById('drawerClose').addEventListener('click', closeDrawer);
document.getElementById('drawerOverlay').addEventListener('click', closeDrawer);
document.getElementById('inv-btn-registrar-mod')?.addEventListener('click', ()=>openModificacaoDrawer(null));

/* =====================================================
   INICIALIZAÇÃO
===================================================== */
fillSelect(document.getElementById('inv-filter-setor'), SETORES, "Todos os setores");
fillSelect(document.getElementById('inv-filter-status'), ["Em uso","Ativo","Manutenção","Inativo"], "Todos os status");
populateInvSpecFilters();

fillSelect(document.getElementById('pecas-filter-cat'), PECAS_CATEGORIAS, "Todas as categorias");
fillSelect(document.getElementById('pecas-filter-estado'), PECAS_ESTADOS, "Todos os estados");

  const usrSetorEl = document.getElementById('usr-filter-setor');
  if(usrSetorEl) fillSelect(usrSetorEl, SETORES, "Todos os setores");
  const usrSitEl = document.getElementById('usr-filter-situacao');
  if(usrSitEl) fillSelect(usrSitEl, ["Ativo","Suspenso","Pendente","Revogado"], "Todas as situações");

  fillSelect(document.getElementById('bkp-filter-setor'), SETORES, "Todos os setores");
  fillSelect(document.getElementById('bkp-filter-risco'), ["Risco Alto","Risco Médio","Risco Baixo"], "Todos os riscos");
  fillSelect(document.getElementById('bkp-filter-status'), ["Concluído","Atrasado","Falhou"], "Todos os status");

  fillSelect(document.getElementById('chk-filter-setor'), SETORES, "Todos os setores");

  fillSelect(document.getElementById('rep-filter-setor'), SETORES, "Todos os setores");
  populateRamReportFilter();
  fillSelect(document.getElementById('rep-filter-risco'), ["Risco Alto","Risco Médio","Risco Baixo"], "Todos os riscos");
  fillSelect(document.getElementById('rep-filter-pecas-cat'), PECAS_CATEGORIAS, "Todas as categorias");

  renderInventario();
  renderPecas();
  renderUsuarios();
  renderBackups();
  renderObservacoes();
  renderDashAlerts();
  renderDashInventoryChart();
  renderRelatorio();
  initTableDragScroll();

