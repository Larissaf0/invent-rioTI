/* =====================================================
   MÓDULO DE OBSERVAÇÕES E ANOTAÇÕES: 3 ABAS
   1. Checklist/Tarefas Realizadas
   2. Bloco de Notas Organizado
   3. Anotações por Secretaria
===================================================== */

/* --- HELPERS: SUB-ABA 1 (CHECKLIST / TAREFAS) --- */
function quickToggleTaskItem(taskIdx, itemIdx){
  const task = tarefasRealizadas[taskIdx];
  if(!task || !task.itensChecklist || !task.itensChecklist[itemIdx]) return;
  const item = task.itensChecklist[itemIdx];
  item.concluido = !item.concluido;
  
  const allDone = task.itensChecklist.length > 0 && task.itensChecklist.every(i=>i.concluido);
  task.concluida = allDone;
  if(allDone && !task.dataConclusao){
    task.dataConclusao = new Date().toLocaleDateString('pt-BR') + ' às ' + new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  } else if(!allDone){
    task.dataConclusao = "";
  }
  
  saveAppState();
  renderObservacoes();
  showToast(item.concluido ? `Item concluído: "${item.texto.substring(0,35)}..."` : "Item desmarcado");
}

function quickToggleTaskAll(taskIdx){
  const task = tarefasRealizadas[taskIdx];
  if(!task || !task.itensChecklist) return;
  const anyPending = task.itensChecklist.some(i=>!i.concluido);
  const targetState = anyPending;
  task.itensChecklist.forEach(i=>{ i.concluido = targetState; });
  task.concluida = targetState;
  task.dataConclusao = targetState
    ? (new Date().toLocaleDateString('pt-BR') + ' às ' + new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))
    : "";
  
  saveAppState();
  renderObservacoes();
  showToast(targetState ? "Todos os itens da tarefa foram marcados como concluídos" : "Tarefa reaberta como pendente");
}

function quickAddTaskItem(taskIdx, text){
  const clean = (text || "").trim();
  if(!clean) return;
  const task = tarefasRealizadas[taskIdx];
  if(!task) return;
  if(!Array.isArray(task.itensChecklist)) task.itensChecklist = [];
  task.itensChecklist.push({
    id: `it-${Date.now()}-${Math.floor(Math.random()*1000)}`,
    texto: clean,
    concluido: false
  });
  task.concluida = false;
  task.dataConclusao = "";
  saveAppState();
  renderObservacoes();
  showToast(`Item adicionado ao checklist: "${clean.substring(0,30)}..."`);
}

function deleteTask(taskIdx){
  const task = tarefasRealizadas[taskIdx];
  if(!task) return;
  if(confirm(`Deseja realmente excluir a tarefa "${task.titulo}"?`)){
    tarefasRealizadas.splice(taskIdx, 1);
    saveAppState();
    renderObservacoes();
    renderRelatorio();
    showToast("Tarefa excluída com sucesso");
  }
}

/* --- HELPERS: SUB-ABA 2 (BLOCO DE NOTAS) --- */
function quickToggleNotePin(noteIdx){
  const note = blocoNotas[noteIdx];
  if(!note) return;
  note.fixada = !note.fixada;
  saveAppState();
  renderObservacoes();
  showToast(note.fixada ? `Nota "${note.titulo.substring(0,25)}..." fixada no topo` : "Nota desafixada");
}

function copyNoteContent(noteIdx){
  const note = blocoNotas[noteIdx];
  if(!note) return;
  const textToCopy = `${note.titulo}\n${'='.repeat(note.titulo.length)}\nPasta: ${note.pasta} | Tags: ${(note.tags||[]).join(' ')}\n\n${note.conteudo}`;
  navigator.clipboard.writeText(textToCopy).then(()=>{
    showToast("Conteúdo da nota copiado para a área de transferência!");
  }).catch(()=>{
    showToast("Texto da nota pronto para cópia");
  });
}

function deleteNote(noteIdx){
  const note = blocoNotas[noteIdx];
  if(!note) return;
  if(confirm(`Deseja realmente excluir a nota "${note.titulo}"?`)){
    blocoNotas.splice(noteIdx, 1);
    saveAppState();
    renderObservacoes();
    renderRelatorio();
    showToast("Nota excluída do bloco");
  }
}

/* --- HELPERS: SUB-ABA 3 (ANOTAÇÕES SECRETARIA) --- */
function deleteSecNote(secNoteIdx){
  const secNote = secretariasNotas[secNoteIdx];
  if(!secNote) return;
  if(confirm(`Deseja realmente excluir esta anotação da ${secNote.secretaria}?`)){
    secretariasNotas.splice(secNoteIdx, 1);
    saveAppState();
    renderObservacoes();
    renderRelatorio();
    showToast("Anotação excluída");
  }
}

/* --- MODELOS DE ROTINA PRONTOS (TEMPLATES) --- */
const ROUTINE_TEMPLATES = [
  {
    key: "preventiva_cpd",
    titulo: "Revisão Preventiva Semanal do CPD e Servidores",
    tipo: "Manutenção Preventiva",
    setor: "Sec. de Administração",
    descricao: "Checagem de exaustores, temperatura, cabos de manobra Cat6 e baterias dos nobreaks senoidais da sala de servidores.",
    itens: [
      "Conferir luzes de alerta e integridade do RAID nos servidores principais",
      "Aspirar filtros de poeira frontais e verificar ventoinhas de exaustão",
      "Testar chaveamento e tempo de comutação do Nobreak 3kVA",
      "Checar temperatura do ambiente (deve permanecer entre 18°C e 22°C)",
      "Verificar status dos links de fibra e rádios de redundância no switch gerenciável"
    ]
  },
  {
    key: "formatacao_estacao",
    titulo: "Formatação e Preparação de Estação de Trabalho",
    tipo: "Instalação & Configuração",
    setor: "Sec. de Educação",
    descricao: "Montagem de gabinete, instalação da imagem Windows homologada, ingresso no domínio e entrega com termo de responsabilidade.",
    itens: [
      "Instalar imagem corporativa Windows 11 com partições limpas",
      "Aplicar padrão de nomenclatura no domínio: PREF-[SETOR]-[PAT]",
      "Ingressar máquina no Active Directory da Prefeitura",
      "Instalar softwares padrão: Chrome, LibreOffice/M365, Acrobat Reader e antivírus corporativo",
      "Configurar impressoras de rede do setor e testar impressão",
      "Validar login do usuário e coletar assinatura no termo de guarda"
    ]
  },
  {
    key: "auditoria_backup",
    titulo: "Auditoria Mensal e Teste de Restauração de Backup",
    tipo: "Backup & Segurança",
    setor: "Sec. de Finanças",
    descricao: "Auditoria obrigatória para atendimento às exigências do Tribunal de Contas sobre consistência de backups fiscais.",
    itens: [
      "Extrair dump completo das bases PostgreSQL e sistemas contábeis",
      "Sincronizar cópia compactada e criptografada com a Nuvem Municipal",
      "Efetuar restauração em servidor virtual de teste e validar integridade dos índices",
      "Conferir retenção de cópias locais no storage NAS",
      "Emitir laudo técnico assinado e registrar na pasta de auditoria"
    ]
  },
  {
    key: "troca_suprimento",
    titulo: "Manutenção Corretiva e Troca de Peça/Suprimento",
    tipo: "Manutenção Corretiva",
    setor: "Sec. Municipal de Saúde",
    descricao: "Atendimento emergencial para substituição de componente defeituoso utilizando peças do almoxarifado de TI.",
    itens: [
      "Diagnosticar componente defeituoso na bancada de testes",
      "Retirar peça correspondente no almoxarifado (memória RAM/SSD/fonte)",
      "Substituir componente físico e renovar pasta térmica se aplicável",
      "Executar teste de estresse de 15 minutos e checar temperaturas",
      "Registrar movimentação de saída no controle de peças"
    ]
  }
];

function applyRoutineTemplate(templateKey){
  const tpl = ROUTINE_TEMPLATES.find(t=>t.key === templateKey);
  if(!tpl) return;
  const newTask = {
    id: `task-${Date.now()}`,
    titulo: tpl.titulo,
    descricao: tpl.descricao,
    setor: tpl.setor,
    tipo: tpl.tipo,
    tecnico: "Equipe de TI Municipal",
    data: new Date().toLocaleDateString('pt-BR'),
    horario: new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),
    patrimonio: "—",
    concluida: false,
    dataConclusao: "",
    observacoes: "Rotina gerada a partir do modelo padrão de inventário de TI.",
    itensChecklist: tpl.itens.map((txt, i)=>({
      id: `it-${Date.now()}-${i}`,
      texto: txt,
      concluido: false
    }))
  };
  tarefasRealizadas.unshift(newTask);
  saveAppState();
  state.obs.activeSubtab = "checklist";
  renderObservacoes();
  showToast(`Modelo aplicado com sucesso: "${tpl.titulo}"`);
}

function openRoutineTemplatesModal(){
  const html = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <p style="font-size:13px;color:var(--ink-soft);margin:0 0 4px;">
        Selecione um modelo de rotina técnica pronto para carregar instantaneamente uma tarefa com todos os itens de checklist homologados da Prefeitura:
      </p>
      ${ROUTINE_TEMPLATES.map(tpl=>`
        <div style="background:var(--surface-muted);border:1px solid var(--border);border-radius:var(--radius-md);padding:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;" class="template-pick-item" data-template-key="${tpl.key}">
          <div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="badge neutral">${tpl.tipo}</span>
              <span style="font-size:11.5px;color:var(--ink-faint);">${tpl.setor}</span>
            </div>
            <strong style="color:var(--ink);font-size:14px;display:block;margin-top:4px;">${tpl.titulo}</strong>
            <div style="font-size:12px;color:var(--ink-soft);margin-top:2px;">${tpl.itens.length} itens no checklist padrão</div>
          </div>
          <button class="btn btn-secondary" style="padding:6px 12px;font-size:12px;white-space:nowrap;">
            Aplicar Modelo
          </button>
        </div>
      `).join('')}
    </div>
  `;

  document.getElementById('drawerTitle').textContent = "Modelos Prontos de Rotina de TI";
  document.getElementById('drawerSubtitle').textContent = "Carregue rotinas operacionais com checklists detalhados";
  const body = document.getElementById('drawerBody');
  body.innerHTML = html;

  body.querySelectorAll('.template-pick-item').forEach(el=>{
    el.addEventListener('click', ()=>{
      const k = el.dataset.templateKey;
      closeDrawer();
      applyRoutineTemplate(k);
    });
  });

  const foot = document.getElementById('drawerFoot');
  foot.innerHTML = `<button class="btn btn-secondary" data-drawer-cancel style="width:100%;justify-content:center;">Fechar</button>`;
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('open');
}

/* =====================================================
   RENDERIZADORES DAS 3 SUB-ABAS
===================================================== */

/* --- SUB-ABA 1: TAREFAS REALIZADAS & CHECKLIST --- */
function renderSubtabChecklist(){
  const s = state.obs.checklist;
  const container = document.getElementById('checklist-tasks-container');
  if(!container) return;

  // Atualizar KPIs da sub-aba
  const totalTarefas = tarefasRealizadas.length;
  const concluidas = tarefasRealizadas.filter(t=>t.concluida).length;
  const pendentes = tarefasRealizadas.filter(t=>!t.concluida).length;
  const totalItensChecados = tarefasRealizadas.reduce((acc, t)=>{
    const items = t.itensChecklist || [];
    return acc + items.filter(i=>i.concluido).length;
  }, 0);

  const kpiTotEl = document.getElementById('chkKpiTotal');
  const kpiConEl = document.getElementById('chkKpiConcluidas');
  const kpiPenEl = document.getElementById('chkKpiPendentes');
  const kpiItensEl = document.getElementById('chkKpiItensTotais');
  if(kpiTotEl) kpiTotEl.textContent = totalTarefas;
  if(kpiConEl) kpiConEl.textContent = concluidas;
  if(kpiPenEl) kpiPenEl.textContent = pendentes;
  if(kpiItensEl) kpiItensEl.textContent = totalItensChecados;

  // Filtragem
  const filtered = tarefasRealizadas.filter(t=>{
    const q = (s.q || "").trim().toLowerCase();
    const matchQ = !q || [t.titulo, t.descricao, t.tecnico, t.observacoes, t.setor, t.patrimonio, ...(t.itensChecklist||[]).map(i=>i.texto)].join(' ').toLowerCase().includes(q);
    const matchTipo = !s.tipo || t.tipo === s.tipo;
    const matchSetor = !s.setor || t.setor === s.setor;
    const matchStatus = !s.status || (s.status === "concluida" ? t.concluida : !t.concluida);
    return matchQ && matchTipo && matchSetor && matchStatus;
  });

  const countEl = document.getElementById('chk-count');
  if(countEl) countEl.textContent = `${filtered.length} de ${tarefasRealizadas.length} tarefas`;

  if(!filtered.length){
    container.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Nenhuma tarefa ou checklist encontrado para os filtros aplicados.</div>`;
    return;
  }

  container.innerHTML = filtered.map(t=>{
    const taskIdx = tarefasRealizadas.indexOf(t);
    const items = Array.isArray(t.itensChecklist) ? t.itensChecklist : [];
    const doneCount = items.filter(i=>i.concluido).length;
    const pct = items.length ? Math.round((doneCount / items.length) * 100) : (t.concluida ? 100 : 0);
    const invItem = t.patrimonio && t.patrimonio !== "—" ? getInvByPatrimonio(t.patrimonio) : null;

    return `
      <div class="task-card ${t.concluida ? 'all-done' : ''}" data-task-id="${t.id}">
        <div class="task-header">
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="badge neutral" style="font-size:11px;">${t.tipo}</span>
              ${t.concluida ? '<span class="status-badge green">100% Concluída</span>' : '<span class="status-badge orange">Em Andamento</span>'}
            </div>
            <h3 class="task-title">${t.titulo}</h3>
          </div>
          <div style="display:flex;gap:4px;">
            <button class="row-btn" data-edit-task="${taskIdx}" title="Editar tarefa / checklist">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            </button>
            <button class="row-btn" data-del-task="${taskIdx}" title="Excluir tarefa" style="color:var(--red-700);">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
            </button>
          </div>
        </div>

        <div class="task-meta-row">
          <span>Setor: <strong>${t.setor}</strong></span>
          <span>·</span>
          <span>Técnico: <strong>${t.tecnico}</strong></span>
          <span>·</span>
          <span>Data: <strong>${t.data}${t.horario ? ' '+t.horario : ''}</strong></span>
        </div>

        ${t.descricao ? `<div style="font-size:12.5px;color:var(--ink-soft);line-height:1.4;">${t.descricao}</div>` : ''}

        ${invItem ? `
          <div class="obs-link-box" style="margin:2px 0;">
            <span>Equipamento: <strong>${invItem.patrimonio}</strong> (${invItem.equipamento})</span>
            <button class="btn btn-ghost" style="padding:2px 6px;font-size:11px;" data-jump-inventario="${inventario.indexOf(invItem)}">Ver no Inventário</button>
          </div>
        ` : ''}

        <!-- Barra de Progresso do Checklist -->
        <div class="task-progress-box">
          <div class="task-progress-head">
            <span>Checklist de Execução</span>
            <span style="color:${pct===100?'var(--green-700)':'var(--orange-700)'};">${doneCount} de ${items.length} itens (${pct}%)</span>
          </div>
          <div class="task-progress-bar">
            <div class="task-progress-fill" style="width:${pct}%;background:${pct===100?'var(--green-600)':'var(--orange-600)'};"></div>
          </div>
        </div>

        <!-- Lista de Itens do Checklist -->
        <div class="checklist-items-list">
          ${items.map((item, itemIdx)=>`
            <label class="checklist-item ${item.concluido ? 'done' : ''}" title="Clique para alternar status do item">
              <input type="checkbox" data-task-idx="${taskIdx}" data-item-idx="${itemIdx}" ${item.concluido ? 'checked' : ''}>
              <span>${item.texto}</span>
            </label>
          `).join('')}
        </div>

        <!-- Adicionar Item Rápido -->
        <div style="display:flex;gap:6px;">
          <input type="text" placeholder="+ Adicionar novo item ao checklist..." style="flex:1;padding:5px 8px;font-size:11.5px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface);" class="task-quick-item-input" data-task-input-idx="${taskIdx}">
          <button class="btn btn-secondary" style="padding:5px 8px;font-size:11px;" data-task-add-btn="${taskIdx}">Adicionar</button>
        </div>

        ${t.observacoes ? `
          <div style="background:rgba(217,119,6,0.06);border-left:3px solid #D97706;padding:8px 10px;border-radius:var(--radius-sm);font-size:11.5px;color:var(--ink);">
            <strong>Laudo Técnico / Observações:</strong> ${t.observacoes}
          </div>
        ` : ''}

        <div class="task-card-foot">
          <button class="btn btn-secondary" style="padding:4px 9px;font-size:11.5px;" data-task-toggle-all="${taskIdx}">
            ${t.concluida ? "Reabrir Tarefa" : "Marcar tudo como feito"}
          </button>
          ${t.dataConclusao ? `<span style="font-size:11px;color:var(--green-700);font-weight:600;display:inline-flex;align-items:center;gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Concluída em ${t.dataConclusao}</span>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

/* --- SUB-ABA 2: BLOCO DE NOTAS ORGANIZADO --- */
function renderSubtabNotas(){
  const s = state.obs.notas;
  const container = document.getElementById('notas-content-area');
  if(!container) return;

  // Barra de Pastas
  const foldersBar = document.getElementById('notes-folders-bar');
  if(foldersBar){
    const allCount = blocoNotas.length;
    let foldersHtml = `
      <button class="notes-folder-btn ${!s.pasta ? 'active' : ''}" data-notes-folder="">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
        <span>Todas as Pastas</span>
        <span class="notes-folder-count">${allCount}</span>
      </button>
    `;
    NOTAS_PASTAS.forEach(f=>{
      const count = blocoNotas.filter(n=>n.pasta === f).length;
      foldersHtml += `
        <button class="notes-folder-btn ${s.pasta === f ? 'active' : ''}" data-notes-folder="${f}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
          <span>${f}</span>
          <span class="notes-folder-count">${count}</span>
        </button>
      `;
    });
    foldersBar.innerHTML = foldersHtml;
  }
  const folderActiveLabel = document.getElementById('notas-folder-active-label');
  if(folderActiveLabel){
    folderActiveLabel.textContent = s.pasta ? s.pasta : `Todas (${blocoNotas.length})`;
  }

  // Tags Cloud das Notas
  const tagsMap = new Map();
  blocoNotas.forEach(n=>{
    (n.tags || []).forEach(t=>{
      const clean = t.trim();
      if(clean) tagsMap.set(clean, (tagsMap.get(clean) || 0) + 1);
    });
  });
  const tagsCloudEl = document.getElementById('notas-tags-cloud');
  if(tagsCloudEl){
    let cloudHtml = `<span style="font-size:11.5px;color:var(--ink-faint);margin-right:2px;">Tags:</span>`;
    cloudHtml += `<button class="tag-pill ${!s.tag ? 'active' : ''}" data-notes-tag="">Todas</button>`;
    Array.from(tagsMap.entries()).forEach(([tag, count])=>{
      cloudHtml += `<button class="tag-pill ${s.tag === tag ? 'active' : ''}" data-notes-tag="${tag}">${tag} <span style="opacity:0.75;font-size:10px;">(${count})</span></button>`;
    });
    tagsCloudEl.innerHTML = cloudHtml;
  }
  const tagActiveLabel = document.getElementById('notas-tag-active-label');
  if(tagActiveLabel){
    tagActiveLabel.textContent = s.tag ? `#${s.tag}` : `Todas (${tagsMap.size})`;
  }

  // Filtragem
  let filtered = blocoNotas.filter(n=>{
    const q = (s.q || "").trim().toLowerCase();
    const matchQ = !q || [n.titulo, n.conteudo, n.pasta, ...(n.tags||[])].join(' ').toLowerCase().includes(q);
    const matchPasta = !s.pasta || n.pasta === s.pasta;
    const matchTag = !s.tag || (n.tags || []).includes(s.tag);
    return matchQ && matchPasta && matchTag;
  });

  // Ordenação
  if(s.sort === "pin_first"){
    filtered.sort((a,b)=>(b.fixada ? 1 : 0) - (a.fixada ? 1 : 0));
  } else if(s.sort === "recent"){
    filtered.sort((a,b)=>(brDateToIso(b.dataModificacao || b.dataCriacao)||'').localeCompare(brDateToIso(a.dataModificacao || a.dataCriacao)||''));
  } else if(s.sort === "alpha"){
    filtered.sort((a,b)=>a.titulo.localeCompare(b.titulo));
  } else if(s.sort === "pasta"){
    filtered.sort((a,b)=>a.pasta.localeCompare(b.pasta));
  }

  const countEl = document.getElementById('notas-count');
  if(countEl) countEl.textContent = `${filtered.length} de ${blocoNotas.length} notas`;

  // Toggle botões de modo
  const modeCardsBtn = document.getElementById('notas-mode-cards-btn');
  const modeSplitBtn = document.getElementById('notas-mode-split-btn');
  if(modeCardsBtn) modeCardsBtn.classList.toggle('active', s.viewMode === 'cards');
  if(modeSplitBtn) modeSplitBtn.classList.toggle('active', s.viewMode === 'split');

  if(!filtered.length){
    container.innerHTML = `<div class="empty-state">Nenhuma nota encontrada no bloco para os filtros aplicados.</div>`;
    return;
  }

  // MODO PAINEL DIVIDIDO (SPLIT VIEW)
  if(s.viewMode === "split"){
    const activeNote = filtered.find(n=>n.id === s.activeNoteId) || filtered[0];
    const activeIdx = blocoNotas.indexOf(activeNote);

    container.innerHTML = `
      <div class="notes-split-wrap">
        <div class="notes-split-list">
          ${filtered.map(n=>{
            const idx = blocoNotas.indexOf(n);
            const isActive = n.id === activeNote.id;
            return `
              <div class="notes-split-item ${isActive ? 'active' : ''}" data-split-select-note="${n.id}">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:2px;">
                  <span style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;">${n.pasta}</span>
                  ${n.fixada ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--orange-700);" title="Fixada no topo"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' : ''}
                </div>
                <div class="notes-split-title">${n.titulo}</div>
                <div class="notes-split-meta">
                  <span>${n.dataModificacao || n.dataCriacao}</span>
                  <span>${(n.tags||[])[0] || ''}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="notes-split-view">
          <div class="split-reader-head">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="note-folder-tag">${activeNote.pasta}</span>
                ${activeNote.fixada ? '<span class="status-badge orange" style="font-size:11px;display:inline-flex;align-items:center;gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Fixada</span>' : ''}
                <span style="font-size:11.5px;color:var(--ink-faint);">Atualizada: ${activeNote.dataModificacao || activeNote.dataCriacao}</span>
              </div>
              <h2 class="split-reader-title">${activeNote.titulo}</h2>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-secondary" style="padding:6px 10px;font-size:12px;display:inline-flex;align-items:center;gap:5px;" data-note-pin="${activeIdx}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                ${activeNote.fixada ? "Desafixar" : "Fixar Nota"}
              </button>
              <button class="btn btn-secondary" style="padding:6px 10px;font-size:12px;" data-note-copy="${activeIdx}">
                Copiar Texto
              </button>
              <button class="btn btn-primary" style="padding:6px 12px;font-size:12px;" data-edit-note="${activeIdx}">
                Editar Nota
              </button>
            </div>
          </div>

          <div class="split-reader-body">${activeNote.conteudo}</div>

          <div style="display:flex;align-items:center;justify-content:space-between;padding-top:12px;border-top:1px solid var(--border);margin-top:auto;">
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              ${(activeNote.tags||[]).map(t=>`<span class="tag-pill" style="font-size:11px;">${t}</span>`).join('')}
            </div>
            <button class="btn btn-danger" style="padding:5px 9px;font-size:11.5px;" data-del-note="${activeIdx}">
              Excluir Nota
            </button>
          </div>
        </div>
      </div>
    `;
    return;
  }

  // MODO CARTÕES (CARDS GRID)
  container.innerHTML = `
    <div class="notes-grid">
      ${filtered.map(n=>{
        const noteIdx = blocoNotas.indexOf(n);
        return `
          <div class="note-card ${n.fixada ? 'pinned' : ''}" data-note-id="${n.id}">
            <button class="note-pin-badge" data-note-pin="${noteIdx}" title="${n.fixada ? 'Desafixar nota' : 'Fixar nota no topo'}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
              <span style="font-size:11px;">${n.fixada ? 'Fixada' : 'Fixar'}</span>
            </button>

            <div>
              <span class="note-folder-tag">${n.pasta}</span>
              <h3 class="note-title">${n.titulo}</h3>
            </div>

            <div class="note-body">${n.conteudo}</div>

            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              ${(n.tags||[]).map(t=>`<span class="tag-pill" data-notes-tag="${t}" style="font-size:10.5px;">${t}</span>`).join('')}
            </div>

            <div class="note-card-foot">
              <span>Atualizada: ${n.dataModificacao || n.dataCriacao}</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-ghost" style="padding:3px 7px;font-size:11.5px;" data-note-copy="${noteIdx}" title="Copiar texto completo">Copiar</button>
                <button class="row-btn" data-edit-note="${noteIdx}" title="Editar nota">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                </button>
                <button class="row-btn" data-del-note="${noteIdx}" title="Excluir nota" style="color:var(--red-700);">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

/* --- SUB-ABA 3: ANOTAÇÕES POR SECRETARIA --- */
const SEC_DESCRIPTIONS = {
  "Sec. de Administração": "Abriga o CPD central, servidores locais e switches principais. Coordena RH, folha e patrimônio municipal.",
  "Sec. de Comunicação": "Gestão do portal oficial, assessoria de imprensa, transmissões ao vivo e equipamentos multimídia.",
  "Sec. de Cultura e Esporte": "Coordenação de eventos culturais, praças esportivas, eventos cívicos e cadastros de projetos comunitários.",
  "Sec. de Desenvolvimento Econômico, Ciência e Tecnologia": "Fomento ao comércio local, atração de investimentos, Sala do Empreendedor e inovação tecnológica.",
  "Sec. de Desenvolvimento Rural": "Apoio ao produtor rural, patrulha mecanizada, poços artesianos e suporte a tablets de campo.",
  "Sec. de Desenvolvimento Social": "Acessos aos sistemas federais CadÚnico, CRAS, CREAS e atendimento continuado às famílias.",
  "Sec. de Educação": "Gestão escolar municipal, laboratórios de informática pedagógicos, matrículas e merenda escolar.",
  "Sec. de Finanças": "Arrecadação, tributos, IPTU, tesouraria, contabilidade e integração bancária SIAFIC/e-Fisco.",
  "Sec. de Desenvolvimento Urbano e Obras": "Acompanhamento de obras públicas, engenharia, aprovação de plantas e projetos em CAD/BIM.",
  "Sec. de Planejamento e Meio Ambiente": "Planejamento orçamentário, licenciamento ambiental, mapas urbanos e geoprocessamento.",
  "Sec. Municipal de Saúde": "Complexo de saúde com prontuário eletrônico e-SUS, farmácia municipal, regulação e postos de saúde.",
  "Sec. de Serviços Públicos": "Iluminação pública, limpeza urbana, pátio operacional de maquinário e atendimento 156 à população.",
  "Gabinete do Prefeito": "Despachos executivos, teleconferências com ministérios e suporte de TI prioritário e confidencial.",
  "Controladoria e Controle Interno": "Auditoria interna, transparência pública, fiscalização de licitações e conformidade com o TCE.",
  "Procuradoria-Geral do Município": "Processos judiciais eletrônicos (PJe, SAJ), assessoramento jurídico e ampla utilização de tokens A3.",
  "Coord. Municipal da Juventude": "Programas de inclusão digital para jovens, cursos profissionalizantes de TI e ações juvenis.",
  "Coord. Municipal da Mulher": "Atendimento e acolhimento especializado com sigilo e segurança rigorosa de registros.",
  "Fundo Previdenciário dos Servidores Municipais": "Gestão previdenciária própria, concessão de aposentadorias, cálculos atuariais e pensões.",
  "PROCON": "Defesa do consumidor, conciliação e mediação presencial/online integrada ao SINDEC / ProConsumidor."
};

function renderSubtabSecretarias(){
  const s = state.obs.secretarias;
  const currentSec = s.selectedSec || "Sec. de Administração";

  // Seletor de Secretarias
  const stripEl = document.getElementById('sec-selector-strip');
  if(stripEl){
    stripEl.innerHTML = SETORES.map(sec=>{
      const isActive = sec === currentSec;
      const countEq = inventario.filter(i=>i.setor === sec).length;
      const countUsr = usuarios.filter(u=>u.setor === sec).length;
      const countNotas = secretariasNotas.filter(n=>n.secretaria === sec).length;
      const sigla = SECRETARIAS_SIGLAS[sec] || "";

      return `
        <div class="sec-selector-card ${isActive ? 'active' : ''}" data-select-sec="${sec}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;">
            <span class="badge ${isActive ? 'green' : 'neutral'}" style="font-weight:700;font-size:11px;letter-spacing:0.04em;">${sigla}</span>
            <span style="font-size:11px;color:var(--ink-faint);">${countNotas} anotaç.</span>
          </div>
          <div class="sec-card-name" style="font-size:12.5px;line-height:1.25;margin-bottom:6px;">${sec}</div>
          <div class="sec-card-stats">
            <strong>${countEq}</strong> eq. · <strong>${countUsr}</strong> usr.
          </div>
        </div>
      `;
    }).join('');
  }

  // Dossiê da Secretaria Selecionada
  const dossierContainer = document.getElementById('sec-dossier-container');
  if(!dossierContainer) return;

  const secEqList = inventario.filter(i=>i.setor === currentSec);
  const secUsrList = usuarios.filter(u=>u.setor === currentSec);
  const secBkpList = backups.filter(b=>{
    const inv = getInvByPatrimonio(b.patrimonio);
    return inv ? inv.setor === currentSec : b.setor === currentSec;
  });
  const secRiskCount = secBkpList.filter(b=>b.riscoPerda === "Risco Alto").length;

  const allSecNotes = secretariasNotas.filter(n=>n.secretaria === currentSec);
  const filteredNotes = allSecNotes.filter(n=>{
    const q = (s.q || "").trim().toLowerCase();
    const matchQ = !q || [n.titulo, n.conteudo, n.categoria, n.autor].join(' ').toLowerCase().includes(q);
    const matchCat = !s.cat || n.categoria === s.cat;
    return matchQ && matchCat;
  });

  const desc = SEC_DESCRIPTIONS[currentSec] || "Setor municipal integrado à infraestrutura de TI.";

  dossierContainer.innerHTML = `
    <div class="sec-dossier-box">
      <div class="sec-dossier-header">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span class="badge green" style="font-size:11px;font-weight:700;letter-spacing:0.04em;">${SECRETARIAS_SIGLAS[currentSec] || 'ORG'}</span>
            <span style="font-size:11px;font-weight:700;color:var(--green-700);text-transform:uppercase;letter-spacing:0.04em;">Dossiê Técnico de TI</span>
          </div>
          <h2 class="sec-dossier-title">${currentSec}</h2>
          <div class="sec-dossier-desc">${desc}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary" data-new-sec-note="${currentSec}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
            Nova Anotação para esta Sec.
          </button>
        </div>
      </div>

      <!-- Live KPIs da Secretaria -->
      <div class="sec-kpi-row">
        <div class="sec-kpi-item">
          <div class="sec-kpi-val">${secEqList.length}</div>
          <div class="sec-kpi-lbl">Equipamentos no Inventário</div>
          <div style="font-size:11px;color:var(--green-700);font-weight:600;margin-top:2px;">
            ${secEqList.filter(i=>i.status==='Em uso'||i.status==='Ativo').length} ativos em operação
          </div>
        </div>
        <div class="sec-kpi-item">
          <div class="sec-kpi-val">${secUsrList.length}</div>
          <div class="sec-kpi-lbl">Servidores com Acessos Cadastrados</div>
          <div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">
            ${secUsrList.filter(u=>u.situacao==='Ativo').length} com acesso ativo
          </div>
        </div>
        <div class="sec-kpi-item">
          <div class="sec-kpi-val" style="color:${secRiskCount>0?'var(--orange-700)':'var(--green-700)'};">${secBkpList.length}</div>
          <div class="sec-kpi-lbl">Rotinas de Backup Analisadas</div>
          <div style="font-size:11px;color:${secRiskCount>0?'var(--orange-700)':'var(--ink-faint)'};font-weight:600;margin-top:2px;">
            ${secRiskCount > 0 ? `${secRiskCount} sob Risco Alto` : 'Todas em conformidade'}
          </div>
        </div>
        <div class="sec-kpi-item">
          <div class="sec-kpi-val">${allSecNotes.length}</div>
          <div class="sec-kpi-lbl">Anotações e Ocorrências Registradas</div>
          <div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">
            Histórico específico
          </div>
        </div>
      </div>

      <!-- Filtro de Categorias de Anotações -->
      <div class="filter-bar" style="margin-bottom:0;">
        <div class="search-field" style="max-width:280px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/></svg>
          <input type="text" id="sec-notes-search" placeholder="Buscar nas anotações desta secretaria..." value="${s.q || ''}">
        </div>
        <select class="filter-select" id="sec-notes-cat-filter">
          <option value="">Todas as categorias</option>
          ${SECRETARIAS_CATEGORIAS.map(c=>`<option value="${c}" ${s.cat===c?'selected':''}>${c}</option>`).join('')}
        </select>
        <span class="filter-count" style="margin-left:auto;">${filteredNotes.length} anotação(ões)</span>
      </div>

      <!-- Grid de Anotações da Secretaria -->
      ${filteredNotes.length ? `
        <div class="sec-notes-grid">
          ${filteredNotes.map(n=>{
            const idx = secretariasNotas.indexOf(n);
            return `
              <div class="sec-note-item">
                <div class="sec-note-head">
                  <span class="badge neutral">${n.categoria}</span>
                  <div style="display:flex;align-items:center;gap:6px;">
                    ${badge(n.prioridade)}
                    <button class="row-btn" data-edit-sec-note="${idx}" title="Editar anotação">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                    </button>
                    <button class="row-btn" data-del-sec-note="${idx}" title="Excluir anotação" style="color:var(--red-700);">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
                    </button>
                  </div>
                </div>
                <strong style="color:var(--ink);font-size:13.5px;line-height:1.3;">${n.titulo}</strong>
                <div style="font-size:12.5px;color:var(--ink-soft);line-height:1.45;white-space:pre-wrap;">${n.conteudo}</div>
                <div style="font-size:11px;color:var(--ink-faint);margin-top:auto;padding-top:6px;border-top:1px solid var(--border);">
                  Registrado por <strong>${n.autor || 'TI'}</strong> em ${n.data}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="empty-state" style="padding:24px 16px;">
          Nenhuma anotação técnica encontrada para os filtros selecionados na ${currentSec}.
          <div style="margin-top:8px;">
            <button class="btn btn-secondary" data-new-sec-note="${currentSec}">Criar primeira anotação</button>
          </div>
        </div>
      `}
    </div>
  `;

  // Listener para busca e categoria interna da secretaria
  const searchInput = document.getElementById('sec-notes-search');
  if(searchInput){
    searchInput.addEventListener('input', e=>{
      state.obs.secretarias.q = e.target.value;
      renderSubtabSecretarias();
    });
  }
  const catSelect = document.getElementById('sec-notes-cat-filter');
  if(catSelect){
    catSelect.addEventListener('change', e=>{
      state.obs.secretarias.cat = e.target.value;
      renderSubtabSecretarias();
    });
  }
}

/* --- RENDERIZADOR PRINCIPAL DO MÓDULO (COORDENADOR DAS 3 ABAS) --- */
function renderObservacoes(){
  const sub = state.obs.activeSubtab || "checklist";

  // Atualizar abas visuais
  document.querySelectorAll('.obs-tab-btn').forEach(b=>{
    b.classList.toggle('active', b.dataset.subtab === sub);
  });
  document.querySelectorAll('.obs-subtab-pane').forEach(p=>{
    p.classList.remove('active');
  });
  const currentPane = document.getElementById(`pane-${sub}`);
  if(currentPane) currentPane.classList.add('active');

  // Atualizar contadores das abas
  const bChk = document.getElementById('subtab-badge-checklist');
  const bNot = document.getElementById('subtab-badge-notas');
  const bSec = document.getElementById('subtab-badge-secretarias');
  if(bChk) bChk.textContent = tarefasRealizadas.length;
  if(bNot) bNot.textContent = blocoNotas.length;
  if(bSec) bSec.textContent = secretariasNotas.length;

  // Atualizar label do botão de ação primária do topo
  const primLabel = document.getElementById('obs-primary-btn-label');
  if(primLabel){
    if(sub === "checklist") primLabel.textContent = "Nova Tarefa / Checklist";
    else if(sub === "notas") primLabel.textContent = "Nova Nota no Bloco";
    else if(sub === "secretarias") primLabel.textContent = "Nova Anotação da Sec.";
  }

  // Renderizar o conteúdo da sub-aba ativa
  if(sub === "checklist") renderSubtabChecklist();
  else if(sub === "notas") renderSubtabNotas();
  else if(sub === "secretarias") renderSubtabSecretarias();
}

