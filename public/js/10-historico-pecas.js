/* =====================================================
   SISTEMA DE REGISTRO DE MODIFICAÇÕES DE PEÇAS & HISTÓRICO
   (Diferente da edição direta: é o registro da efetiva modificação
   física de peças por alguém, gerando histórico cronológico por equipamento)
===================================================== */
function renderModHistoryHtml(mods, equipIdx){
  if(!Array.isArray(mods) || mods.length === 0){
    return `
      <div style="background:var(--surface-muted);border:1px dashed var(--border);border-radius:var(--radius-sm);padding:14px;text-align:center;font-size:12px;color:var(--ink-faint);">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="margin-bottom:4px;display:block;margin-left:auto;margin-right:auto;opacity:0.6;"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
        Nenhuma modificação física de hardware registrada para este equipamento ainda.
        <div style="margin-top:8px;">
          <button type="button" class="btn btn-secondary" style="font-size:11.5px;padding:4px 10px;color:var(--green-800);border-color:var(--green-300);background:#f0fdf4;font-weight:600;" data-open-mod-for="${equipIdx}">
            Registrar primeira modificação de peças
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="mod-history-list" style="display:flex;flex-direction:column;gap:10px;margin-top:8px;">
      ${mods.map((m, mIndex)=>{
        const modId = m.id || `mod-${mIndex}-${Date.now()}`;
        if(!m.id) m.id = modId;
        const isSSD = (m.tipoModificacao || '').includes('SSD') || (m.pecaInstalada || '').includes('SSD');
        const badgeColor = isSSD ? 'var(--green-700)' : 'var(--blue-700, #1d4ed8)';
        const badgeBg = isSSD ? '#f0fdf4' : '#eff6ff';
        const badgeBorder = isSSD ? '#bbf7d0' : '#bfdbfe';
        return `
          <div class="mod-history-card" style="background:#fff;border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px;box-shadow:0 1px 3px rgba(0,0,0,0.03);">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:6px;">
              <div>
                <span class="badge" style="background:${badgeBg};color:${badgeColor};border:1px solid ${badgeBorder};font-weight:700;font-size:11px;">
                  ${m.tipoModificacao || 'Modificação de Peças'}
                </span>
                <span style="font-size:12px;color:var(--ink-faint);margin-left:6px;">
                  ${m.data} ${m.hora ? 'às ' + m.hora : ''}
                </span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-size:11.5px;color:var(--ink-soft);background:var(--surface-muted);padding:2px 7px;border-radius:4px;border:1px solid var(--border);">
                  👤 <strong>${m.responsavel || 'Responsável'}</strong>
                </span>
                <button type="button" class="btn-icon" data-del-mod-history="${equipIdx}:${modId}:${mIndex}" title="Excluir este registro do histórico" aria-label="Excluir este registro do histórico" style="background:#fee2e2;border:1px solid #fecaca;color:#b91c1c;cursor:pointer;padding:4px 7px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;transition:all 0.15s ease;">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="pointer-events:none;"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>

            <div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;background:var(--surface-muted);padding:8px 10px;border-radius:6px;">
              <div>
                <span style="color:var(--red-700);font-weight:600;">❌ Peça Retirada:</span>
                <div style="color:var(--ink);">${m.pecaRetirada && m.pecaRetirada !== '—' ? m.pecaRetirada : '<span style="color:var(--ink-faint);">(Apenas adição/expansão)</span>'}</div>
                ${m.destinoPecaRetirada && !m.destinoPecaRetirada.includes('Sem retirada') ? `<div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">Destino: ${m.destinoPecaRetirada}</div>` : ''}
              </div>
              <div>
                <span style="color:var(--green-700);font-weight:600;">✅ Peça Instalada:</span>
                <div style="color:var(--ink);font-weight:600;">${m.pecaInstalada || '—'}</div>
                ${m.pecaEstoqueId ? `<div style="font-size:11px;color:var(--green-700);font-weight:500;margin-top:2px;">✓ Baixado do Almoxarifado TI</div>` : ''}
              </div>
            </div>

            ${m.motivo ? `
              <div style="margin-top:6px;font-size:12px;color:var(--ink);">
                <strong style="color:var(--ink-soft);">Motivo / Diagnóstico:</strong> ${m.motivo}
              </div>
            ` : ''}

            ${m.observacoes ? `
              <div style="margin-top:4px;font-size:11.5px;color:var(--ink-soft);background:#fafaf8;padding:5px 8px;border-radius:4px;border-left:2px solid var(--border);">
                <strong>Observações:</strong> ${m.observacoes}
              </div>
            ` : ''}

            ${(m.specsNovas && (m.specsNovas.ram || m.specsNovas.armazenamento || m.specsNovas.tipoArmazenamento)) ? `
              <div style="margin-top:6px;font-size:11px;color:var(--ink-faint);display:flex;gap:8px;flex-wrap:wrap;border-top:1px dashed var(--border);padding-top:4px;">
                <span>⚡ Configuração resultante:</span>
                ${m.specsNovas.ram ? `<span>RAM: <strong style="color:var(--ink);">${m.specsNovas.ram}</strong></span>` : ''}
                ${m.specsNovas.armazenamento ? `<span>Disco: <strong style="color:var(--ink);">${m.specsNovas.armazenamento}</strong></span>` : ''}
                ${m.specsNovas.tipoArmazenamento ? `<span>(${m.specsNovas.tipoArmazenamento})</span>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

let pendingDeleteMod = null;

function deleteModificacaoRecord(equipIdentifier, modId, modIndex){
  let equip = null;
  let resolvedIdx = -1;
  
  if(equipIdentifier !== undefined && equipIdentifier !== null && !isNaN(Number(equipIdentifier))){
    resolvedIdx = Number(equipIdentifier);
    equip = inventario[resolvedIdx];
  }
  if(!equip && typeof equipIdentifier === 'string'){
    resolvedIdx = inventario.findIndex(i => i.patrimonio === equipIdentifier);
    if(resolvedIdx >= 0) equip = inventario[resolvedIdx];
  }
  if(!equip){
    resolvedIdx = inventario.findIndex(i => Array.isArray(i.historicoModificacoes) && i.historicoModificacoes.some((m, idx) => (m.id && String(m.id) === String(modId)) || idx === Number(modIndex)));
    if(resolvedIdx >= 0) equip = inventario[resolvedIdx];
  }

  if(!equip || !Array.isArray(equip.historicoModificacoes)) return;

  const targetMod = equip.historicoModificacoes.find((m, idx) => (m.id && String(m.id) === String(modId)) || idx === Number(modIndex)) || equip.historicoModificacoes[Number(modIndex)] || equip.historicoModificacoes[0];

  pendingDeleteMod = { equip, resolvedIdx, modId, modIndex, targetMod };

  const bodyEl = document.getElementById('modDeleteConfirmBody');
  if(bodyEl && targetMod){
    bodyEl.innerHTML = `
      Deseja realmente excluir esta modificação do histórico do equipamento <strong>${equip.patrimonio || equip.equipamento}</strong>?
      <div style="font-size:12px;color:var(--ink-soft);margin-top:8px;background:var(--surface-muted);padding:8px 10px;border-radius:4px;border:1px solid var(--border);">
        <strong>Tipo:</strong> ${targetMod.tipoModificacao || 'Modificação'}<br>
        <strong>Responsável:</strong> ${targetMod.responsavel || '—'} · <strong>Data:</strong> ${targetMod.data || '—'}<br>
        <strong>Peça:</strong> ${targetMod.pecaInstalada && targetMod.pecaInstalada !== '—' ? targetMod.pecaInstalada : (targetMod.pecaRetirada || '—')}
      </div>
    `;
  }

  const overlay = document.getElementById('modDeleteConfirmOverlay');
  if(overlay){
    overlay.classList.add('open');
    overlay.style.display = 'flex';
    overlay.style.opacity = '1';
    overlay.style.pointerEvents = 'auto';
  } else {
    executeDeleteModificacaoRecord();
  }
}

function closeModDeleteModal(){
  const overlay = document.getElementById('modDeleteConfirmOverlay');
  if(overlay){
    overlay.classList.remove('open');
    overlay.style.display = 'none';
    overlay.style.opacity = '0';
    overlay.style.pointerEvents = 'none';
  }
  pendingDeleteMod = null;
}

function executeDeleteModificacaoRecord(){
  if(!pendingDeleteMod) return;
  const { equip, resolvedIdx, modId, modIndex } = pendingDeleteMod;
  closeModDeleteModal();

  if(!equip || !Array.isArray(equip.historicoModificacoes)) return;

  if(modId && modId !== 'undefined' && modId !== 'null'){
    equip.historicoModificacoes = equip.historicoModificacoes.filter((m, idx) => {
      if(m.id && String(m.id) === String(modId)) return false;
      if(modIndex !== undefined && modIndex !== null && !isNaN(Number(modIndex)) && idx === Number(modIndex)) return false;
      return true;
    });
  } else if(modIndex !== undefined && modIndex !== null && !isNaN(Number(modIndex))){
    equip.historicoModificacoes.splice(Number(modIndex), 1);
  } else {
    equip.historicoModificacoes.shift();
  }

  saveAppState();
  if(resolvedIdx >= 0){
    openDetails("inventario", resolvedIdx);
  } else if(drawerState && drawerState.idx !== null && drawerState.idx !== undefined){
    openDetails("inventario", drawerState.idx);
  }
  renderRelatorio();
  showToast("Registro de modificação de peças excluído com sucesso.");
}

function openModificacaoDrawer(equipIdx, prefill){
  if(!inventario.length){
    showToast("Nenhum equipamento cadastrado no Inventário. Cadastre um item antes de registrar modificações.");
    return;
  }

  let resolvedIdx = equipIdx;
  if(resolvedIdx === null || resolvedIdx === undefined || isNaN(resolvedIdx)){
    if(prefill && prefill.patrimonio){
      const foundIdx = inventario.findIndex(i=>i.patrimonio === prefill.patrimonio);
      resolvedIdx = foundIdx >= 0 ? foundIdx : 0;
    } else {
      resolvedIdx = 0;
    }
  }
  if(resolvedIdx < 0 || resolvedIdx >= inventario.length) resolvedIdx = 0;

  drawerState = {module: "modificacao_pecas", idx: resolvedIdx, mode: "new"};

  const todayStr = new Date().toLocaleDateString('pt-BR');
  const nowTimeStr = new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
  const defaultResp = currentOperator ? currentOperator.nome : (usuarios.length ? usuarios[0].nome : "Responsável");

  document.getElementById('drawerTitle').textContent = "Registrar Modificação de Peças";
  const drawerSub = document.getElementById('drawerSubtitle');
  if(drawerSub) drawerSub.textContent = "Cadastro oficial de substituição, troca de hardware ou upgrade executado";

  renderModificacaoBody(resolvedIdx, {todayStr, nowTimeStr, defaultResp, ...(prefill || {})});

  const foot = document.getElementById('drawerFoot');
  foot.innerHTML = `
    <button type="button" class="btn btn-secondary" data-drawer-cancel>Cancelar</button>
    <button type="button" class="btn btn-primary" id="btn-submit-modificacao" style="background:var(--green-700);border-color:var(--green-700);">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6L9 17l-5-5"/></svg>
      Salvar e Registrar Modificação
    </button>
  `;

  document.getElementById('btn-submit-modificacao')?.addEventListener('click', handleSaveModificacao);

  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('open');
}

function renderModificacaoBody(resolvedIdx, initData){
  const body = document.getElementById('drawerBody');
  if(!body) return;

  const equip = inventario[resolvedIdx] || inventario[0];
  if(!equip) return;

  const todayStr = initData.todayStr || new Date().toLocaleDateString('pt-BR');
  const nowTimeStr = initData.nowTimeStr || new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
  const defaultResp = initData.defaultResp || (currentOperator ? currentOperator.nome : "Responsável");

  body.innerHTML = `
    <div class="mod-equip-card">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
        <div>
          <span class="badge neutral" style="font-weight:700;font-size:12px;">${equip.patrimonio}</span>
          <strong style="margin-left:6px;font-size:14px;color:var(--ink);">${equip.equipamento}</strong>
        </div>
        <div>${badge(equip.status)}</div>
      </div>
      <div style="font-size:12px;color:var(--ink-soft);margin-top:5px;">
        <strong>Setor:</strong> ${equip.setor} · <strong>Usuário:</strong> ${equip.usuario}
      </div>
      <div class="mod-specs-preview" style="margin-top:8px;padding:8px 10px;background:#fff;border:1px solid var(--border);border-radius:6px;font-size:12px;">
        <div style="font-weight:600;color:var(--ink);margin-bottom:3px;">Especificações Atuais do Equipamento:</div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;color:var(--ink-soft);">
          <span>🧠 <strong>RAM:</strong> ${equip.ram || '—'}</span>
          <span>💾 <strong>Disco:</strong> ${equip.armazenamento || '—'} (${equip.tipoArmazenamento || '—'})</span>
          <span>⚡ <strong>Processador:</strong> ${equip.processador || '—'}</span>
        </div>
      </div>
      <div style="margin-top:10px;">
        <label style="font-size:11.5px;font-weight:600;color:var(--ink-soft);display:block;margin-bottom:3px;">Equipamento alvo da modificação:</label>
        <select id="mod-equip-select" style="font-size:12.5px;padding:6px 10px;border-radius:4px;border:1px solid var(--border);width:100%;background:#fff;">
          ${inventario.map((item, i)=>`
            <option value="${i}" ${i===resolvedIdx?'selected':''}>${item.patrimonio} — ${item.equipamento} (${item.setor} - ${item.usuario})</option>
          `).join('')}
        </select>
      </div>
    </div>

    <div class="field">
      <label>Responsável pela Modificação <span style="color:var(--red-700);">*</span></label>
      <select id="mod-responsavel" style="width:100%;font-size:13px;padding:8px 10px;border-radius:var(--radius-sm);border:1px solid var(--border);background:#fff;cursor:pointer;">
        <optgroup label="Membros da Equipe / Operadors">
          ${operadoresCadastrados.map(o=>`<option value="${o.nome}" ${o.nome === defaultResp ? 'selected' : ''}>${o.nome} (${o.cargo || o.nivel || 'Equipe TI'})</option>`).join('')}
        </optgroup>
        ${usuarios.length ? `
          <optgroup label="Servidores / Operadors Cadastrados">
            ${usuarios.map(u=>`<option value="${u.nome}" ${u.nome === defaultResp ? 'selected' : ''}>${u.nome} (${u.setor || 'Servidor'})</option>`).join('')}
          </optgroup>
        ` : ''}
        <option value="__outro__">Outro (Digitar nome de outro responsável...)</option>
      </select>
      <div id="mod-resp-outro-wrap" style="display:none;margin-top:6px;">
        <input type="text" id="mod-responsavel-outro" placeholder="Digite o nome do responsável..." style="width:100%;font-size:12.5px;padding:7px 10px;border-radius:var(--radius-sm);border:1px solid var(--border);">
      </div>
      <div style="font-size:11px;color:var(--ink-faint);margin-top:3px;">O usuário ativo (${defaultResp}) foi selecionado por padrão, mas a lista permanece totalmente ativa para selecionar qualquer outro usuário ou servidor.</div>
    </div>

    <div class="field">
      <label>Data e Hora da Modificação <span style="color:var(--red-700);">*</span></label>
      <div style="display:flex;gap:8px;">
        <input type="text" id="mod-data-hora" value="${todayStr} ${nowTimeStr}" style="flex:1;">
        <button type="button" class="btn btn-secondary" id="mod-btn-agora" style="padding:6px 12px;font-size:12px;white-space:nowrap;">
          Agora
        </button>
      </div>
    </div>

    <div class="field">
      <label>Tipo / Natureza da Modificação <span style="color:var(--red-700);">*</span></label>
      <select id="mod-tipo">
        <option value="Troca de Disco / Upgrade para SSD">Troca de Disco / Upgrade para SSD</option>
        <option value="Upgrade de Memória RAM">Upgrade de Memória RAM</option>
        <option value="Substituição de Disco Rígido (HD)">Substituição de Disco Rígido (HD)</option>
        <option value="Substituição de Fonte de Alimentação">Substituição de Fonte de Alimentação</option>
        <option value="Substituição de Placa-mãe">Substituição de Placa-mãe</option>
        <option value="Substituição / Upgrade de Processador (CPU)">Substituição / Upgrade de Processador (CPU)</option>
        <option value="Instalação / Substituição de Placa de Vídeo (GPU)">Instalação / Substituição de Placa de Vídeo (GPU)</option>
        <option value="Manutenção Preventiva / Limpeza e Pasta Térmica">Manutenção Preventiva / Limpeza e Pasta Térmica</option>
        <option value="Instalação de Placa de Rede / Wi-Fi">Instalação de Placa de Rede / Wi-Fi</option>
        <option value="Troca de Gabinete / Chassi">Troca de Gabinete / Chassi</option>
        <option value="Outra Modificação de Hardware">Outra Modificação de Hardware</option>
      </select>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div class="field">
        <label>Peça Retirada / Substituída</label>
        <input type="text" id="mod-peca-retirada" placeholder="Ex.: HD Seagate 500GB SATA" value="">
        <div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">Deixe em branco se for apenas adição/expansão.</div>
      </div>
      <div class="field">
        <label>Destino da Peça Retirada</label>
        <select id="mod-destino-retirada">
          <option value="Descarte / Sucata (Defeito / Inutilizada)">Descarte / Sucata (Defeito / Inutilizada)</option>
          <option value="Bancada TI (Reserva técnica / Testes)">Bancada TI (Reserva técnica / Testes)</option>
          <option value="Retorno ao Almoxarifado TI (Funcional)">Retorno ao Almoxarifado TI (Funcional)</option>
          <option value="Não aplicável (Sem retirada)">Não aplicável (Sem retirada)</option>
        </select>
      </div>
    </div>

    <div class="field">
      <label>Peça Instalada / Nova Peça <span style="color:var(--red-700);">*</span></label>
      <input type="text" id="mod-peca-instalada" placeholder="Ex.: SSD Kingston A400 480GB SATA III" value="">
    </div>

    <div class="field" style="background:#f8fafc;padding:12px;border:1px solid #cbd5e1;border-radius:6px;">
      <label style="font-size:12.5px;color:var(--ink);display:flex;align-items:center;gap:6px;cursor:pointer;margin-bottom:6px;">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        Baixar peça do Almoxarifado TI (Peças)
      </label>
      <select id="mod-peca-estoque" style="font-size:12.5px;padding:7px 10px;border-radius:4px;border:1px solid var(--border);width:100%;background:#fff;">
        <option value="">Nenhuma (Peça externa ou não cadastrada no estoque)</option>
        ${pecasAvulsas.map(p=>`
          <option value="${p.id || p.nome}" data-peca-nome="${p.nome}" data-peca-qtd="${p.quantidade}">
            [${p.categoria}] ${p.nome} — (${p.quantidade} un em estoque)
          </option>
        `).join('')}
      </select>
      <div id="mod-estoque-hint" style="font-size:11px;color:var(--ink-faint);margin-top:4px;">
        Se selecionada uma peça do estoque, 1 unidade será descontada automaticamente com lançamento no histórico da peça.
      </div>
    </div>

    <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:14px;margin-top:4px;">
      <label style="display:flex;align-items:center;gap:8px;font-weight:600;font-size:13px;color:var(--green-900);cursor:pointer;">
        <input type="checkbox" id="mod-chk-auto-update" checked style="width:16px;height:16px;accent-color:var(--green-700);">
        Atualizar especificações do equipamento no Inventário automaticamente
      </label>
      <div id="mod-update-specs-fields" style="margin-top:12px;display:flex;flex-direction:column;gap:10px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="field" style="margin-bottom:0;">
            <label style="font-size:12px;">Nova Quantidade de RAM</label>
            <select id="mod-new-ram" style="font-size:12px;padding:7px 10px;">
              <option value="">Manter atual (${equip.ram || '—'})</option>
              ${(HARDWARE_PRESETS.ram || []).filter(r=>r!=="Personalizado (Digitar valor)").map(r=>`<option value="${r}">${r}</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin-bottom:0;">
            <label style="font-size:12px;">Tipo de Armazenamento</label>
            <select id="mod-new-tipo-arm" style="font-size:12px;padding:7px 10px;">
              <option value="">Manter atual (${equip.tipoArmazenamento || '—'})</option>
              ${(HARDWARE_PRESETS.tipoArmazenamento || []).map(t=>`<option value="${t}">${t}</option>`).join('')}
            </select>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="field" style="margin-bottom:0;">
            <label style="font-size:12px;">Novo Armazenamento (Disco)</label>
            <input type="text" id="mod-new-arm" placeholder="Ex.: SSD 480GB SATA" value="">
          </div>
          <div class="field" style="margin-bottom:0;">
            <label style="font-size:12px;">Novo Status do Equipamento</label>
            <select id="mod-new-status" style="font-size:12px;padding:7px 10px;">
              <option value="">Manter atual (${equip.status || 'Ativo'})</option>
              <option value="Ativo">Ativo</option>
              <option value="Em uso">Em uso</option>
              <option value="Manutenção">Manutenção</option>
              <option value="Inativo">Inativo</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <div class="field">
      <label>Motivo / Diagnóstico da Modificação <span style="color:var(--red-700);">*</span></label>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
        <button type="button" class="chip-btn mod-quick-chip" data-chip="Lentidão crítica / Travamentos no setor">Lentidão crítica</button>
        <button type="button" class="chip-btn mod-quick-chip" data-chip="Disco com Bad Blocks / Alerta SMART">Bad blocks no HD</button>
        <button type="button" class="chip-btn mod-quick-chip" data-chip="Upgrade preventivo de desempenho">Upgrade preventivo</button>
        <button type="button" class="chip-btn mod-quick-chip" data-chip="Fonte queimada após oscilação elétrica">Fonte queimada</button>
        <button type="button" class="chip-btn mod-quick-chip" data-chip="Manutenção preventiva e troca de pasta térmica">Manutenção preventiva</button>
        <button type="button" class="chip-btn mod-quick-chip" data-chip="Computador não dava vídeo / Bipando">Sem vídeo / Travando</button>
      </div>
      <textarea id="mod-motivo" placeholder="Descreva o motivo que levou à troca ou modificação da peça..."></textarea>
    </div>

    <div class="field">
      <label>Laudo Técnico / Observações da Execução</label>
      <textarea id="mod-observacoes" placeholder="Ex.: Clonagem de disco realizada com sucesso, Windows inicializando em 12s, entregue testado ao servidor."></textarea>
      <div style="margin-top:6px;">
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink-soft);cursor:pointer;">
          <input type="checkbox" id="mod-chk-add-obs" checked style="accent-color:var(--green-700);">
          Registrar também esta intervenção no histórico geral de observações do equipamento
        </label>
      </div>
    </div>
  `;

  // Listeners
  const equipSelect = body.querySelector('#mod-equip-select');
  if(equipSelect){
    equipSelect.addEventListener('change', ()=>{
      const newIdx = Number(equipSelect.value);
      drawerState.idx = newIdx;
      renderModificacaoBody(newIdx, {todayStr, nowTimeStr, defaultResp});
    });
  }

  const btnAgora = body.querySelector('#mod-btn-agora');
  if(btnAgora){
    btnAgora.addEventListener('click', ()=>{
      const d = new Date().toLocaleDateString('pt-BR');
      const t = new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
      const dtInput = body.querySelector('#mod-data-hora');
      if(dtInput){
        dtInput.value = `${d} ${t}`;
        showToast("Data e hora atualizadas para o momento atual.");
      }
    });
  }

  body.querySelectorAll('.mod-quick-chip').forEach(chip => {
    chip.addEventListener('click', ()=>{
      const motivoEl = body.querySelector('#mod-motivo');
      if(!motivoEl) return;
      const chipText = chip.dataset.chip || "";
      if(motivoEl.value.trim()){
        motivoEl.value = motivoEl.value.trim() + "; " + chipText;
      } else {
        motivoEl.value = chipText;
      }
      motivoEl.focus();
    });
  });

  const tipoSelect = body.querySelector('#mod-tipo');
  if(tipoSelect){
    tipoSelect.addEventListener('change', ()=>{
      const t = tipoSelect.value;
      const pecaInstEl = body.querySelector('#mod-peca-instalada');
      const newTipoArmEl = body.querySelector('#mod-new-tipo-arm');
      const newArmEl = body.querySelector('#mod-new-arm');

      if(t.includes('Upgrade para SSD')){
        if(pecaInstEl && !pecaInstEl.value) pecaInstEl.value = "SSD 480GB SATA III";
        if(newTipoArmEl) newTipoArmEl.value = "SSD SATA";
        if(newArmEl && !newArmEl.value) newArmEl.value = "SSD 480GB";
      } else if(t.includes('RAM')){
        if(pecaInstEl && !pecaInstEl.value) pecaInstEl.value = "Memória RAM 8GB DDR4";
      }
    });
  }

  const pecaEstoqueSelect = body.querySelector('#mod-peca-estoque');
  if(pecaEstoqueSelect){
    pecaEstoqueSelect.addEventListener('change', ()=>{
      const opt = pecaEstoqueSelect.selectedOptions[0];
      const pecaNome = opt ? opt.dataset.pecaNome : "";
      const pecaQtd = opt ? Number(opt.dataset.pecaQtd) : 0;
      const pecaInstEl = body.querySelector('#mod-peca-instalada');
      const hintEl = body.querySelector('#mod-estoque-hint');

      if(pecaNome){
        if(pecaInstEl) pecaInstEl.value = pecaNome;
        if(hintEl){
          hintEl.innerHTML = `<strong style="color:var(--green-700);">✓ 1 unidade será descontada</strong> do estoque (${pecaQtd} un atualmente ➔ restará ${Math.max(0, pecaQtd - 1)} un).`;
        }
      } else {
        if(hintEl){
          hintEl.textContent = "Se selecionada uma peça do estoque, 1 unidade será descontada automaticamente com lançamento no histórico da peça.";
        }
      }
    });
  }

  const chkAutoUpdate = body.querySelector('#mod-chk-auto-update');
  const updateFields = body.querySelector('#mod-update-specs-fields');
  if(chkAutoUpdate && updateFields){
    chkAutoUpdate.addEventListener('change', ()=>{
      updateFields.style.display = chkAutoUpdate.checked ? 'flex' : 'none';
    });
  }

  const modRespSelect = body.querySelector('#mod-responsavel');
  const modRespOutroWrap = body.querySelector('#mod-resp-outro-wrap');
  const modRespOutroInput = body.querySelector('#mod-responsavel-outro');
  if(modRespSelect && modRespOutroWrap){
    modRespSelect.addEventListener('change', ()=>{
      if(modRespSelect.value === '__outro__'){
        modRespOutroWrap.style.display = 'block';
        modRespOutroInput?.focus();
      } else {
        modRespOutroWrap.style.display = 'none';
      }
    });
  }
}

function handleSaveModificacao(){
  const { idx } = drawerState;
  const equip = inventario[idx];
  if(!equip){
    showToast("Nenhum equipamento selecionado para registrar a modificação.");
    return;
  }

  const respSelectEl = document.getElementById('mod-responsavel');
  let resp = '';
  if(respSelectEl){
    if(respSelectEl.value === '__outro__'){
      resp = (document.getElementById('mod-responsavel-outro')?.value || '').trim();
    } else {
      resp = (respSelectEl.value || '').trim();
    }
  }
  if(!resp){
    resp = currentOperator ? currentOperator.nome : 'Responsável';
  }
  if(!resp){
    showToast("Informe o responsável pela modificação.");
    document.getElementById('mod-responsavel')?.focus();
    return;
  }

  const dataHoraRaw = (document.getElementById('mod-data-hora')?.value || '').trim();
  const parts = dataHoraRaw.split(' ');
  const dataStr = parts[0] || new Date().toLocaleDateString('pt-BR');
  const horaStr = parts[1] || new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});

  const tipoMod = document.getElementById('mod-tipo')?.value || "Outra Modificação de Hardware";
  const pecaRetirada = (document.getElementById('mod-peca-retirada')?.value || '').trim();
  const destinoRetirada = document.getElementById('mod-destino-retirada')?.value || "Não aplicável (Sem retirada)";
  const pecaInstalada = (document.getElementById('mod-peca-instalada')?.value || '').trim();
  const pecaEstoqueId = document.getElementById('mod-peca-estoque')?.value || "";
  const motivo = (document.getElementById('mod-motivo')?.value || '').trim();
  const observacoes = (document.getElementById('mod-observacoes')?.value || '').trim();
  const chkAutoUpdate = document.getElementById('mod-chk-auto-update')?.checked ?? true;
  const chkAddObs = document.getElementById('mod-chk-add-obs')?.checked ?? true;

  if(!pecaInstalada && !pecaRetirada && !motivo){
    showToast("Informe pelo menos a peça instalada ou o motivo da modificação.");
    document.getElementById('mod-peca-instalada')?.focus();
    return;
  }

  const specsAnteriores = {
    ram: equip.ram || "—",
    armazenamento: equip.armazenamento || "—",
    tipoArmazenamento: equip.tipoArmazenamento || "—",
    especificacoes: equip.especificacoes || "—",
    status: equip.status || "Ativo"
  };

  const specsNovas = {};

  if(chkAutoUpdate){
    const newRam = document.getElementById('mod-new-ram')?.value || "";
    const newTipoArm = document.getElementById('mod-new-tipo-arm')?.value || "";
    const newArm = (document.getElementById('mod-new-arm')?.value || '').trim();
    const newStatus = document.getElementById('mod-new-status')?.value || "";

    if(newRam){
      equip.ram = newRam;
      specsNovas.ram = newRam;
      addHardwarePreset("ram", newRam);
    }
    if(newTipoArm){
      equip.tipoArmazenamento = newTipoArm;
      specsNovas.tipoArmazenamento = newTipoArm;
      addHardwarePreset("tipoArmazenamento", newTipoArm);
    }
    if(newArm){
      equip.armazenamento = newArm;
      specsNovas.armazenamento = newArm;
      addHardwarePreset("armazenamento", newArm);
    }
    if(newStatus){
      equip.status = newStatus;
      specsNovas.status = newStatus;
    }

    const partesSpecs = [];
    if(equip.processador && equip.processador !== "—") partesSpecs.push(equip.processador);
    if(equip.ram && equip.ram !== "—" && equip.ram !== "Não aplicável") partesSpecs.push(equip.ram);
    if(equip.armazenamento && equip.armazenamento !== "—" && equip.armazenamento !== "Não aplicável") partesSpecs.push(equip.armazenamento);
    if(equip.complemento && equip.complemento !== "—") partesSpecs.push(equip.complemento);
    if(partesSpecs.length){
      equip.especificacoes = partesSpecs.join(', ');
      specsNovas.especificacoes = equip.especificacoes;
    }
  }

  const modRecord = {
    id: `mod-${Date.now()}-${Math.random().toString(36).substr(2,5)}`,
    data: dataStr,
    hora: horaStr,
    responsavel: resp,
    tipoModificacao: tipoMod,
    pecaRetirada: pecaRetirada || "—",
    destinoPecaRetirada: destinoRetirada,
    pecaInstalada: pecaInstalada || "—",
    pecaEstoqueId: pecaEstoqueId || null,
    motivo: motivo || "Modificação técnica de hardware",
    observacoes: observacoes || "",
    specsAnteriores,
    specsNovas
  };

  if(!Array.isArray(equip.historicoModificacoes)) equip.historicoModificacoes = [];
  equip.historicoModificacoes.unshift(modRecord);

  if(chkAddObs){
    if(!Array.isArray(equip.historicoObservacoes)) equip.historicoObservacoes = [];
    const obsTexto = `[MODIFICAÇÃO DE PEÇAS] ${tipoMod}: ${pecaInstalada ? 'Instalado ' + pecaInstalada : ''}${pecaRetirada ? ' (Retirado ' + pecaRetirada + ')' : ''}. Responsável: ${resp}. Motivo: ${motivo || 'Intervenção técnica'}`;
    equip.historicoObservacoes.unshift({
      data: dataStr,
      texto: obsTexto
    });
  }

  if(pecaEstoqueId){
    const pecaObj = pecasAvulsas.find(p => p.id === pecaEstoqueId || p.nome === pecaEstoqueId);
    if(pecaObj){
      pecaObj.quantidade = Math.max(0, (Number(pecaObj.quantidade) || 0) - 1);
      if(!Array.isArray(pecaObj.movimentacoes)) pecaObj.movimentacoes = [];
      pecaObj.movimentacoes.unshift({
        data: dataStr,
        tipo: "Saída",
        qtd: 1,
        origem: "Almoxarifado TI (Estoque Central)",
        destino: `${equip.patrimonio} (${equip.equipamento}) - ${equip.setor}`,
        patrimonio: equip.patrimonio,
        secretaria: equip.setor,
        responsavel: resp,
        motivo: `Modificação de hardware no equipamento (${tipoMod}). ${motivo || ''}`
      });
    }
  }

  saveAppState();
  renderInventario();
  renderPecas();
  renderDashAlerts();
  renderRelatorio();

  showToast(`Modificação de peças registrada com sucesso para o patrimônio ${equip.patrimonio}!`);
  openDetails("inventario", idx);
}

function openDrawer(module, idx, prefill){
  if(module === "movimentacao"){
    openMovimentacaoDrawer(prefill);
    return;
  }
  if(module === "modificacao_pecas"){
    openModificacaoDrawer(idx, prefill);
    return;
  }
  drawerState = {module, idx, mode: (idx !== null && idx !== undefined) ? "edit" : "new"};
  const cfg = FORMS[module];
  const isEdit = idx !== null && idx !== undefined;
  const todayStr = new Date().toLocaleDateString('pt-BR');
  const nowTimeStr = new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
  let defaultNew = {};
  if(module === "inventario"){
    defaultNew = {dataCadastro: todayStr};
  } else if(module === "usuarios"){
    defaultNew = {dataRegistro: todayStr};
  } else if(module === "pecas"){
    defaultNew = {dataEntrada: todayStr};
  } else if(module === "backups"){
    defaultNew = {ultimaExecucao: `${todayStr} ${nowTimeStr}`};
  } else if(module === "tarefas"){
    defaultNew = {
      data: todayStr,
      horario: nowTimeStr,
      tecnico: (currentOperator ? currentOperator.nome : "Responsável"),
      tipo: "Manutenção Preventiva",
      setor: "Sec. de Administração",
      concluida: "Pendente / Em Andamento"
    };
  } else if(module === "bloco_notas"){
    defaultNew = {pasta: "Procedimentos & Tutoriais", cor: "emerald", fixada: "Não"};
  } else if(module === "secretarias_notas"){
    defaultNew = {
      data: todayStr,
      autor: (currentOperator ? currentOperator.nome : "Setor de TI"),
      prioridade: "Média",
      categoria: "Particularidade Local",
      secretaria: state.obs.secretarias.selectedSec || "Sec. de Administração"
    };
  } else if(module === "observacoes"){
    defaultNew = {
      prazo: todayStr,
      categoria: "Manutenção",
      prioridade: "Média",
      status: "Pendente",
      setor: "Geral / Setor de TI",
      cor: "yellow"
    };
  }
  const record = isEdit ? Object.assign({}, cfg.data()[idx]) : Object.assign(defaultNew, prefill || {});

  if(isEdit && module === "tarefas"){
    if(!record.itensTexto && Array.isArray(record.itensChecklist)){
      record.itensTexto = record.itensChecklist.map(i=>i.texto).join('\n');
    }
    if(record.concluida !== undefined && typeof record.concluida === 'boolean'){
      record.concluida = record.concluida ? "100% Concluída" : "Pendente / Em Andamento";
    }
  }
  if(isEdit && module === "bloco_notas"){
    if(typeof record.fixada === 'boolean'){
      record.fixada = record.fixada ? "Sim (Fixar no topo)" : "Não";
    }
    if(Array.isArray(record.tags)){
      record.tags = record.tags.join(', ');
    }
  }

  document.getElementById('drawerTitle').textContent = isEdit ? cfg.title.edit : cfg.title.new;
  document.getElementById('drawerSubtitle').textContent = cfg.subtitle;

  const body = document.getElementById('drawerBody');
  body.innerHTML = cfg.fields.map(f=>{
    let val = record[f.key] !== undefined ? record[f.key] : "";
    const isDateField = f.key.toLowerCase().includes('data') || f.key === 'prazo' || (f.placeholder && f.placeholder.includes('dd/mm/aaaa'));
    if(isDateField && (!val || val === "—")){
      val = todayStr;
      record[f.key] = todayStr;
    }

    if(f.type === "combo-hardware"){
      return renderComboField(f, val);
    }
    if(f.type === "select-equipamento"){
      const opts = inventario.map(item=>`<option value="${item.patrimonio}" ${item.patrimonio===val?'selected':''}>${item.patrimonio} — ${item.equipamento} (${item.setor})</option>`).join('');
      return `<div class="field"><label>${f.label}</label><select data-field="${f.key}"><option value="">Selecione um equipamento do inventário...</option>${opts}</select></div>`;
    }
    if(f.type === "number"){
      return `<div class="field"><label>${f.label}</label><input type="number" data-field="${f.key}" placeholder="${f.placeholder||''}" value="${val==='—'?'':val}" min="0"></div>`;
    }
    if(f.type === "select-peca"){
      const opts = pecasAvulsas.map(p=>`<option value="${p.nome}" ${p.nome===val?'selected':''}>${p.nome} (${p.quantidade} un em estoque)</option>`).join('');
      return `<div class="field"><label>${f.label}</label><select data-field="${f.key}"><option value="">Selecione uma peça avulsa...</option>${opts}</select></div>`;
    }
    if(f.type === "select-conditional"){
      const list = typeof f.options === "function" ? f.options() : f.options;
      const isCustomVal = val && val !== "—" && !list.includes(val);
      const selectedOption = isCustomVal ? list.find(o=>o.includes('Personalizado')) : val;
      const opts = list.map(o=>`<option value="${o}" ${(o===selectedOption || (isCustomVal && o.includes('Personalizado')))?'selected':''}>${o}</option>`).join('');
      const catVal = record.categoria || (module === "pecas" ? (PECAS_CATEGORIAS[0] || "RAM") : "");
      const isArm = String(catVal).toLowerCase().includes("armazenamento");
      const isRam = String(catVal).toUpperCase().includes("RAM");
      const wrapperClass = f.condition === "armazenamento" ? "field pecas-field-armazenamento" : "field pecas-field-ram";
      const isVisible = (f.condition === "armazenamento" && isArm) || (f.condition === "ram" && isRam);

      let customInputHtml = "";
      if(f.allowCustom || f.key === "quantidadeRam"){
        const customDisplay = (isCustomVal || (val && String(val).includes('Personalizado'))) ? 'block' : 'none';
        const customVal = isCustomVal ? val : '';
        customInputHtml = `
          <div class="field-custom-wrap" id="custom-wrap-${f.key}" style="display:${customDisplay};margin-top:7px;">
            <input type="text" data-custom-field="${f.key}" placeholder="Digite o valor personalizado (ex.: 512MB, 1GB, 768MB...)" value="${customVal}" style="font-size:12.5px;padding:7px 10px;background:#f9fbf9;border:1px solid #15803d;border-radius:6px;width:100%;">
            <div style="font-size:11px;color:var(--ink-soft);margin-top:3px;">Capacidade personalizada para esta memória RAM</div>
          </div>
        `;
      }

      return `<div class="${wrapperClass}" style="display:${isVisible ? 'block' : 'none'};"><label>${f.label}</label><select data-field="${f.key}"><option value="">Selecione...</option>${opts}</select>${customInputHtml}</div>`;
    }
    if(f.type === "select"){
      const list = typeof f.options === "function" ? f.options() : f.options;
      const opts = list.map(o=>{
        const sigla = SECRETARIAS_SIGLAS[o];
        const lbl = sigla ? `${o} (${sigla})` : o;
        return `<option value="${o}" ${o===val?'selected':''}>${lbl}</option>`;
      }).join('');
      const hintRisco = f.key === "riscoPerda" ? `<div class="obs-field-hint">Ex.: Docs críticos sem cópia em nuvem = Risco Alto; mesma situação com tudo salvo em nuvem = Risco Baixo.</div>` : "";
      return `<div class="field"><label>${f.label}</label><select data-field="${f.key}"><option value="">Selecione...</option>${opts}</select>${hintRisco}</div>`;
    }
    if(f.type === "textarea"){
      const histHtml = (isEdit && f.key === "observacoes") ? renderObsHistory(record.historicoObservacoes) : "";
      const hintHtml = (isEdit && f.key === "observacoes") ? `<div class="obs-field-hint">Ao alterar a observação atual, a anterior será movida para o histórico.</div>` : "";
      return `<div class="field"><label>${f.label}</label><textarea data-field="${f.key}" placeholder="${f.placeholder||''}">${val==='—'?'':val}</textarea>${hintHtml}${histHtml}</div>`;
    }

    if(isDateField){
      const displayDate = (val === '—' || !val) ? todayStr : val;
      return `
        <div class="field date-field-wrap">
          <label>${f.label}</label>
          <div style="position:relative;display:flex;align-items:center;">
            <input type="text" data-field="${f.key}" placeholder="${f.placeholder||'dd/mm/aaaa'}" value="${displayDate}" style="padding-right:75px;" autocomplete="off">
            <button type="button" class="btn-quick-date-today" data-for-field="${f.key}" title="Preencher com a data de hoje (${todayStr})" style="position:absolute;right:6px;background:#f0fdf4;border:1px solid #86efac;border-radius:4px;color:#15803d;cursor:pointer;padding:3px 8px;font-size:11px;font-weight:600;display:flex;align-items:center;gap:3px;transition:all 0.15s ease;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span>Hoje</span>
            </button>
          </div>
          <div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">Data atual predefinida. Digite livremente caso deseje uma data personalizada.</div>
        </div>
      `;
    }

    return `<div class="field"><label>${f.label}</label><input type="text" data-field="${f.key}" placeholder="${f.placeholder||''}" value="${val==='—'?'':val}"></div>`;
  }).join('');

  setupComboFields(body);

  body.querySelectorAll('.btn-quick-date-today').forEach(btn => {
    btn.addEventListener('click', ()=>{
      const fieldKey = btn.dataset.forField;
      const inp = body.querySelector(`[data-field="${fieldKey}"]`);
      if(inp){
        inp.value = todayStr;
        inp.focus();
        showToast(`Data atual (${todayStr}) preenchida.`);
      }
    });
  });

  if(module === "backups"){
    const eqSelect = body.querySelector('[data-field="patrimonio"]');
    const setorSelect = body.querySelector('[data-field="setor"]');
    if(eqSelect && setorSelect){
      eqSelect.addEventListener('change', ()=>{
        const invItem = getInvByPatrimonio(eqSelect.value);
        if(invItem) setorSelect.value = invItem.setor;
      });
    }
  }

  if(module === "pecas"){
    const catSelect = body.querySelector('[data-field="categoria"]');
    if(catSelect){
      const updateVisibility = ()=>{
        const v = catSelect.value || "";
        const isArm = v.toLowerCase().includes("armazenamento");
        const isRam = v.toUpperCase().includes("RAM");
        body.querySelectorAll('.pecas-field-armazenamento').forEach(el=>{
          el.style.display = isArm ? 'block' : 'none';
        });
        body.querySelectorAll('.pecas-field-ram').forEach(el=>{
          el.style.display = isRam ? 'block' : 'none';
        });
      };
      catSelect.addEventListener('change', updateVisibility);
      updateVisibility();
    }

    const ramSelect = body.querySelector('[data-field="quantidadeRam"]');
    const customWrap = body.querySelector('#custom-wrap-quantidadeRam');
    const customInput = body.querySelector('[data-custom-field="quantidadeRam"]');
    if(ramSelect && customWrap){
      const handleRamChange = ()=>{
        const isCustom = ramSelect.value.includes('Personalizado');
        customWrap.style.display = isCustom ? 'block' : 'none';
        if(isCustom && customInput){
          customInput.focus();
        }
      };
      ramSelect.addEventListener('change', handleRamChange);
      handleRamChange();
    }
  }

  const foot = document.getElementById('drawerFoot');
  foot.innerHTML = `
    <button class="btn btn-secondary" data-drawer-cancel>Cancelar</button>
    <button class="btn btn-primary" data-drawer-save>Salvar</button>
  `;

  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('open');
}

function closeDrawer(){
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('drawerOverlay').classList.remove('open');
  drawerState = {module:null, idx:null, mode:null};
}

function saveDrawer(){
  const {module, idx} = drawerState;
  if(!module) return;
  if(module === "movimentacao"){
    handleSaveMovimentacao();
    return;
  }
  if(module === "modificacao_pecas"){
    handleSaveModificacao();
    return;
  }
  const cfg = FORMS[module];
  const arr = cfg.data();
  const record = {};
  let hasEmpty = false;
  cfg.fields.forEach(f=>{
    const el = document.querySelector(`[data-field="${f.key}"]`);
    if(!el) return;
    const wrapper = el.closest('.field');
    const isHidden = wrapper && wrapper.style.display === 'none';
    let v = el.value ? el.value.trim() : "";
    if(isHidden){
      record[f.key] = "";
      return;
    }
    const customInput = wrapper ? wrapper.querySelector(`[data-custom-field="${f.key}"]`) : null;
    if(customInput && (v.includes('Personalizado') || (customInput.value.trim() && wrapper.querySelector('#custom-wrap-' + f.key)?.style.display !== 'none'))){
      v = customInput.value.trim();
    }
    if(!v) v = "—";
    if((!v || v === "—") && f.key !== "observacoes") hasEmpty = true;
    record[f.key] = v;
  });

  if(module === "inventario"){
    const pat = String(record.patrimonio || '').trim();
    const repetido = arr.some((x, i) => String(x.patrimonio || '').trim() === pat && i !== idx);
    if(pat && pat !== '—' && repetido){
      showToast('Já existe um equipamento com o tombamento ' + pat + '. Cada tombamento deve ser único.');
      return;
    }
  }
  const isEdit = idx !== null && idx !== undefined;
  if(module === "inventario"){
    ["equipamento","processador","ram","tipoArmazenamento","armazenamento","complemento"].forEach(k=>{
      if(record[k] && record[k] !== "—" && !record[k].includes("Personalizado")) addHardwarePreset(k, record[k]);
    });
    if(isEdit){
      const prev = arr[idx];
      const hist = Array.isArray(prev.historicoObservacoes) ? [...prev.historicoObservacoes] : [];
      if(prev.observacoes && prev.observacoes !== "—" && prev.observacoes !== record.observacoes){
        hist.unshift({data: new Date().toLocaleDateString('pt-BR'), texto: prev.observacoes});
      }
      record.historicoObservacoes = hist;
      record.historicoModificacoes = Array.isArray(prev.historicoModificacoes) ? prev.historicoModificacoes : [];
      backups.forEach(b=>{
        if(b.patrimonio === prev.patrimonio){
          b.patrimonio = record.patrimonio;
          b.setor = record.setor;
        }
      });
      usuarios.forEach(u=>{
        if(u.computador === prev.patrimonio){
          u.computador = record.patrimonio;
        }
      });
    }else{
      record.historicoObservacoes = [];
      record.historicoModificacoes = [];
    }
  } else if(module === "backups"){
    const invItem = getInvByPatrimonio(record.patrimonio);
    if(invItem && (!record.setor || record.setor === "—")){
      record.setor = invItem.setor;
    }
  } else if(module === "pecas"){
    if(record.origemFornecedor && record.origemFornecedor !== "—" && !record.origemFornecedor.includes("Personalizado")){
      addHardwarePreset("origemFornecedor", record.origemFornecedor);
    }
    const newQtd = Math.max(0, Number(record.quantidade) || 0);
    record.quantidade = newQtd;
    delete record.qtdMinima;
    delete record.compatibilidade;
    if(!record.id) record.id = isEdit ? arr[idx].id : `peca-${Date.now()}`;
    if(isEdit){
      record.movimentacoes = arr[idx].movimentacoes || [];
      const oldQtd = Number(arr[idx].quantidade) || 0;
      if(oldQtd !== newQtd){
        const delta = newQtd - oldQtd;
        record.movimentacoes.unshift({
          data: new Date().toLocaleDateString('pt-BR'),
          tipo: delta > 0 ? "Entrada" : "Saída",
          qtd: Math.abs(delta),
          origem: delta > 0 ? "Ajuste seguro em Edição" : "Almoxarifado TI",
          destino: delta > 0 ? "Almoxarifado TI" : "Ajuste seguro em Edição",
          motivo: `Ajuste de quantidade no ato de editar (${oldQtd} un ➔ ${newQtd} un)`,
          responsavel: "Setor de TI"
        });
      }
    } else {
      record.movimentacoes = [{
        data: record.dataEntrada || new Date().toLocaleDateString('pt-BR'),
        tipo: "Entrada",
        qtd: record.quantidade,
        origem: record.origemFornecedor || "Fornecedor / Entrada Inicial",
        destino: "Cadastro inicial no estoque",
        motivo: "Cadastro inicial da peça",
        responsavel: "Setor de TI"
      }];
    }
  } else if(module === "observacoes"){
    if(!record.id) record.id = isEdit ? arr[idx].id : `obs-${Date.now()}`;
    if(typeof record.tags === "string"){
      record.tags = record.tags.split(/[,\s]+/).map(t=>t.trim()).filter(Boolean).map(t=>t.startsWith('#')?t:`#${t}`);
    }
    if(isEdit){
      record.concluido = arr[idx].concluido;
    } else {
      record.concluido = record.status === "Concluído";
    }
  } else if(module === "tarefas"){
    if(!record.id) record.id = isEdit ? arr[idx].id : `task-${Date.now()}`;
    const rawItens = (record.itensTexto || "").split('\n').map(s=>s.trim()).filter(Boolean);
    const prevItems = (isEdit && arr[idx] && Array.isArray(arr[idx].itensChecklist)) ? arr[idx].itensChecklist : [];
    if(rawItens.length > 0){
      record.itensChecklist = rawItens.map((line, i)=>{
        const existing = prevItems.find(pi => pi.texto === line) || prevItems[i];
        return {
          id: existing ? existing.id : `it-${Date.now()}-${i}`,
          texto: line,
          concluido: existing ? existing.concluido : (record.concluida === "100% Concluída")
        };
      });
    } else if(isEdit && arr[idx].itensChecklist){
      record.itensChecklist = arr[idx].itensChecklist;
    } else {
      record.itensChecklist = [];
    }
    delete record.itensTexto;
    const isDone = record.concluida === "100% Concluída" || (record.itensChecklist.length > 0 && record.itensChecklist.every(i=>i.concluido));
    record.concluida = isDone;
    if(isDone && !record.dataConclusao){
      record.dataConclusao = new Date().toLocaleDateString('pt-BR') + ' às ' + new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    } else if(!isDone){
      record.dataConclusao = "";
    }
  } else if(module === "bloco_notas"){
    if(!record.id) record.id = isEdit ? arr[idx].id : `nota-${Date.now()}`;
    if(typeof record.tags === "string"){
      record.tags = record.tags.split(/[,\s]+/).map(t=>t.trim()).filter(Boolean).map(t=>t.startsWith('#')?t:`#${t}`);
    }
    record.fixada = record.fixada === "Sim (Fixar no topo)" || record.fixada === true;
    if(!isEdit){
      record.dataCriacao = new Date().toLocaleDateString('pt-BR');
    }
    record.dataModificacao = new Date().toLocaleDateString('pt-BR');
  } else if(module === "secretarias_notas"){
    if(!record.id) record.id = isEdit ? arr[idx].id : `sec-${Date.now()}`;
    if(!record.data || record.data === "—"){
      record.data = new Date().toLocaleDateString('pt-BR');
    }
  }

  if(record.setor) record.setor = normalizeSetor(record.setor);
  if(record.secretaria) record.secretaria = normalizeSetor(record.secretaria);

  if(isEdit){
    arr[idx] = record;
    showToast("Registro atualizado com sucesso");
  }else{
    arr.push(record);
    showToast("Registro adicionado com sucesso");
  }
  saveAppState();
  cfg.render();
  renderDashAlerts();
  renderRelatorio();
  closeDrawer();
}

