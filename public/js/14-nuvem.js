/* =====================================================
   SISTEMA DE NUVEM & SINCRONIZAÇÃO AUTOMÁTICA
===================================================== */
function ajustarTituloUsuarios(){
  const est = isEstagiario();
  const t = document.getElementById('authModalTitulo');
  if(t) t.textContent = est ? 'Meu perfil' : 'Usuários e Acessos';
  const sub = document.getElementById('authModalSub');
  if(sub) sub.textContent = est ? 'Seus dados e sua sessão.' : 'Controle de usuários e permissões do sistema.';
  const lt = document.getElementById('authListTitulo');
  if(lt) lt.textContent = est ? 'Dados do usuário' : 'Membros da Equipe de TI';
  const ls = document.getElementById('authListSub');
  if(ls) ls.textContent = est ? 'Seu cadastro no sistema. Para alterar, fale com a administradora.' : 'Gerencie permissões, edite dados cadastrais ou remova usuários.';
}
function updateCloudStatsBadges(){
  const invCount = Array.isArray(inventario) ? inventario.length : 0;
  const pecasCount = Array.isArray(pecasAvulsas) ? pecasAvulsas.length : 0;
  const usrCount = Array.isArray(usuarios) ? usuarios.length : 0;
  const bkpCount = Array.isArray(backups) ? backups.length : 0;
  const obsCount = Array.isArray(observacoesCadastradas) ? observacoesCadastradas.length : 0;
  const tarCount = Array.isArray(tarefasRealizadas) ? tarefasRealizadas.length : 0;
  const opCount = Array.isArray(operadoresCadastrados) ? operadoresCadastrados.length : 0;

  const setT = (id, val) => { const el = document.getElementById(id); if(el) el.textContent = val; };
  setT('cloudStatInv', invCount);
  setT('cloudStatPecas', pecasCount);
  setT('cloudStatUsr', usrCount);
  setT('cloudStatOp', opCount);
  setT('cloudStatBkp', bkpCount);
  setT('cloudStatObs', obsCount);
  setT('cloudStatTar', tarCount);

  setT('cloudDrawerStatInv', invCount);
  setT('cloudDrawerStatPecas', pecasCount);
  setT('cloudDrawerStatUsr', usrCount);
  setT('cloudDrawerStatOp', opCount);
  setT('cloudDrawerStatBkp', bkpCount);
}

function renderCloudView(){
  updateCloudStatsBadges();
  if(!window.CloudSync) return;

  const status = window.CloudSync.status;
  const detailEl = document.getElementById('cloudLastSyncDetail');
  if(detailEl) detailEl.textContent = status.lastSyncedAt || 'Ainda não sincronizado';

  const badgeEl = document.getElementById('cloudSyncStateBadge');
  if(badgeEl){
    if(status.state === 'syncing'){
      badgeEl.className = 'badge orange';
      badgeEl.textContent = '🔄 Sincronizando...';
    } else if(status.state === 'error'){
      badgeEl.className = 'badge red';
      badgeEl.textContent = '⚠️ Erro de conexão';
    } else if(!status.autoSyncEnabled){
      badgeEl.className = 'badge neutral';
      badgeEl.textContent = '⏸️ Sincronização Pausada';
    } else {
      badgeEl.className = 'badge green';
      badgeEl.textContent = '🟢 Operação Normal';
    }
  }

  const tbody = document.getElementById('cloudLogsTableBody');
  if(tbody){
    const logs = status.logs || [];
    if(!logs.length){
      tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state">Nenhum evento registrado ainda.</div></td></tr>`;
    } else {
      tbody.innerHTML = logs.map(l => `
        <tr>
          <td><strong style="color:var(--ink);">${l.timestamp}</strong></td>
          <td><span class="badge ${l.tipo === 'auto' ? 'green' : (l.tipo === 'manual' ? 'orange' : 'neutral')}">${l.tipo.toUpperCase()}</span></td>
          <td>${l.totalItens || '--'} itens</td>
          <td class="cell-muted">${l.detalhes || 'Transação executada'}</td>
          <td><span class="badge ${l.status === 'sucesso' ? 'green' : 'red'}">${l.status === 'sucesso' ? 'Concluído' : 'Falha'}</span></td>
        </tr>
      `).join('');
    }
  }
}

function updateCloudSyncUI(status){
  const dotEl = document.getElementById('topbarCloudDot');
  const labelEl = document.getElementById('topbarCloudLabel');
  const timeEl = document.getElementById('topbarCloudTime');
  const iconEl = document.getElementById('topbarCloudIcon');

  const drawerBadge = document.getElementById('cloudDrawerStatusBadge');
  const drawerMsg = document.getElementById('cloudDrawerMessage');
  const drawerTime = document.getElementById('cloudDrawerLastTime');
  const drawerAutoToggle = document.getElementById('cloudDrawerAutoSyncToggle');
  const viewAutoToggle = document.getElementById('cloudAutoSyncToggleView');
  const viewAutoLabel = document.getElementById('cloudAutoSyncLabelView');

  if(drawerAutoToggle) drawerAutoToggle.checked = status ? status.autoSyncEnabled : true;
  if(viewAutoToggle) viewAutoToggle.checked = status ? status.autoSyncEnabled : true;
  if(viewAutoLabel) viewAutoLabel.textContent = (status && status.autoSyncEnabled) ? 'Automática: Ativada' : 'Automática: Pausada';

  // Se o usuário não estiver logado, a nuvem é mantida bloqueada e inacessível
  const isAuth = currentOperator && (!window.CloudSync || window.CloudSync.isUserAuthenticated());
  if(!isAuth){
    if(dotEl) dotEl.className = 'cloud-sync-dot paused';
    if(labelEl) labelEl.textContent = 'Nuvem: Acesso Restrito';
    if(timeEl) timeEl.textContent = 'Bloqueado';
    if(drawerBadge){ drawerBadge.className = 'badge neutral'; drawerBadge.textContent = '🔒 Aguardando Login'; }
    if(drawerMsg) drawerMsg.textContent = 'A nuvem está bloqueada. Faça login no sistema para liberar o acesso e sincronização.';
    updateCloudStatsBadges();
    renderCloudView();
    return;
  }

  if(drawerMsg) drawerMsg.textContent = status ? status.message : 'Pronto';
  if(drawerTime) drawerTime.textContent = (status && status.lastSyncedAt) ? status.lastSyncedAt : 'Não sincronizado ainda';

  if(!status){
    if(dotEl) dotEl.className = 'cloud-sync-dot online';
    if(labelEl) labelEl.textContent = 'Nuvem Conectada';
    return;
  }

  if(status.state === 'syncing'){
    if(dotEl) dotEl.className = 'cloud-sync-dot syncing';
    if(labelEl) labelEl.textContent = 'Nuvem Conectada';
    if(drawerBadge){ drawerBadge.className = 'badge orange'; drawerBadge.textContent = '🔄 Sincronizando...'; }
  } else if(status.state === 'error'){
    if(dotEl) dotEl.className = 'cloud-sync-dot error';
    if(labelEl) labelEl.textContent = 'Nuvem: Erro ao Conectar';
    if(drawerBadge){ drawerBadge.className = 'badge red'; drawerBadge.textContent = '⚠️ Erro'; }
  } else if(!status.autoSyncEnabled){
    if(dotEl) dotEl.className = 'cloud-sync-dot paused';
    if(labelEl) labelEl.textContent = 'Nuvem: Pausada';
    if(drawerBadge){ drawerBadge.className = 'badge neutral'; drawerBadge.textContent = '⏸️ Pausada'; }
  } else {
    if(dotEl) dotEl.className = 'cloud-sync-dot online';
    if(labelEl) labelEl.textContent = 'Nuvem Conectada';
    if(drawerBadge){ drawerBadge.className = 'badge green'; drawerBadge.textContent = '🟢 Sincronizado'; }
  }

  if(timeEl) timeEl.textContent = status.lastSyncedAt ? (status.lastSyncedAt.includes('às') ? status.lastSyncedAt.split('às')[1] : status.lastSyncedAt) : 'Agora';

  // Atualiza logs recentes no drawer
  const drawerLogsList = document.getElementById('cloudDrawerLogsList');
  if(drawerLogsList && status.logs){
    if(!status.logs.length){
      drawerLogsList.innerHTML = `<div style="font-size:11.5px;color:var(--ink-faint);text-align:center;padding:12px;">Nenhum log no momento.</div>`;
    } else {
      drawerLogsList.innerHTML = status.logs.slice(0, 6).map(l => `
        <div style="background:var(--surface-muted);padding:8px 10px;border-radius:6px;font-size:11.5px;border-left:3px solid ${l.status==='sucesso'?'#10b981':'#ef4444'};">
          <div style="display:flex;justify-content:space-between;font-weight:600;color:var(--ink);">
            <span>${l.tipo.toUpperCase()}</span>
            <span style="color:var(--ink-faint);font-size:10.5px;">${l.timestamp}</span>
          </div>
          <div style="color:var(--ink-soft);margin-top:2px;font-size:11px;">${l.detalhes}</div>
        </div>
      `).join('');
    }
  }

  updateCloudStatsBadges();
  renderCloudView();
}

function openCloudDrawer(){
  if(!currentOperator){
    showToast("Acesso à nuvem restrito. Faça login no sistema para acessá-la.");
    return;
  }
  const drawer = document.getElementById('cloudDrawer');
  const overlay = document.getElementById('cloudDrawerOverlay');
  if(drawer && overlay){
    drawer.classList.add('open');
    overlay.classList.add('open');
    if(window.CloudSync) updateCloudSyncUI(window.CloudSync.status);
  }
}

function closeCloudDrawer(){
  const drawer = document.getElementById('cloudDrawer');
  const overlay = document.getElementById('cloudDrawerOverlay');
  if(drawer && overlay){
    drawer.classList.remove('open');
    overlay.classList.remove('open');
  }
}

function initCloudSyncSystem(){
  updateCloudStatsBadges();

  // Abertura e fechamento do drawer da nuvem
  document.getElementById('topbarCloudChip')?.addEventListener('click', openCloudDrawer);
  document.getElementById('cloudDrawerCloseBtn')?.addEventListener('click', closeCloudDrawer);
  document.getElementById('cloudDrawerOverlay')?.addEventListener('click', closeCloudDrawer);

  document.getElementById('cloudDrawerOpenFullViewBtn')?.addEventListener('click', ()=>{
    closeCloudDrawer();
    switchView('nuvem');
  });

  // Alternância do Auto-Sync
  const onToggleAutoSync = () => {
    if(window.CloudSync){
      const newState = window.CloudSync.toggleAutoSync();
      showToast(newState ? "Sincronização automática em nuvem ativada!" : "Sincronização automática pausada.");
    }
  };
  document.getElementById('cloudDrawerAutoSyncToggle')?.addEventListener('change', onToggleAutoSync);
  document.getElementById('cloudAutoSyncToggleView')?.addEventListener('change', onToggleAutoSync);

  // Sincronizar Agora (Manual Push)
  const onSyncNow = async () => {
    if(!currentOperator){
      showToast("Acesso à nuvem bloqueado. Faça login no programa.");
      return;
    }
    if(!window.CloudSync) return;
    showToast("Enviando dados para a nuvem municipal...");
    const operatorLabel = `${currentOperator.nome} (${currentOperator.email})`;
    const success = await window.CloudSync.pushToCloud(getFullAppPayload(), 'manual', operatorLabel);
    if(success){
      showToast("Sincronização em nuvem concluída com sucesso!");
    } else {
      showToast("Não foi possível sincronizar no momento. Dados preservados localmente.");
    }
  };
  document.getElementById('cloudBtnSyncNowView')?.addEventListener('click', onSyncNow);
  document.getElementById('cloudDrawerSyncNowBtn')?.addEventListener('click', onSyncNow);

  // Puxar da Nuvem (Pull)
  const onPullFromCloud = async () => {
    if(!currentOperator){
      showToast("Acesso à nuvem bloqueado. Faça login no programa.");
      return;
    }
    if(!window.CloudSync) return;
    showToast("Buscando cópia atualizada na nuvem...");
    const remote = await window.CloudSync.pullFromCloud();
    if(remote){
      applyRemoteCloudData(remote);
      showToast("Dados atualizados com a cópia da nuvem!");
    } else {
      showToast("Nenhum dado prévio encontrado na nuvem para download.");
    }
  };
  document.getElementById('cloudBtnPullView')?.addEventListener('click', onPullFromCloud);
  document.getElementById('cloudDrawerPullBtn')?.addEventListener('click', onPullFromCloud);

  // Baixar Backup JSON Offline
  document.getElementById('cloudBtnDownloadBackup')?.addEventListener('click', ()=>{
    const payload = getFullAppPayload();
    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const d = new Date().toISOString().split('T')[0];
    a.href = url;
    a.download = `backup-inventarioti-${d}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Cópia de segurança em JSON baixada com sucesso!");
  });

  // Restaurar Backup JSON
  document.getElementById('cloudInputRestoreFile')?.addEventListener('change', (e)=>{
    const file = e.target.files?.[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        applyRemoteCloudData(parsed);
        saveAppState();
        showToast("Backup restaurado e sincronizado com a nuvem!");
      } catch(err){
        alert("Arquivo JSON inválido ou corrompido.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  // Limpar e Zerar Todos os Dados (Base Limpa)
  const onResetAllData = async () => {
    if(!currentOperator){
      showToast("Operação bloqueada. Faça login no programa.");
      return;
    }
    const confirmed = confirm("Deseja realmente limpar absolutamente todos os dados?\\n\\nIsso excluirá o inventário, peças, operadors, backups e notas, deixando a base 100% limpa para novos cadastros.\\n\\nA base limpa será sincronizada na nuvem para todos os operadors.");
    if(!confirmed) return;

    inventario = [];
    usuarios = [];
    backups = [];
    pecasAvulsas = [];
    observacoesCadastradas = [];
    tarefasRealizadas = [];
    blocoNotas = [];
    secretariasNotas = [];

    saveAppState();
    if(window.CloudSync){
      await window.CloudSync.clearAllData(currentOperator ? `${currentOperator.nome} (Zerar Base)` : 'Admin');
    }

    renderInventario();
    renderPecas();
    renderUsuarios();
    renderBackups();
    renderObservacoes();
    renderDashAlerts();
    renderDashInventoryChart();
    renderRelatorio();
    updateCloudStatsBadges();
    renderCloudView();
    showToast("Todos os dados fictícios foram apagados! Base limpa pronta para uso.");
  };
  document.getElementById('cloudBtnResetAllView')?.addEventListener('click', onResetAllData);
  document.getElementById('cloudDrawerResetBtn')?.addEventListener('click', onResetAllData);

  function saveLocalStateOnly(){
    try {
      localStorage.setItem('gt_inventario', JSON.stringify(inventario));
      localStorage.setItem('gt_usuarios', JSON.stringify(usuarios));
      localStorage.setItem('gt_backups', JSON.stringify(backups));
      localStorage.setItem('gt_pecas', JSON.stringify(pecasAvulsas));
      localStorage.setItem('gt_observacoes', JSON.stringify(observacoesCadastradas));
      localStorage.setItem('gt_tarefas', JSON.stringify(tarefasRealizadas));
      localStorage.setItem('gt_bloco_notas', JSON.stringify(blocoNotas));
      localStorage.setItem('gt_secretarias_notas', JSON.stringify(secretariasNotas));
    } catch(e){}
    if(typeof updateCloudStatsBadges === 'function') updateCloudStatsBadges();
  }

  function applyRemoteCloudData(remote){
    if(!remote || typeof remote !== 'object') return;
    if(Array.isArray(remote.inventario)){
      remote.inventario.forEach(i => { if(i.setor) i.setor = normalizeSetor(i.setor); });
      inventario = remote.inventario;
    }
    if(Array.isArray(remote.usuarios)){
      remote.usuarios.forEach(u => { if(u.setor) u.setor = normalizeSetor(u.setor); });
      usuarios = remote.usuarios;
    }
    if(Array.isArray(remote.backups)){
      remote.backups.forEach(b => { if(b.setor) b.setor = normalizeSetor(b.setor); });
      backups = remote.backups;
    }
    if(Array.isArray(remote.pecas)) pecasAvulsas = remote.pecas;
    if(Array.isArray(remote.observacoes)){
      remote.observacoes.forEach(o => { if(o.setor && o.setor !== 'Geral / Setor de TI') o.setor = normalizeSetor(o.setor); });
      observacoesCadastradas = remote.observacoes;
    }
    if(Array.isArray(remote.tarefas)){
      remote.tarefas.forEach(t => { if(t.setor) t.setor = normalizeSetor(t.setor); });
      tarefasRealizadas = remote.tarefas;
    }
    if(remote.blocoNotas !== undefined) blocoNotas = remote.blocoNotas;
    if(Array.isArray(remote.secretariasNotas)){
      remote.secretariasNotas.forEach(n => { if(n.secretaria) n.secretaria = normalizeSetor(n.secretaria); });
      secretariasNotas = remote.secretariasNotas;
    }
    if(Array.isArray(remote.operadores)){
      const deletedIds = getDeletedOperatorIds();
      remote.operadores.forEach(remoteOp => {
        if(remoteOp.email === 'suporte.ti@prefeitura.gov.br' || remoteOp.email === 'inventario@prefeitura.gov.br' || remoteOp.email === 'consulta@prefeitura.gov.br') return;
        if(deletedIds.includes((remoteOp.id||'').toLowerCase()) || (remoteOp.email && deletedIds.includes(remoteOp.email.toLowerCase())) || (remoteOp.usuario && deletedIds.includes(remoteOp.usuario.toLowerCase()))) return;
        const safeOp = { ...remoteOp };
        if(safeOp.senha){
          if(!safeOp.senhaHash){
            safeOp.senhaHash = '9c752db4d1f64671334bc2863ecc616967e0008ec899098c99204d5c0e6a3399';
          }
          delete safeOp.senha;
        }
        const idx = operadoresCadastrados.findIndex(o => o.email.toLowerCase() === safeOp.email.toLowerCase());
        if(idx >= 0){
          operadoresCadastrados[idx] = { ...operadoresCadastrados[idx], ...safeOp };
        } else {
          operadoresCadastrados.push(safeOp);
        }
      });
      limparOperadores();
      currentOperator = getActiveOperator();
      updateActiveOperatorUI();
    }

    // Grava localmente sem disparar reenvio redundante para a nuvem
    saveLocalStateOnly();
    renderInventario();
    renderPecas();
    renderUsuarios();
    renderBackups();
    renderObservacoes();
    renderDashAlerts();
    renderDashInventoryChart();
    renderRelatorio();
    updateCloudStatsBadges();
    renderCloudView();
  }

  // ==========================================
  // AUTENTICAÇÃO E GERENCIAMENTO DE OPERADORES
  // ==========================================
  function updateActiveOperatorUI(){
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

      // Apenas Administradores têm acesso ao cadastro de novos operadors
      const adminUser = isAdmin(currentOperator);
      if(tabRegBtn) tabRegBtn.style.display = adminUser ? 'inline-block' : 'none';
      const listAddBtn = document.getElementById('authListAddBtn');
      if(listAddBtn) listAddBtn.style.display = adminUser ? 'inline-flex' : 'none';
      if(!adminUser && paneReg && paneReg.style.display === 'block'){
        switchAuthTab('list');
      }
    } else {
      if(nameEl) nameEl.textContent = 'Não Identificado';
      if(roleEl) roleEl.textContent = 'Acesso Bloqueado';
      if(avatarEl) avatarEl.textContent = '🔒';
      if(modalSessionCard) modalSessionCard.style.display = 'none';
      document.body.classList.remove('is-visitor');
      if(tabRegBtn) tabRegBtn.style.display = 'none';
      const listAddBtn = document.getElementById('authListAddBtn');
      if(listAddBtn) listAddBtn.style.display = 'none';
    }
  }

  // Desbloqueia o programa e autoriza o acesso à nuvem
  function applyLoginSuccess(op, remember = true){
    currentOperator = sanitizeOperator(op);

    // Grava a sessão segura (sem campos de senha ou hash)
    const sanitized = sanitizeOperator(currentOperator);
    sessionStorage.setItem('gt_active_operator', JSON.stringify(sanitized));
    if(remember){
      localStorage.setItem('gt_active_operator', JSON.stringify(sanitized));
      localStorage.setItem('gt_remember_login', 'true');
    } else {
      localStorage.removeItem('gt_active_operator');
      localStorage.removeItem('gt_remember_login');
    }

    // Libera visualmente o programa
    const loginScreen = document.getElementById('loginScreen');
    const appContainer = document.getElementById('mainAppContainer');
    if(loginScreen) loginScreen.classList.remove('active');
    if(appContainer) appContainer.classList.remove('hidden-for-auth');

    // Libera estritamente o acesso e escuta em tempo real da nuvem
    if(window.CloudSync && typeof window.CloudSync.setAuthenticated === 'function'){
      window.CloudSync.setAuthenticated(true, currentOperator);
    }

    updateActiveOperatorUI();
    if(typeof updateCloudSyncUI === 'function' && window.CloudSync){
      updateCloudSyncUI(window.CloudSync.status);
    }

    // Limpa dados de entrada do formulário para evitar vazamentos na memória
    const passInput = document.getElementById('loginGatePassword');
    if(passInput) passInput.value = "";
    const errAlert = document.getElementById('loginScreenErrorAlert');
    if(errAlert) errAlert.style.display = 'none';

    // Atualiza exibições do sistema de forma segura
    try { renderInventario(); } catch(e){ console.warn(e); }
    try { renderPecas(); } catch(e){ console.warn(e); }
    try { renderUsuarios(); } catch(e){ console.warn(e); }
    try { renderBackups(); } catch(e){ console.warn(e); }
    try { renderObservacoes(); } catch(e){ console.warn(e); }
    try { renderDashAlerts(); } catch(e){ console.warn(e); }
    try { renderDashInventoryChart(); } catch(e){ console.warn(e); }
    try { renderRelatorio(); } catch(e){ console.warn(e); }
    try { updateCloudStatsBadges(); } catch(e){ console.warn(e); }
    try { renderCloudView(); } catch(e){ console.warn(e); }

    closeAuthModal();
  }

  // Bloqueia o programa e desconecta a nuvem
  function performLogout(silent = false){
    currentOperator = null;
    sessionStorage.removeItem('gt_active_operator');
    localStorage.removeItem('gt_active_operator');
    localStorage.removeItem('gt_remember_login');

    // Desconecta e bloqueia completamente o acesso à nuvem
    if(window.CloudSync && typeof window.CloudSync.setAuthenticated === 'function'){
      window.CloudSync.setAuthenticated(false);
    }

    // Oculta a aplicação e exibe o portal de login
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
      updateCloudSyncUI(window.CloudSync.status);
    }
    closeAuthModal();

    if(!silent){
      showToast("Sessão encerrada com sucesso. O acesso ao programa foi bloqueado.");
    }
  }

  function openAuthModal(tab = 'login'){
    const modal = document.getElementById('authModal');
    const overlay = document.getElementById('authModalOverlay');
    if(!modal || !overlay) return;

    modal.classList.add('open');
    overlay.classList.add('open');
    switchAuthTab(tab);
  }

  function closeAuthModal(){
    const modal = document.getElementById('authModal');
    const overlay = document.getElementById('authModalOverlay');
    if(modal && overlay){
      modal.classList.remove('open');
      overlay.classList.remove('open');
    }
  }

  function switchAuthTab(tab){
    if(tab === 'register' && !isAdmin(currentOperator)){
      showToast("Apenas administradores podem cadastrar operadors.");
      tab = 'list';
    }
    const tabLoginBtn = document.getElementById('authTabLoginBtn');
    const tabRegBtn = document.getElementById('authTabRegisterBtn');
    const tabListBtn = document.getElementById('authTabListBtn');
    const paneLogin = document.getElementById('authPaneLogin');
    const paneReg = document.getElementById('authPaneRegister');
    const paneList = document.getElementById('authPaneList');
    const paneEdit = document.getElementById('authPaneEdit');

    [tabLoginBtn, tabRegBtn, tabListBtn].forEach(b => b?.classList.remove('active'));
    [paneLogin, paneReg, paneList, paneEdit].forEach(p => { if(p) p.style.display = 'none'; });

    if(tab === 'login'){
      tabLoginBtn?.classList.add('active');
      if(paneLogin) paneLogin.style.display = 'block';
    } else if(tab === 'register'){
      tabRegBtn?.classList.add('active');
      if(paneReg) paneReg.style.display = 'block';
    } else if(tab === 'list'){
      tabListBtn?.classList.add('active');
      if(paneList) paneList.style.display = 'block';
      renderOperatorsList();
    } else if(tab === 'edit'){
      if(paneEdit) paneEdit.style.display = 'block';
    }
  }

  function openEditOperator(opId){
    const targetOp = operadoresCadastrados.find(o => o.id === opId);
    if(!targetOp){
      showToast("Usuário não encontrado.");
      return;
    }

    const adminUser = isAdmin(currentOperator);
    const isSelf = currentOperator && (
      currentOperator.id === opId || 
      (currentOperator.email && targetOp.email && currentOperator.email.toLowerCase() === targetOp.email.toLowerCase()) ||
      (currentOperator.usuario && targetOp.usuario && currentOperator.usuario.toLowerCase() === targetOp.usuario.toLowerCase())
    );

    if(!adminUser && !isSelf){
      alert("Acesso restrito: apenas Administradores podem editar o cadastro de outros membros da equipe.");
      return;
    }

    const editOpId = document.getElementById('authEditOpId');
    const editNome = document.getElementById('authEditNome');
    const editEmail = document.getElementById('authEditEmail');
    const editUsuario = document.getElementById('authEditUsuario');
    const editCargo = document.getElementById('authEditCargo');
    const editNivel = document.getElementById('authEditNivel');
    const editPassword = document.getElementById('authEditPassword');
    const roleBadge = document.getElementById('authEditRoleBadge');

    if(editOpId) editOpId.value = targetOp.id;
    if(editNome) editNome.value = targetOp.nome || '';
    if(editEmail) editEmail.value = targetOp.email || '';
    if(editUsuario) editUsuario.value = targetOp.usuario || (targetOp.email ? targetOp.email.split('@')[0] : '');
    if(editCargo) editCargo.value = targetOp.cargo || '';
    if(editNivel){
      editNivel.value = targetOp.nivel || 'Estagiário';
      editNivel.disabled = !adminUser;
    }
    if(editPassword) editPassword.value = '';
    if(roleBadge){
      roleBadge.textContent = targetOp.nivel || 'Estagiário';
      roleBadge.className = 'badge ' + (targetOp.nivel === 'Administrador' ? 'green' : (targetOp.nivel === 'Visitante' ? 'neutral' : 'orange'));
    }

    switchAuthTab('edit');
  }

  let pendingDeleteOpId = null;

  function promptDeleteOperator(opId){
    const targetOp = operadoresCadastrados.find(o => o.id === opId);
    if(!targetOp){
      showToast("Usuário não encontrado.");
      return;
    }

    const isCurrent = currentOperator && (
      currentOperator.id === opId || 
      (currentOperator.email && targetOp.email && currentOperator.email.toLowerCase() === targetOp.email.toLowerCase()) ||
      (currentOperator.usuario && targetOp.usuario && currentOperator.usuario.toLowerCase() === targetOp.usuario.toLowerCase()) ||
      (currentOperator.nome && targetOp.nome && currentOperator.nome.toLowerCase() === targetOp.nome.toLowerCase())
    );

    if(targetOp.nivel === 'Administrador'){
      const activeAdmins = operadoresCadastrados.filter(o => o.id !== opId && o.nivel === 'Administrador' && o.ativo !== false);
      if(activeAdmins.length === 0){
        showToast("Ação não permitida: o sistema precisa manter pelo menos 1 Administrador ativo.");
        return;
      }
    }

    pendingDeleteOpId = opId;
    const bodyEl = document.getElementById('opDeleteConfirmBody');
    if(bodyEl){
      bodyEl.innerHTML = `
        Deseja realmente excluir o cadastro do usuário <strong>${targetOp.nome}</strong>?
        <div style="font-size:12px;color:var(--ink-soft);margin-top:8px;background:var(--surface-muted);padding:8px 10px;border-radius:4px;border:1px solid var(--border);">
          <strong>E-mail:</strong> ${targetOp.email || '—'}<br>
          <strong>Cargo:</strong> ${targetOp.cargo || '—'} · <strong>Nível:</strong> ${targetOp.nivel || '—'}
        </div>
        ${isCurrent ? `
          <div style="font-size:12px;color:var(--red-700);background:#fee2e2;padding:8px 10px;border-radius:4px;border:1px solid #fecaca;margin-top:8px;">
            ⚠️ <strong>Atenção:</strong> Este usuário é o usuário ativo desta sessão. Ao confirmar a exclusão, sua sessão será encerrada com segurança.
          </div>
        ` : ''}
      `;
    }

    const overlay = document.getElementById('opDeleteConfirmOverlay');
    if(overlay){
      overlay.classList.add('open');
      overlay.style.display = 'flex';
      overlay.style.opacity = '1';
      overlay.style.pointerEvents = 'auto';
      overlay.style.zIndex = '999999';
    }
  }

  function closeDeleteConfirmModal(){
    const overlay = document.getElementById('opDeleteConfirmOverlay');
    if(overlay){
      overlay.classList.remove('open');
      overlay.style.display = 'none';
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
    }
    pendingDeleteOpId = null;
  }

  function executeDeleteOperator(opId){
    if(!opId) return;
    const targetOp = operadoresCadastrados.find(o => o.id === opId);
    if(!targetOp) return;

    // Registra identificadores para evitar ressurgimento por ensureDefaultOperators ou sincronização
    addDeletedOperatorId(targetOp.id);
    if(targetOp.id) addDeletedOperatorId(targetOp.id.toLowerCase());
    if(targetOp.email) addDeletedOperatorId(targetOp.email.toLowerCase());
    if(targetOp.usuario) addDeletedOperatorId(targetOp.usuario.toLowerCase());
    if(targetOp.nome) addDeletedOperatorId(targetOp.nome.toLowerCase());

    const isCurrent = currentOperator && (
      currentOperator.id === opId || 
      (currentOperator.email && targetOp.email && currentOperator.email.toLowerCase() === targetOp.email.toLowerCase()) ||
      (currentOperator.usuario && targetOp.usuario && currentOperator.usuario.toLowerCase() === targetOp.usuario.toLowerCase()) ||
      (currentOperator.nome && targetOp.nome && currentOperator.nome.toLowerCase() === targetOp.nome.toLowerCase())
    );

    operadoresCadastrados = operadoresCadastrados.filter(o => 
      o.id !== opId && 
      o.nome.toLowerCase() !== targetOp.nome.toLowerCase() && 
      (!o.email || o.email.toLowerCase() !== (targetOp.email||'').toLowerCase())
    );

    try {
      localStorage.setItem('gt_operadores', JSON.stringify(operadoresCadastrados));
    } catch(e){}

    if(isCurrent){
      currentOperator = null;
      try {
        sessionStorage.removeItem('gt_active_operator');
        localStorage.removeItem('gt_active_operator');
      } catch(e){}
      saveAppState();
      updateActiveOperatorUI();
      showToast(`Usuário "${targetOp.nome}" foi excluído. Sessão encerrada.`);
      closeDeleteConfirmModal();
      closeAllModals();
      renderOperatorsList();
      performLogout(false);
      return;
    }

    saveAppState();
    showToast(`Usuário "${targetOp.nome}" foi excluído com sucesso.`);
    renderOperatorsList();
    if(typeof updateCloudStatsBadges === 'function') updateCloudStatsBadges();
  }

  document.getElementById('opDeleteModalCloseBtn')?.addEventListener('click', closeDeleteConfirmModal);
  document.getElementById('opDeleteCancelBtn')?.addEventListener('click', closeDeleteConfirmModal);
  document.getElementById('opDeleteConfirmOverlay')?.addEventListener('click', (e)=>{
    if(e.target === document.getElementById('opDeleteConfirmOverlay')) closeDeleteConfirmModal();
  });

  document.getElementById('opDeleteConfirmBtn')?.addEventListener('click', (e)=>{
    e.preventDefault();
    e.stopPropagation();
    if(!pendingDeleteOpId) return;
    const opId = pendingDeleteOpId;
    closeDeleteConfirmModal();
    executeDeleteOperator(opId);
  });

  document.getElementById('modDeleteCloseBtn')?.addEventListener('click', closeModDeleteModal);
  document.getElementById('modDeleteCancelBtn')?.addEventListener('click', closeModDeleteModal);
  document.getElementById('modDeleteConfirmOverlay')?.addEventListener('click', (e)=>{
    if(e.target === document.getElementById('modDeleteConfirmOverlay')) closeModDeleteModal();
  });
  document.getElementById('modDeleteConfirmBtn')?.addEventListener('click', (e)=>{
    e.preventDefault();
    e.stopPropagation();
    executeDeleteModificacaoRecord();
  });

  // Fecha menus de 3 bolinhas ao clicar fora
  document.addEventListener('click', (e)=>{
    if(!e.target.closest('.op-actions-wrap')){
      document.querySelectorAll('.op-menu').forEach(m => m.classList.remove('open'));
      document.querySelectorAll('.op-dots-btn').forEach(b => b.classList.remove('active'));
    }
  });

  function renderOperatorsList(){
    const container = document.getElementById('authOperatorsListContainer');
    if(!container) return;

    if(!operadoresCadastrados || operadoresCadastrados.length === 0){
      container.innerHTML = `
        <div style="text-align:center;padding:24px;color:var(--ink-faint);background:var(--surface-muted);border-radius:var(--radius-sm);border:1px dashed var(--border);">
          Nenhum usuário cadastrado no momento.
        </div>
      `;
      return;
    }

    const visiveis = isEstagiario() ? operadoresCadastrados.filter(o => o.id === currentOperator.id) : operadoresCadastrados;
    container.innerHTML = visiveis.map(op => {
      const isCurrent = currentOperator && (
        (currentOperator.email && op.email && currentOperator.email.toLowerCase() === op.email.toLowerCase()) ||
        (currentOperator.id === op.id) ||
        (currentOperator.nome && op.nome && currentOperator.nome.toLowerCase() === op.nome.toLowerCase())
      );
      const isAdm = op.nivel === 'Administrador';
      const isTec = op.nivel === 'Estagiário';
      const badgeStyle = isAdm 
        ? 'background:#F5E3EF;color:#4A1450;border:1px solid #c3d2bd;'
        : (isTec ? 'background:#e0f2fe;color:#0369a1;border:1px solid #bae6fd;' : 'background:#fef3c7;color:#92400e;border:1px solid #fde68a;');

      return `
        <div style="background:var(--surface-muted);border:1px solid var(--border);border-radius:var(--radius-sm);padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;position:relative;">
          <div style="min-width:180px;flex:1;">
            <div style="font-weight:600;font-size:13px;color:var(--ink);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>${op.nome}</span>
              ${op.usuario ? `<span style="font-size:11px;color:var(--ink-faint);font-weight:normal;">(@${op.usuario})</span>` : ''}
              <span style="font-size:10px;font-weight:600;padding:1px 6px;border-radius:10px;${badgeStyle}">${op.nivel}</span>
              ${isCurrent ? '<span class="badge green" style="font-size:10px;padding:1px 6px;">Ativo Agora</span>' : ''}
            </div>
            <div style="font-size:11.5px;color:var(--ink-faint);margin-top:2px;">
              ${op.email} · <strong>${op.cargo}</strong>
              ${op.criadoEm ? ` · <span style="font-size:10.5px;">Desde ${op.criadoEm}</span>` : ''}
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:6px;">
            <button type="button" class="btn btn-secondary" data-edit-op="${op.id}" title="Editar cadastro de ${op.nome}" style="padding:5px 9px;font-size:11.5px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="pointer-events:none;"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
              <span>Editar</span>
            </button>
            <button type="button" class="btn btn-danger" data-delete-op="${op.id}" title="Excluir usuário ${op.nome}" style="padding:5px 9px;font-size:11.5px;display:inline-flex;align-items:center;gap:4px;background:#fee2e2;color:#b91c1c;border:1px solid #fecaca;cursor:pointer;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="pointer-events:none;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              <span>Excluir</span>
            </button>
            <div class="op-actions-wrap" style="position:relative;">
              <button type="button" class="op-dots-btn" data-toggle-op-menu="${op.id}" title="Mais opções para ${op.nome}" aria-label="Mais opções">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
                </svg>
              </button>
              <div class="op-menu" id="opMenu-${op.id}">
                ${!isCurrent ? `
                ` : `
                  <div style="padding:6px 10px;font-size:11px;color:var(--green-700);font-weight:600;display:flex;align-items:center;gap:6px;">
                    <span style="width:6px;height:6px;border-radius:50%;background:var(--green-700);"></span>
                    Sessão em uso
                  </div>
                `}
                <button type="button" class="op-menu-item" data-edit-op="${op.id}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
                  <span>Editar Cadastro</span>
                </button>
                <div class="op-menu-divider"></div>
                <button type="button" class="op-menu-item danger" data-delete-op="${op.id}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  <span>Excluir Usuário</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Toggle do menu de 3 bolinhas
    container.querySelectorAll('[data-toggle-op-menu]').forEach(btn => {
      btn.addEventListener('click', (e)=>{
        e.stopPropagation();
        const opId = btn.dataset.toggleOpMenu;
        const targetMenu = document.getElementById(`opMenu-${opId}`);
        const wasOpen = targetMenu && targetMenu.classList.contains('open');

        // Fecha todos os outros menus abertos
        container.querySelectorAll('.op-menu').forEach(m => m.classList.remove('open'));
        container.querySelectorAll('.op-dots-btn').forEach(b => b.classList.remove('active'));

        if(targetMenu && !wasOpen){
          targetMenu.classList.add('open');
          btn.classList.add('active');
        }
      });
    });

    // Ação 1: Alternar Usuário
    container.querySelectorAll('[data-switch-to-op]').forEach(btn => {
      btn.addEventListener('click', (e)=>{
        e.stopPropagation();
        container.querySelectorAll('.op-menu').forEach(m => m.classList.remove('open'));
        container.querySelectorAll('.op-dots-btn').forEach(b => b.classList.remove('active'));

        const targetBtn = e.target.closest('[data-switch-to-op]') || btn;
        const opId = targetBtn.dataset.switchToOp;
        const targetOp = operadoresCadastrados.find(o => o.id === opId);
        if(targetOp){
          switchAuthTab('login');
          const emailInput = document.getElementById('authLoginEmail');
          const passInput = document.getElementById('authLoginPassword');
          if(emailInput) emailInput.value = targetOp.email;
          if(passInput){
            passInput.value = '';
            passInput.focus();
          }
          showToast(`Informe a senha de ${targetOp.nome} para entrar.`);
        }
      });
    });

    // Ação 2: Editar Cadastro
    container.querySelectorAll('[data-edit-op]').forEach(btn => {
      btn.addEventListener('click', (e)=>{
        e.preventDefault();
        e.stopPropagation();
        container.querySelectorAll('.op-menu').forEach(m => m.classList.remove('open'));
        container.querySelectorAll('.op-dots-btn').forEach(b => b.classList.remove('active'));

        const targetBtn = e.target.closest('[data-edit-op]') || btn;
        const opId = targetBtn.dataset.editOp || targetBtn.getAttribute('data-edit-op');
        openEditOperator(opId);
      });
    });

    // Ação 3: Excluir Usuário (botão direto e menu)
    container.querySelectorAll('[data-delete-op]').forEach(btn => {
      btn.addEventListener('click', (e)=>{
        e.preventDefault();
        e.stopPropagation();
        container.querySelectorAll('.op-menu').forEach(m => m.classList.remove('open'));
        container.querySelectorAll('.op-dots-btn').forEach(b => b.classList.remove('active'));

        const targetBtn = e.target.closest('[data-delete-op]') || btn;
        const opId = targetBtn.dataset.deleteOp || targetBtn.getAttribute('data-delete-op');
        promptDeleteOperator(opId);
      });
    });
  }

  // Alternador de visibilidade de senha no portal
  document.getElementById('loginGatePwToggle')?.addEventListener('click', ()=>{
    const passEl = document.getElementById('loginGatePassword');
    if(!passEl) return;
    const isPw = passEl.type === 'password';
    passEl.type = isPw ? 'text' : 'password';
    const iconEl = document.getElementById('loginGatePwToggleIcon');
    if(iconEl){
      iconEl.innerHTML = isPw
        ? '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>'
        : '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
    }
  });

  // Envio do Login no Portal Principal (Acesso com usuário/e-mail e senha)
  const loginGateFormEl = document.getElementById('loginGateForm');
  loginGateFormEl?.addEventListener('submit', window.handleLoginGateSubmit);
  document.getElementById('loginGateSubmitBtn')?.addEventListener('click', window.handleLoginGateSubmit);


  // Botões de Logout
  document.getElementById('topbarLogoutBtn')?.addEventListener('click', ()=>performLogout(false));
  document.getElementById('authModalLogoutBtn')?.addEventListener('click', ()=>performLogout(false));

  // Eventos do Modal de Autenticação Secundário
  document.getElementById('topbarUserChip')?.addEventListener('click', ()=>openAuthModal('list'));
  document.getElementById('authModalCloseBtn')?.addEventListener('click', closeAuthModal);
  document.getElementById('authModalOverlay')?.addEventListener('click', (e)=>{
    if(e.target === document.getElementById('authModalOverlay')) closeAuthModal();
  });

  document.getElementById('authTabRegisterBtn')?.addEventListener('click', ()=>switchAuthTab('register'));
  document.getElementById('authTabListBtn')?.addEventListener('click', ()=>switchAuthTab('list'));

  // Formulário secundário de login (dentro do modal)
  document.getElementById('authLoginForm')?.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const loginUser = (document.getElementById('authLoginEmail')?.value || "").trim();
    const pass = (document.getElementById('authLoginPassword')?.value || "").trim();

    if(!loginUser || !pass){
      alert("Por favor, preencha o e-mail/usuário e a senha.");
      return;
    }

    try {
      ensureDefaultOperators();
      const found = findOperatorByIdentity(loginUser);
      if(!found){
        alert("Usuário ou e-mail não encontrado no sistema.");
        return;
      }

      const isMatch = await verifyOperatorPassword(found, pass);
      if(isMatch){
        applyLoginSuccess(found, true);
        showToast(`Bem-vindo(a), ${found.nome}! (${found.nivel})`);
      } else {
        alert("Senha incorreta para este usuário.");
      }
    } catch(err) {
      console.error("Erro no login secundário:", err);
      alert("Erro ao validar credenciais. Tente novamente.");
    }
  });

  // Cadastro de Novo Usuário: EXCLUSIVO PARA ADMINISTRADORES
  document.getElementById('authRegisterForm')?.addEventListener('submit', async (e)=>{
    e.preventDefault();
    if(!isAdmin(currentOperator)){
      alert("Acesso restrito: apenas administradores podem cadastrar novos operadors.");
      return;
    }

    const nome = (document.getElementById('authRegNome')?.value || "").trim();
    const identInput = (document.getElementById('authRegEmail')?.value || "").trim();
    const cargo = (document.getElementById('authRegCargo')?.value || "").trim();
    const nivel = document.getElementById('authRegNivel')?.value || "Técnico";
    const senha = (document.getElementById('authRegPassword')?.value || "").trim();

    if(!nome || !identInput || !senha){
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    if(senha.length < 4){
      alert("A senha de acesso deve ter pelo menos 4 caracteres.");
      return;
    }

    const isEmail = identInput.includes('@');
    const email = isEmail ? identInput.toLowerCase() : `${identInput.toLowerCase()}@prefeitura.gov.br`;
    const usuario = isEmail ? identInput.split('@')[0].toLowerCase() : identInput.toLowerCase();

    const exists = operadoresCadastrados.some(o => 
      (o.email && o.email.toLowerCase() === email) ||
      (o.usuario && o.usuario.toLowerCase() === usuario)
    );
    if(exists){
      alert("Já existe um usuário cadastrado com este e-mail ou usuário.");
      return;
    }

    const senhaHash = await hashPassword(senha);

    const newOp = {
      id: `op-${Date.now()}`,
      nome,
      usuario,
      email,
      senhaHash,
      cargo,
      nivel,
      ativo: true,
      criadoEm: new Date().toLocaleDateString('pt-BR'),
      ultimoAcesso: new Date().toLocaleDateString('pt-BR')
    };

    operadoresCadastrados.push(newOp);
    saveAppState();
    showToast(`Usuário ${newOp.nome} (${newOp.nivel}) cadastrado com sucesso!`);
    switchAuthTab('list');
  });

  // Edição de Usuário Cadastrado
  document.getElementById('authEditForm')?.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const opId = (document.getElementById('authEditOpId')?.value || '').trim();
    const nome = (document.getElementById('authEditNome')?.value || '').trim();
    const identInput = (document.getElementById('authEditEmail')?.value || '').trim();
    const usuarioInput = (document.getElementById('authEditUsuario')?.value || '').trim();
    const cargo = (document.getElementById('authEditCargo')?.value || '').trim();
    const nivelSelect = document.getElementById('authEditNivel');
    const nivel = nivelSelect ? nivelSelect.value : 'Estagiário';
    const novaSenha = (document.getElementById('authEditPassword')?.value || '').trim();

    if(!opId || !nome || !identInput || !usuarioInput || !cargo){
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    const isEmail = identInput.includes('@');
    const email = isEmail ? identInput.toLowerCase() : `${identInput.toLowerCase()}@prefeitura.gov.br`;
    const usuario = usuarioInput.toLowerCase();

    const targetIdx = operadoresCadastrados.findIndex(o => o.id === opId);
    if(targetIdx < 0){
      alert("Usuário não encontrado para atualização.");
      return;
    }
    const targetOp = operadoresCadastrados[targetIdx];

    const adminUser = isAdmin(currentOperator);
    const isSelf = currentOperator && (
      currentOperator.id === opId || 
      (currentOperator.email && targetOp.email && currentOperator.email.toLowerCase() === targetOp.email.toLowerCase()) ||
      (currentOperator.usuario && targetOp.usuario && currentOperator.usuario.toLowerCase() === targetOp.usuario.toLowerCase())
    );

    if(!adminUser && !isSelf){
      alert("Acesso restrito: apenas Administradores podem atualizar o cadastro de outros membros da equipe.");
      return;
    }

    // Verifica se já existe outro usuário com o mesmo email ou usuário
    const conflict = operadoresCadastrados.some(o => 
      o.id !== opId && (
        (o.email && o.email.toLowerCase() === email) ||
        (o.usuario && o.usuario.toLowerCase() === usuario)
      )
    );
    if(conflict){
      alert("Já existe outro usuário cadastrado com este e-mail ou nome de usuário.");
      return;
    }

    // Se rebaixar o nível de Administrador, assegura que sobra ao menos 1 Administrador ativo
    if(targetOp.nivel === 'Administrador' && nivel !== 'Administrador'){
      const remainingAdmins = operadoresCadastrados.filter(o => o.id !== opId && o.nivel === 'Administrador' && o.ativo !== false);
      if(remainingAdmins.length === 0){
        alert("Ação não permitida: o sistema precisa manter pelo menos 1 (um) Administrador ativo.");
        return;
      }
    }

    let senhaHash = targetOp.senhaHash;
    if(novaSenha){
      if(novaSenha.length < 4){
        alert("A nova senha de acesso deve ter pelo menos 4 caracteres.");
        return;
      }
      senhaHash = await hashPassword(novaSenha);
    }

    operadoresCadastrados[targetIdx] = {
      ...targetOp,
      nome,
      email,
      usuario,
      cargo,
      nivel: adminUser ? nivel : targetOp.nivel,
      senhaHash,
      atualizadoEm: new Date().toLocaleDateString('pt-BR')
    };

    // Se o usuário atualizado for o usuário ativo na sessão, sincroniza seus dados imediatos
    if(currentOperator && (currentOperator.id === opId || (currentOperator.email && targetOp.email && currentOperator.email.toLowerCase() === targetOp.email.toLowerCase()))){
      currentOperator = sanitizeOperator(operadoresCadastrados[targetIdx]);
      sessionStorage.setItem('gt_active_operator', JSON.stringify(currentOperator));
      if(localStorage.getItem('gt_remember_login') === 'true'){
        localStorage.setItem('gt_active_operator', JSON.stringify(currentOperator));
      }
      updateActiveOperatorUI();
    }

    saveAppState();
    showToast(`Cadastro de ${nome} atualizado com sucesso!`);
    switchAuthTab('list');
  });

  document.getElementById('authEditBackBtn')?.addEventListener('click', ()=>switchAuthTab('list'));
  document.getElementById('authEditCancelBtn')?.addEventListener('click', ()=>switchAuthTab('list'));
  document.getElementById('authListAddBtn')?.addEventListener('click', ()=>switchAuthTab('register'));

  // Estagiário consulta, cadastra e edita, mas não exclui, não importa e não acessa a nuvem
  document.addEventListener('click', (e) => {
    if(!isEstagiario(currentOperator)) return;
    if(e.target.closest('[data-drawer-del], [data-del-task], [data-del-note], [data-del-sec-note], [data-del-mod-history], [data-delete-op], [data-view="nuvem"], #btnImportarCSV, #cloudDrawerResetBtn, #cloudBtnResetAllView, #authListAddBtn')){
      e.preventDefault();
      e.stopImmediatePropagation();
      showToast("Ação disponível apenas para administradores.");
    }
  }, true);

  // Bloqueio de ações de edição para usuário Visitante (Apenas Visualização)
  document.addEventListener('click', (e) => {
    if(!isVisitor(currentOperator)) return;
    const target = e.target.closest('[data-new], [data-drawer-edit], [data-drawer-save], #obs-primary-action-btn, #cloudDrawerResetBtn, #cloudBtnResetAllView, #drawerSave, #btn-submit-movimentacao, [data-edit-note], [data-delete-note], [data-new-sec-note], [data-edit-op], [data-delete-op], #authListAddBtn');
    if(target){
      e.preventDefault();
      e.stopPropagation();
      showToast("Modo Visitante: você tem permissão apenas para visualização dos dados.");
    }
  }, true);

  // Conecta ao CloudSync assim que o módulo estiver disponível
  const checkService = () => {
    if(window.CloudSync){
      window.CloudSync.subscribeStatus(updateCloudSyncUI);
      window.CloudSync.subscribeRemoteData((remotePayload) => {
        if(currentOperator){
          applyRemoteCloudData(remotePayload);
        }
      });

      // Se há um usuário logado, autoriza a nuvem
      if(currentOperator){
        window.CloudSync.setAuthenticated(true, currentOperator);
      } else {
        window.CloudSync.setAuthenticated(false);
      }
    } else {
      setTimeout(checkService, 150);
    }
  };
  checkService();

  // Verificação inicial do gatekeeper de login ao carregar a página
  if(currentOperator){
    applyLoginSuccess(currentOperator, localStorage.getItem('gt_remember_login') === 'true');
  } else {
    performLogout(true);
  }

  // Tratamento de URL com parâmetros de formulário residual (ex: ?username=...&password=...)
  try {
    const params = new URLSearchParams(window.location.search);
    const u = params.get('username') || params.get('email') || params.get('usuario');
    const p = params.get('password') || params.get('senha');
    if(u){
      const userInput = document.getElementById('loginGateEmail');
      if(userInput) userInput.value = u;
      if(p){
        const passInput = document.getElementById('loginGatePassword');
        if(passInput) passInput.value = p;
      }
      window.history.replaceState({}, document.title, window.location.pathname);
      if(u && p && !currentOperator){
        setTimeout(()=>{ if(window.handleLoginGateSubmit) window.handleLoginGateSubmit(); }, 150);
      }
    }
  } catch(e){}
}

initCloudSyncSystem();
