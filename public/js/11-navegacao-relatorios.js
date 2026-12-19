/* =====================================================
   NAVEGAÇÃO ENTRE VIEWS
===================================================== */
const pageMeta = {
  dashboard:{title:"Dashboard", sub:"Panorama geral da infraestrutura de TI da prefeitura"},
  inventario:{title:"Inventário", sub:"Equipamentos e patrimônios de tecnologia por secretaria"},
  pecas:{title:"Peças", sub:"Componentes, peças de reposição e consumíveis sem tombamento"},
  usuarios:{title:"Operadors e Acessos", sub:"Servidores, equipamentos e sistemas utilizados"},
  backups:{title:"Backups por Equipamento", sub:"Análise de necessidade de backup por risco de perda de informação vinculada ao inventário"},
  observacoes:{title:"Central de Observações", sub:"Anotações técnicas, pendências e manutenções com organização flexível"},
  relatorios:{title:"Relatórios", sub:"Emissão de relatórios consolidados por período e dados selecionados"},
  banco:{title:"Banco de Dados", sub:"Importação, backup e zeragem dos dados do sistema"},
  nuvem:{title:"Nuvem & Sincronização Automática", sub:"Sincronização bidirecional em tempo real com Google Cloud Firestore"}
};

/* =====================================================
   RELATÓRIO DO PERÍODO E DADOS SELECIONADOS
===================================================== */
function brDateToIso(str){
  if(!str || str === "—") return null;
  const m = String(str).match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if(!m) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function isDateInRange(brDateStr, startIso, endIso){
  const iso = brDateToIso(brDateStr);
  if(!iso) return true;
  if(startIso && iso < startIso) return false;
  if(endIso && iso > endIso) return false;
  return true;
}

function formatIsoToBr(iso){
  if(!iso) return "—";
  const parts = iso.split("-");
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso;
}

function getFilteredReportData(){
  const startIso = document.getElementById('rep-date-start')?.value || "2025-01-01";
  const endIso = document.getElementById('rep-date-end')?.value || "2026-12-31";
  const setor = document.getElementById('rep-filter-setor')?.value || "";
  const selectedRams = getReportSelectedRams();
  const arm = document.getElementById('rep-filter-armazenamento')?.value || state.rep?.armazenamento || "";
  const status = document.getElementById('rep-filter-status')?.value || state.rep?.status || "";
  const risco = document.getElementById('rep-filter-risco')?.value || "";
  const pecasCat = document.getElementById('rep-filter-pecas-cat')?.value || "";

  const chkInv = document.getElementById('rep-chk-inv')?.checked ?? true;
  const chkPecas = document.getElementById('rep-chk-pecas')?.checked ?? true;
  const chkMov = document.getElementById('rep-chk-mov')?.checked ?? true;
  const chkBkp = document.getElementById('rep-chk-bkp')?.checked ?? true;
  const chkObs = document.getElementById('rep-chk-obs')?.checked ?? false;
  const chkUsr = false;
  const chkQuadroObs = document.getElementById('rep-chk-quadro-obs')?.checked ?? false;
  const chkNotas = document.getElementById('rep-chk-notas')?.checked ?? false;

  const headOrgao = (document.getElementById('rep-head-orgao')?.value || "Prefeitura Municipal — Sec. de Administração").trim();
  const headSetor = (document.getElementById('rep-head-setor')?.value || "Setor de Tecnologia da Informação — TI").trim();
  const headInfo = (document.getElementById('rep-head-info')?.value || "").trim();
  const headTitulo = (document.getElementById('rep-head-titulo')?.value || "Relatório Consolidado — InventárioTI").trim();
  const footResp = (document.getElementById('rep-foot-resp')?.value || "Setor de TI — Coord. de TI Municipal").trim();
  const footTexto = (document.getElementById('rep-foot-texto')?.value || "Documento oficial emitido pelo InventárioTI · Uso Interno").trim();
  const pdfOrient = document.getElementById('rep-pdf-orient')?.value || "landscape";

  const invRows = inventario.filter(r=>{
    const matchDate = isDateInRange(r.dataCadastro, startIso, endIso);
    const matchSetor = !setor || r.setor === setor;
    const matchStatus = !status || r.status === status;
    const matchRam = matchRamFilter(r.ram, selectedRams);
    const matchArm = matchArmazenamentoFilter(r, arm);
    return matchDate && matchSetor && matchStatus && matchRam && matchArm;
  });

  const pecasRows = pecasAvulsas.filter(r=>{
    const matchDate = isDateInRange(r.dataEntrada, startIso, endIso);
    const matchCat = !pecasCat || r.categoria === pecasCat;
    return matchDate && matchCat;
  });

  const movRows = [];
  pecasAvulsas.forEach(p => {
    (p.movimentacoes || []).forEach(m => {
      const matchDate = isDateInRange(m.data, startIso, endIso);
      const matchCat = !pecasCat || p.categoria === pecasCat;
      const invDest = getInvByPatrimonio(m.destino);
      const setorDest = invDest ? invDest.setor : (m.destino || "");
      const matchSetor = !setor ||
        (setorDest && setorDest.toLowerCase().includes(setor.toLowerCase())) ||
        (m.destino && m.destino.toLowerCase().includes(setor.toLowerCase())) ||
        (m.origem && m.origem.toLowerCase().includes(setor.toLowerCase()));
      if(matchDate && matchCat && matchSetor){
        movRows.push({
          data: m.data,
          pecaNome: p.nome,
          categoria: p.categoria,
          tipo: m.tipo,
          qtd: m.qtd,
          origem: m.origem || "Almoxarifado TI (Estoque Central)",
          destino: invDest ? `${m.destino} (${invDest.setor})` : (m.destino || "—"),
          responsavel: m.responsavel || "Setor de TI",
          motivo: m.motivo || "—"
        });
      }
    });
  });
  movRows.sort((a,b)=>{
    const isoA = brDateToIso(a.data) || "";
    const isoB = brDateToIso(b.data) || "";
    return isoB.localeCompare(isoA);
  });

  const bkpRows = backups.filter(r=>{
    const invItem = getInvByPatrimonio(r.patrimonio);
    const setorEq = invItem ? invItem.setor : r.setor;
    const ramEq = invItem ? invItem.ram : "";
    const matchDate = isDateInRange(r.ultimaExecucao, startIso, endIso);
    const matchSetor = !setor || setorEq === setor;
    const matchRam = matchRamFilter(ramEq, selectedRams);
    const matchArm = invItem ? matchArmazenamentoFilter(invItem, arm) : true;
    const matchRisco = !risco || r.riscoPerda === risco;
    return matchDate && matchSetor && matchRam && matchArm && matchRisco;
  });

  const usrRows = usuarios.filter(r=>{
    const matchDate = isDateInRange(r.dataRegistro, startIso, endIso);
    const matchSetor = !setor || r.setor === setor;
    return matchDate && matchSetor;
  });

  const obsRows = [];
  inventario.forEach(r=>{
    if(setor && r.setor !== setor) return;
    if(selectedRams.length && !matchRamFilter(r.ram, selectedRams)) return;
    if(arm && !matchArmazenamentoFilter(r, arm)) return;
    (r.historicoObservacoes || []).forEach(h=>{
      if(isDateInRange(h.data, startIso, endIso)){
        obsRows.push({
          patrimonio: r.patrimonio,
          equipamento: r.equipamento,
          setor: r.setor,
          data: h.data,
          texto: h.texto
        });
      }
    });
  });

  const quadroObsRows = [
    ...tarefasRealizadas.filter(t=>isDateInRange(t.data, startIso, endIso) && (!setor || t.setor === setor)).map(t=>({
      data: t.data,
      titulo: `[Checklist] ${t.titulo}`,
      conteudo: `${t.descricao || ''} (${(t.itensChecklist||[]).filter(i=>i.concluido).length}/${(t.itensChecklist||[]).length} itens concl.)${t.observacoes ? ' · Obs: ' + t.observacoes : ''}`,
      categoria: t.tipo || "Tarefa",
      setor: t.setor,
      prioridade: t.concluida ? "Baixa" : "Alta",
      status: t.concluida ? "Concluído" : "Pendente",
      patrimonio: t.patrimonio || "—"
    })),
    ...secretariasNotas.filter(s=>isDateInRange(s.data, startIso, endIso) && (!setor || s.secretaria === setor)).map(s=>({
      data: s.data,
      titulo: `[${s.secretaria}] ${s.titulo}`,
      conteudo: s.conteudo,
      categoria: s.categoria || "Anotação",
      setor: s.secretaria,
      prioridade: s.prioridade || "Média",
      status: "Ativo",
      patrimonio: "—"
    })),
    ...observacoesCadastradas.filter(r=>{
      const matchDate = isDateInRange(r.data, startIso, endIso);
      const matchSetor = !setor || r.setor === setor;
      return matchDate && matchSetor;
    })
  ];

  const notasRows = blocoNotas.filter(n=>{
    const matchDate = isDateInRange(n.dataModificacao || n.dataCriacao, startIso, endIso);
    return matchDate;
  });

  const ramText = selectedRams.length ? (selectedRams.length === 1 ? selectedRams[0] : `${selectedRams.length} selecionadas (${selectedRams.join(', ')})`) : "Todas";
  const armText = arm ? (arm === "SSD" ? "Apenas SSD" : (arm === "HD" ? "Apenas HD/HDD" : "Sem disco")) : "Todos (HD e SSD)";

  return {
    startIso, endIso, setor, selectedRams, ramText, arm, armText, status, risco, pecasCat,
    chkInv, chkPecas, chkMov, chkBkp, chkUsr, chkObs, chkQuadroObs, chkNotas,
    headOrgao, headSetor, headInfo, headTitulo, footResp, footTexto, pdfOrient,
    invRows, pecasRows, movRows, bkpRows, usrRows, obsRows, quadroObsRows, notasRows
  };
}

function computeResumoOperacionalRelatorio(d){
  let countHd = 0;
  let countSsd = 0;
  let countRam = 0;
  let countFontes = 0;
  let countFormatacao = 0;
  let countOutrasMod = 0;

  // Analisa todos os equipamentos filtrados e seus históricos de modificações físicas
  d.invRows.forEach(equip => {
    (equip.historicoModificacoes || []).forEach(m => {
      if(!isDateInRange(m.data, d.startIso, d.endIso)) return;
      const t = (m.tipoModificacao || '').toLowerCase();
      const pi = (m.pecaInstalada || '').toLowerCase();
      const pr = (m.pecaRetirada || '').toLowerCase();
      const mot = (m.motivo || '').toLowerCase();
      const obs = (m.observacoes || '').toLowerCase();

      if(t.includes('ssd') || pi.includes('ssd') || pr.includes('ssd')){
        countSsd++;
      } else if(t.includes('hd') || pi.includes('hd') || pr.includes('hd')){
        countHd++;
      }
      if(t.includes('ram') || pi.includes('ram') || pr.includes('ram') || pi.includes('ddr') || pr.includes('ddr')){
        countRam++;
      }
      if(t.includes('fonte') || pi.includes('fonte') || pr.includes('fonte')){
        countFontes++;
      }
      if(t.includes('format') || mot.includes('format') || obs.includes('format') || mot.includes('instalação do windows') || obs.includes('clonagem')){
        countFormatacao++;
      }
      if(!t.includes('ssd') && !t.includes('hd') && !t.includes('ram') && !t.includes('fonte')){
        countOutrasMod++;
      }
    });

    // Analisa observações do equipamento
    (equip.historicoObservacoes || []).forEach(h => {
      if(!isDateInRange(h.data, d.startIso, d.endIso)) return;
      const txt = (h.texto || '').toLowerCase();
      if(txt.includes('[modificação de peças]')) return;
      if(txt.includes('troca de hd') || txt.includes('trocado hd') || txt.includes('substituído hd')){
        countHd++;
      }
      if(txt.includes('ssd') && (txt.includes('instalad') || txt.includes('trocad') || txt.includes('colocad'))){
        countSsd++;
      }
      if(txt.includes('memória') || txt.includes('memoria') || txt.includes('ram')){
        if(txt.includes('trocad') || txt.includes('upgrade') || txt.includes('instalad') || txt.includes('adicionad')){
          countRam++;
        }
      }
      if(txt.includes('formatad') || txt.includes('formatação') || txt.includes('formatacao') || txt.includes('reinstalad')){
        countFormatacao++;
      }
    });
  });

  // Tarefas realizadas
  tarefasRealizadas.forEach(t => {
    if(!isDateInRange(t.data, d.startIso, d.endIso)) return;
    const txt = `${t.titulo} ${t.descricao || ''} ${t.observacoes || ''}`.toLowerCase();
    if(txt.includes('formatad') || txt.includes('formatação') || txt.includes('formatacao')){
      countFormatacao++;
    }
  });

  const totalModificacoes = countHd + countSsd + countRam + countFontes + countOutrasMod;
  return { countHd, countSsd, countRam, countFontes, countFormatacao, countOutrasMod, totalModificacoes };
}

function renderRelatorio(){
  const container = document.getElementById('reportPreview');
  if(!container) return;
  const d = getFilteredReportData();

  const riscoAltoCount = d.bkpRows.filter(b=>b.riscoPerda==="Risco Alto").length;
  const ssdCount = d.invRows.filter(r => (r.tipoArmazenamento?.includes('SSD') || r.armazenamento?.includes('SSD'))).length;
  const hdCount = d.invRows.filter(r => ((r.tipoArmazenamento?.includes('HD') || r.armazenamento?.includes('HD')) && !r.tipoArmazenamento?.includes('SSD') && !r.armazenamento?.includes('SSD'))).length;
  const resumoOp = computeResumoOperacionalRelatorio(d);

  const resumoCardHtml = `
    <div class="report-exec-summary-card">
      <div class="report-exec-summary-head">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
        <span>Resumo Executivo Operacional de TI no Período</span>
      </div>
      <div class="report-exec-summary-text">
        No período selecionado (<strong>${formatIsoToBr(d.startIso)} até ${formatIsoToBr(d.endIso)}</strong>), foram registradas <strong>${resumoOp.totalModificacoes} modificações de peças</strong> nos equipamentos (sendo <strong>${resumoOp.countHd} trocas de HD</strong>, <strong>${resumoOp.countSsd} upgrades para SSD</strong>, <strong>${resumoOp.countRam} modificações de memória RAM</strong>, <strong>${resumoOp.countFontes} trocas de fontes</strong>) e executadas <strong>${resumoOp.countFormatacao} formatações/instalações de sistemas</strong>.
      </div>
      <div class="report-exec-chips">
        <div class="exec-chip">💾 <strong>${resumoOp.countHd} HDs trocados</strong></div>
        <div class="exec-chip">⚡ <strong>${resumoOp.countSsd} SSDs instalados</strong></div>
        <div class="exec-chip">🧠 <strong>${resumoOp.countRam} Memórias RAM</strong></div>
        <div class="exec-chip">🔌 <strong>${resumoOp.countFontes} Fontes</strong></div>
        <div class="exec-chip">💻 <strong>${resumoOp.countFormatacao} Formatações</strong></div>
        <div class="exec-chip">📦 <strong>${d.movRows.length} Movimentações de peças</strong></div>
      </div>
    </div>
  `;

  let sectionsHtml = "";

  if(d.chkInv){
    sectionsHtml += `
      <div class="report-section">
        <h3>Inventário de TI e Hardware <span>${d.invRows.length} equipamento(s) no período</span></h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patrimônio</th><th>Equipamento</th><th>Setor</th><th>Usuário</th>
                <th>Processador</th><th>RAM (DDR)</th><th>Armazenamento (Disco)</th><th>Data Reg.</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${d.invRows.length ? d.invRows.map(r=>{
                const isSSD = (r.tipoArmazenamento?.includes('SSD') || r.armazenamento?.includes('SSD'));
                const isHD = ((r.tipoArmazenamento?.includes('HD') || r.armazenamento?.includes('HD')) && !isSSD);
                const armTag = isSSD ? '<span class="badge green" style="font-size:10px;padding:1px 5px;margin-right:4px;">SSD</span>' : (isHD ? '<span class="badge orange" style="font-size:10px;padding:1px 5px;margin-right:4px;">HD</span>' : '');
                const siglaBadge = SECRETARIAS_SIGLAS[r.setor] ? ` <span class="badge neutral" style="font-size:10px;padding:1px 5px;margin-left:3px;font-weight:700;">${SECRETARIAS_SIGLAS[r.setor]}</span>` : '';
                return `
                <tr>
                  <td><strong>${r.patrimonio}</strong></td>
                  <td>${r.equipamento}</td>
                  <td>${r.setor}${siglaBadge}</td>
                  <td>${r.usuario}</td>
                  <td class="cell-muted">${r.processador || "—"}</td>
                  <td><span class="badge neutral" style="font-weight:700;font-size:11px;">${r.ram || "—"}</span></td>
                  <td>${armTag}${r.armazenamento || "—"}${r.tipoArmazenamento && r.tipoArmazenamento !== r.armazenamento && r.tipoArmazenamento !== 'Não aplicável' ? ` <small class="cell-muted">(${r.tipoArmazenamento})</small>` : ''}</td>
                  <td class="cell-muted">${r.dataCadastro || "—"}</td>
                  <td>${badge(r.status)}</td>
                </tr>
              `;}).join('') : `<tr><td colspan="9"><div class="empty-state">Nenhum equipamento no período/filtro selecionado.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if(d.chkPecas){
    sectionsHtml += `
      <div class="report-section">
        <h3>Peças <span>${d.pecasRows.length} item(ns) cadastrado(s)</span></h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Peça / Componente</th><th>Categoria</th><th>Marca / Modelo</th><th>Qtd Estoque</th><th>Localização</th><th>Estado</th><th>Tipo / Especificação</th>
              </tr>
            </thead>
            <tbody>
              ${d.pecasRows.length ? d.pecasRows.map(p=>`
                <tr>
                  <td><strong>${p.nome}</strong></td>
                  <td>${p.categoria}</td>
                  <td class="cell-muted">${p.marcaModelo || "—"}</td>
                  <td><strong>${p.quantidade} un.</strong> ${Number(p.quantidade) <= 0 ? '<span class="status-badge red" style="margin-left:4px;">Esgotado</span>' : (Number(p.quantidade) <= 2 ? '<span class="status-badge orange" style="margin-left:4px;">Baixo</span>' : '<span class="status-badge green" style="margin-left:4px;">OK</span>')}</td>
                  <td>${p.localizacao}</td>
                  <td>${badge(p.estado)}</td>
                  <td><span class="badge neutral" style="font-weight:600;">${getPecaSpecDisplay(p)}</span></td>
                </tr>
              `).join('') : `<tr><td colspan="7"><div class="empty-state">Nenhuma peça avulsa encontrada no período/filtro selecionado.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if(d.chkMov){
    sectionsHtml += `
      <div class="report-section">
        <h3>Movimentações de Estoque de Peças (Almoxarifado) <span>${d.movRows.length} movimentação(ões) no período</span></h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th><th>Peça / Componente</th><th>Categoria</th><th>Tipo</th><th>Qtd</th><th>Origem</th><th>Destino (Patrimônio / Sec.)</th><th>Responsável</th><th>Motivo / Justificativa</th>
              </tr>
            </thead>
            <tbody>
              ${d.movRows.length ? d.movRows.map(m=>`
                <tr>
                  <td class="cell-muted">${m.data}</td>
                  <td><strong>${m.pecaNome}</strong></td>
                  <td><span class="badge neutral">${m.categoria}</span></td>
                  <td>${m.tipo === 'Entrada' ? '<span class="badge green">+ Entrada</span>' : '<span class="badge orange">- Saída</span>'}</td>
                  <td><strong>${m.qtd} un.</strong></td>
                  <td class="cell-muted">${m.origem}</td>
                  <td><strong>${m.destino}</strong></td>
                  <td>${m.responsavel}</td>
                  <td class="cell-muted" style="max-width:200px;">${m.motivo || "—"}</td>
                </tr>
              `).join('') : `<tr><td colspan="9"><div class="empty-state">Nenhuma movimentação de peças encontrada no período/filtro selecionado.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if(d.chkBkp){
    sectionsHtml += `
      <div class="report-section">
        <h3>Backups por Equipamento e Análise de Risco <span>${d.bkpRows.length} rotina(s) no período</span></h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Equipamento (Inventário)</th><th>Setor</th><th>Análise de necessidade</th>
                <th>Risco de perda</th><th>Cópia / Local</th><th>Última execução</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${d.bkpRows.length ? d.bkpRows.map(r=>{
                const invItem = getInvByPatrimonio(r.patrimonio);
                const nomeEq = invItem ? `${r.patrimonio} — ${invItem.equipamento}` : r.patrimonio;
                const setorEq = invItem ? invItem.setor : r.setor;
                return `
                  <tr>
                    <td><strong>${nomeEq}</strong></td>
                    <td>${setorEq}</td>
                    <td class="cell-muted">${r.analiseNecessidade}</td>
                    <td>${badge(r.riscoPerda)}</td>
                    <td class="cell-muted">${r.local}</td>
                    <td class="cell-muted">${r.ultimaExecucao}</td>
                    <td>${badge(r.status)}</td>
                  </tr>
                `;
              }).join('') : `<tr><td colspan="7"><div class="empty-state">Nenhum registro de backup no período/filtro selecionado.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if(d.chkUsr){
    sectionsHtml += `
      <div class="report-section">
        <h3>Operadors e Acessos <span>${d.usrRows.length} servidor(es) no período</span></h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Servidor</th><th>Setor</th><th>Equipamento</th><th>Sistemas</th><th>Tipo</th><th>Data</th><th>Situação</th>
              </tr>
            </thead>
            <tbody>
              ${d.usrRows.length ? d.usrRows.map(r=>`
                <tr>
                  <td>${r.servidor}</td>
                  <td>${r.setor}</td>
                  <td class="cell-muted">${r.computador}</td>
                  <td class="cell-muted">${r.sistemas}</td>
                  <td>${r.tipoAcesso}</td>
                  <td class="cell-muted">${r.dataRegistro || "—"}</td>
                  <td>${badge(r.situacao)}</td>
                </tr>
              `).join('') : `<tr><td colspan="7"><div class="empty-state">Nenhum acesso no período/filtro selecionado.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if(d.chkObs){
    sectionsHtml += `
      <div class="report-section">
        <h3>Histórico de Observações do Inventário no Período <span>${d.obsRows.length} ocorrência(s)</span></h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th><th>Patrimônio</th><th>Equipamento</th><th>Setor</th><th>Observação registrada</th>
              </tr>
            </thead>
            <tbody>
              ${d.obsRows.length ? d.obsRows.map(o=>`
                <tr>
                  <td class="cell-muted">${o.data}</td>
                  <td><strong>${o.patrimonio}</strong></td>
                  <td>${o.equipamento}</td>
                  <td>${o.setor}</td>
                  <td class="cell-muted">${o.texto}</td>
                </tr>
              `).join('') : `<tr><td colspan="5"><div class="empty-state">Nenhuma observação registrada no período selecionado.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if(d.chkQuadroObs){
    sectionsHtml += `
      <div class="report-section">
        <h3>Tarefas Realizadas, Anotações e Ocorrências <span>${d.quadroObsRows.length} registro(s)</span></h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th><th>Título e Conteúdo</th><th>Categoria</th><th>Setor</th><th>Prioridade</th><th>Status</th><th>Patrimônio</th>
              </tr>
            </thead>
            <tbody>
              ${d.quadroObsRows.length ? d.quadroObsRows.map(o=>`
                <tr>
                  <td class="cell-muted">${o.data}</td>
                  <td><strong>${o.titulo}</strong><div style="font-size:12px;color:var(--ink-soft);margin-top:2px;">${o.conteudo || ""}</div></td>
                  <td><span class="badge neutral">${o.categoria}</span></td>
                  <td>${o.setor || "Geral / TI"}</td>
                  <td>${badge(o.prioridade)}</td>
                  <td>${badge(o.status)}</td>
                  <td>${o.patrimonio && o.patrimonio !== "—" ? `<strong>${o.patrimonio}</strong>` : "—"}</td>
                </tr>
              `).join('') : `<tr><td colspan="7"><div class="empty-state">Nenhuma ocorrência registrada no período selecionado.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if(d.chkNotas){
    sectionsHtml += `
      <div class="report-section">
        <h3>Procedimentos e Base de Conhecimento TI (Bloco de Notas) <span>${d.notasRows.length} item(ns)</span></h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Procedimento / Título</th><th>Pasta / Categoria</th><th>Tags</th><th>Atualização</th><th>Resumo do Procedimento</th>
              </tr>
            </thead>
            <tbody>
              ${d.notasRows.length ? d.notasRows.map(n=>`
                <tr>
                  <td><strong>${n.titulo}</strong> ${n.fixada ? '<span class="badge neutral" style="font-size:10px;padding:1px 5px;">Fixado</span>' : ''}</td>
                  <td><span class="badge neutral">${n.pasta}</span></td>
                  <td class="cell-muted">${(n.tags||[]).join(' ')}</td>
                  <td class="cell-muted">${n.dataModificacao || n.dataCriacao || "—"}</td>
                  <td class="cell-muted" style="max-width:320px;white-space:normal;">${(n.conteudo || "").replace(/<[^>]+>/g, '').substring(0, 140)}${(n.conteudo||"").length > 140 ? '...' : ''}</td>
                </tr>
              `).join('') : `<tr><td colspan="5"><div class="empty-state">Nenhum procedimento encontrado no período selecionado.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  if(!sectionsHtml){
    sectionsHtml = `<div class="empty-state">Selecione pelo menos um módulo de dados acima para gerar o relatório.</div>`;
  }

  container.innerHTML = `
    <div class="report-pref-banner">
      <div class="report-pref-crest"><img src="/logo.png" alt="InventárioTI" style="width:100%;height:100%;object-fit:cover;border-radius:8px;"></div>
      <div style="flex:1;">
        <div class="report-pref-orgao">${d.headOrgao}</div>
        <div class="report-pref-setor">${d.headSetor}</div>
        ${d.headInfo ? `<div class="report-pref-info">${d.headInfo}</div>` : ''}
      </div>
      <div class="report-doc-meta">
        <div><strong>Emissão:</strong> ${new Date().toLocaleDateString('pt-BR')}</div>
        <div><strong>Setor filtrado:</strong> ${d.setor || "Todos os setores"} ${d.status ? `· <strong>Status:</strong> ${d.status}` : ''} ${d.pecasCat ? `· <strong>Cat. Peça:</strong> ${d.pecasCat}` : ''}</div>
        <div><strong>Filtro RAM:</strong> ${d.ramText} · <strong>Disco:</strong> ${d.armText} · <strong>Risco:</strong> ${d.risco || "Todos"}</div>
      </div>
    </div>

    <div class="report-doc-head" style="padding-top:0;">
      <div>
        <h2>${d.headTitulo}</h2>
        <div style="font-size:13px;color:var(--ink-soft);margin-top:4px;">
          Período analisado: <strong>${formatIsoToBr(d.startIso)}</strong> até <strong>${formatIsoToBr(d.endIso)}</strong>
        </div>
      </div>
    </div>

    <div class="report-kpi-row">
      <div class="report-kpi">
        <div class="rk-val">${d.invRows.length}</div>
        <div class="rk-lbl">Equipamentos no período</div>
      </div>
      <div class="report-kpi">
        <div class="rk-val" style="display:flex;gap:8px;align-items:baseline;justify-content:center;">
          <span style="color:var(--green-700);">${ssdCount} SSD</span>
          <span style="font-size:12px;color:var(--ink-faint);">|</span>
          <span style="color:var(--amber-700, #E4561B);">${hdCount} HD</span>
        </div>
        <div class="rk-lbl">Discos (SSD vs HD)</div>
      </div>
      <div class="report-kpi">
        <div class="rk-val" style="${riscoAltoCount > 0 ? 'color:var(--red-700);' : ''}">${riscoAltoCount}</div>
        <div class="rk-lbl">Equipamentos com Risco Alto</div>
      </div>
      <div class="report-kpi">
        <div class="rk-val">${d.bkpRows.length}</div>
        <div class="rk-lbl">Rotinas de backup avaliadas</div>
      </div>
      <div class="report-kpi">
        <div class="rk-val">${d.usrRows.length}</div>
        <div class="rk-lbl">Acessos de servidores</div>
      </div>
      <div class="report-kpi">
        <div class="rk-val" style="display:flex;gap:8px;align-items:baseline;justify-content:center;">
          <span style="color:var(--green-700);">${d.pecasRows.length} tipos</span>
          <span style="font-size:12px;color:var(--ink-faint);">|</span>
          <span style="color:var(--ink);">${d.movRows.length} mov.</span>
        </div>
        <div class="rk-lbl">Almoxarifado & Movimentações</div>
      </div>
    </div>

    ${resumoCardHtml}

    ${sectionsHtml}

    <div class="report-doc-foot">
      <div class="report-sign-box">
        ${d.footResp}
        <span>Responsável pela emissão / Conferência</span>
      </div>
      <div class="report-foot-text">
        <div>${d.footTexto}</div>
        <div>Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'})}</div>
      </div>
    </div>
  `;
  initTableDragScroll();
}

function exportRelatorioPDF(){
  if(!window.jspdf || !window.jspdf.jsPDF){
    showToast("Biblioteca jsPDF ainda está carregando. Tente novamente em instantes.");
    return;
  }
  const d = getFilteredReportData();
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: d.pdfOrient === "portrait" ? "portrait" : "landscape",
    unit: "mm",
    format: "a4"
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const usableW = pageW - marginX * 2;
  const emissionDateStr = `${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'})}`;

  function parseBadgeColors(val){
    const cls = badgeClass(val);
    if(cls === "green") return {bg:[222,230,218], fg:[69,96,73]};
    if(cls === "orange") return {bg:[241,220,193], fg:[166,92,44]};
    if(cls === "red") return {bg:[234,213,206], fg:[154,70,54]};
    return {bg:[231,229,218], fg:[88,91,78]};
  }

  /* Desenha os KPIs e título na página 1 abaixo do cabeçalho */
  let currentY = 42;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(36, 39, 31);
  doc.text(d.headTitulo, marginX, currentY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(88, 91, 78);
  const recorteStr = `Período: ${formatIsoToBr(d.startIso)} a ${formatIsoToBr(d.endIso)}   |   Setor: ${d.setor || "Todos"}   |   RAM: ${d.ramText}   |   Disco: ${d.armText}   |   Risco: ${d.risco || "Todos"}`;
  doc.text(recorteStr, marginX, currentY + 5);

  currentY += 9;

  /* 6 Cartões de KPI */
  const kpiGap = 3.5;
  const kpiW = (usableW - kpiGap * 5) / 6;
  const kpiH = 15;
  const riscoAltoCount = d.bkpRows.filter(b=>b.riscoPerda==="Risco Alto").length;
  const ssdCount = d.invRows.filter(r => (r.tipoArmazenamento?.includes('SSD') || r.armazenamento?.includes('SSD'))).length;
  const hdCount = d.invRows.filter(r => ((r.tipoArmazenamento?.includes('HD') || r.armazenamento?.includes('HD')) && !r.tipoArmazenamento?.includes('SSD') && !r.armazenamento?.includes('SSD'))).length;

  const kpis = [
    {val: String(d.invRows.length), lbl: "Equipamentos", alert: false},
    {val: `${ssdCount} SSD / ${hdCount} HD`, lbl: "Discos (SSD/HD)", alert: false},
    {val: String(riscoAltoCount), lbl: "Risco Alto", alert: riscoAltoCount > 0},
    {val: String(d.bkpRows.length), lbl: "Backups", alert: false},
    {val: String(d.usrRows.length), lbl: "Acessos Servid.", alert: false},
    {val: `${d.movRows.length} mov / ${d.pecasRows.length} peç`, lbl: "Almoxarifado", alert: false}
  ];

  kpis.forEach((k, i)=>{
    const x = marginX + i * (kpiW + kpiGap);
    doc.setFillColor(245, 244, 238);
    doc.setDrawColor(219, 216, 203);
    doc.roundedRect(x, currentY, kpiW, kpiH, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    if(k.alert) doc.setTextColor(154, 70, 54);
    else doc.setTextColor(36, 39, 31);
    doc.text(k.val, x + 4, currentY + 7);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(88, 91, 78);
    doc.text(k.lbl, x + 4, currentY + 12.2);
  });

  currentY += kpiH + 7;

  const commonMargin = { top: 38, bottom: 26, left: marginX, right: marginX };

  function addSectionHeader(title, countText){
    if(currentY > pageH - 42){
      doc.addPage();
      currentY = 40;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(46, 61, 52);
    doc.text(title, marginX, currentY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(139, 141, 126);
    doc.text(countText, pageW - marginX, currentY, {align:"right"});
    currentY += 2.5;
  }

  if(d.chkInv){
    addSectionHeader("1. Inventário de TI e Predefinições de Hardware", `${d.invRows.length} equipamento(s)`);
    doc.autoTable({
      startY: currentY,
      margin: commonMargin,
      head: [["Patrimônio", "Equipamento", "Setor", "Usuário", "Processador", "RAM (DDR)", "Armazenamento", "Data Reg.", "Status"]],
      body: d.invRows.length ? d.invRows.map(r=>{
        const isSSD = (r.tipoArmazenamento?.includes('SSD') || r.armazenamento?.includes('SSD'));
        const isHD = ((r.tipoArmazenamento?.includes('HD') || r.armazenamento?.includes('HD')) && !isSSD);
        const prefix = isSSD ? '[SSD] ' : (isHD ? '[HD] ' : '');
        return [
          r.patrimonio, r.equipamento, r.setor, r.usuario,
          r.processador || "—", r.ram || "—", `${prefix}${r.armazenamento || "—"}`,
          r.dataCadastro || "—", r.status
        ];
      }) : [["—", "Nenhum equipamento encontrado para o período/filtro selecionado", "", "", "", "", "", "", ""]],
      theme: "grid",
      styles: { font:"helvetica", fontSize:8, cellPadding:2.4, textColor:[36,39,31], lineColor:[219,216,203], lineWidth:0.2 },
      headStyles: { fillColor:[46,61,52], textColor:[255,255,255], fontStyle:"bold", fontSize:8 },
      alternateRowStyles: { fillColor:[249,248,244] },
      didParseCell: function(data){
        if(data.section === "body" && data.column.index === 8 && d.invRows.length){
          const c = parseBadgeColors(data.cell.raw);
          data.cell.styles.fillColor = c.bg;
          data.cell.styles.textColor = c.fg;
          data.cell.styles.fontStyle = "bold";
        }
      }
    });
    currentY = doc.lastAutoTable.finalY + 7;
  }

  if(d.chkPecas){
    addSectionHeader("Peças", `${d.pecasRows.length} item(ns)`);
    doc.autoTable({
      startY: currentY,
      margin: commonMargin,
      head: [["Peça / Componente", "Categoria", "Marca / Modelo", "Estoque", "Localização", "Estado", "Tipo / Especificação"]],
      body: d.pecasRows.length ? d.pecasRows.map(p=>[
        p.nome, p.categoria, p.marcaModelo || "—", `${p.quantidade} un`,
        p.localizacao, p.estado, getPecaSpecDisplay(p)
      ]) : [["—", "Nenhuma peça avulsa encontrada no período/filtro selecionado", "", "", "", "", ""]],
      theme: "grid",
      styles: { font:"helvetica", fontSize:8, cellPadding:2.4, textColor:[36,39,31], lineColor:[219,216,203], lineWidth:0.2 },
      headStyles: { fillColor:[46,61,52], textColor:[255,255,255], fontStyle:"bold", fontSize:8 },
      alternateRowStyles: { fillColor:[249,248,244] },
      didParseCell: function(data){
        if(data.section === "body" && d.pecasRows.length && data.column.index === 5){
          const c = parseBadgeColors(data.cell.raw);
          data.cell.styles.fillColor = c.bg;
          data.cell.styles.textColor = c.fg;
          data.cell.styles.fontStyle = "bold";
        }
      }
    });
    currentY = doc.lastAutoTable.finalY + 7;
  }

  if(d.chkMov){
    addSectionHeader("Movimentações de Estoque de Peças (Almoxarifado)", `${d.movRows.length} movimentação(ões)`);
    doc.autoTable({
      startY: currentY,
      margin: commonMargin,
      head: [["Data", "Peça / Componente", "Categoria", "Tipo", "Qtd", "Origem", "Destino", "Responsável", "Motivo"]],
      body: d.movRows.length ? d.movRows.map(m=>[
        m.data, m.pecaNome, m.categoria, m.tipo, `${m.qtd} un`,
        m.origem, m.destino, m.responsavel, m.motivo || "—"
      ]) : [["—", "Nenhuma movimentação de peças encontrada no período/filtro selecionado", "", "", "", "", "", "", ""]],
      theme: "grid",
      styles: { font:"helvetica", fontSize:7.2, cellPadding:2.2, textColor:[36,39,31], lineColor:[219,216,203], lineWidth:0.2 },
      headStyles: { fillColor:[46,61,52], textColor:[255,255,255], fontStyle:"bold", fontSize:7.5 },
      alternateRowStyles: { fillColor:[249,248,244] },
      didParseCell: function(data){
        if(data.section === "body" && d.movRows.length && data.column.index === 3){
          const isEntrada = data.cell.raw === "Entrada";
          data.cell.styles.fillColor = isEntrada ? [222,230,218] : [241,220,193];
          data.cell.styles.textColor = isEntrada ? [69,96,73] : [166,92,44];
          data.cell.styles.fontStyle = "bold";
        }
      }
    });
    currentY = doc.lastAutoTable.finalY + 7;
  }

  if(d.chkBkp){
    addSectionHeader("2. Backups por Equipamento e Análise de Risco de Perda", `${d.bkpRows.length} rotina(s)`);
    doc.autoTable({
      startY: currentY,
      margin: commonMargin,
      head: [["Equipamento (Inventário)", "Setor", "Análise de Necessidade (Dados)", "Risco de Perda", "Cópia / Local", "Freq.", "Última Execução", "Status"]],
      body: d.bkpRows.length ? d.bkpRows.map(r=>{
        const invItem = getInvByPatrimonio(r.patrimonio);
        const nomeEq = invItem ? `${r.patrimonio} — ${invItem.equipamento}` : r.patrimonio;
        const setorEq = invItem ? invItem.setor : r.setor;
        return [nomeEq, setorEq, r.analiseNecessidade, r.riscoPerda, r.local, r.frequencia, r.ultimaExecucao, r.status];
      }) : [["—", "Nenhum registro de backup no período/filtro selecionado", "", "", "", "", "", ""]],
      theme: "grid",
      styles: { font:"helvetica", fontSize:8, cellPadding:2.4, textColor:[36,39,31], lineColor:[219,216,203], lineWidth:0.2 },
      headStyles: { fillColor:[46,61,52], textColor:[255,255,255], fontStyle:"bold", fontSize:8 },
      alternateRowStyles: { fillColor:[249,248,244] },
      didParseCell: function(data){
        if(data.section === "body" && d.bkpRows.length && (data.column.index === 3 || data.column.index === 7)){
          const c = parseBadgeColors(data.cell.raw);
          data.cell.styles.fillColor = c.bg;
          data.cell.styles.textColor = c.fg;
          data.cell.styles.fontStyle = "bold";
        }
      }
    });
    currentY = doc.lastAutoTable.finalY + 7;
  }

  if(d.chkUsr){
    addSectionHeader("3. Operadors e Acessos Vinculados", `${d.usrRows.length} servidor(es)`);
    doc.autoTable({
      startY: currentY,
      margin: commonMargin,
      head: [["Servidor", "Setor", "Equipamento", "Sistemas Utilizados", "Tipo de Acesso", "Data", "Situação"]],
      body: d.usrRows.length ? d.usrRows.map(r=>[
        r.servidor, r.setor, r.computador, r.sistemas, r.tipoAcesso, r.dataRegistro || "—", r.situacao
      ]) : [["—", "Nenhum acesso encontrado no período/filtro selecionado", "", "", "", "", ""]],
      theme: "grid",
      styles: { font:"helvetica", fontSize:8, cellPadding:2.4, textColor:[36,39,31], lineColor:[219,216,203], lineWidth:0.2 },
      headStyles: { fillColor:[46,61,52], textColor:[255,255,255], fontStyle:"bold", fontSize:8 },
      alternateRowStyles: { fillColor:[249,248,244] },
      didParseCell: function(data){
        if(data.section === "body" && d.usrRows.length && data.column.index === 6){
          const c = parseBadgeColors(data.cell.raw);
          data.cell.styles.fillColor = c.bg;
          data.cell.styles.textColor = c.fg;
          data.cell.styles.fontStyle = "bold";
        }
      }
    });
    currentY = doc.lastAutoTable.finalY + 7;
  }

  if(d.chkObs){
    addSectionHeader("4. Histórico de Observações do Inventário no Período", `${d.obsRows.length} ocorrência(s)`);
    doc.autoTable({
      startY: currentY,
      margin: commonMargin,
      head: [["Data", "Patrimônio", "Equipamento", "Setor", "Observação Registrada"]],
      body: d.obsRows.length ? d.obsRows.map(o=>[
        o.data, o.patrimonio, o.equipamento, o.setor, o.texto
      ]) : [["—", "Nenhuma observação registrada no período selecionado", "", "", ""]],
      theme: "grid",
      styles: { font:"helvetica", fontSize:8, cellPadding:2.4, textColor:[36,39,31], lineColor:[219,216,203], lineWidth:0.2 },
      headStyles: { fillColor:[46,61,52], textColor:[255,255,255], fontStyle:"bold", fontSize:8 },
      alternateRowStyles: { fillColor:[249,248,244] }
    });
    currentY = doc.lastAutoTable.finalY + 7;
  }

  if(d.chkQuadroObs){
    addSectionHeader("Quadro Geral de Observações e Ocorrências", `${d.quadroObsRows.length} registro(s)`);
    doc.autoTable({
      startY: currentY,
      margin: commonMargin,
      head: [["Data", "Título e Conteúdo", "Categoria", "Setor", "Prioridade", "Status", "Patrimônio"]],
      body: d.quadroObsRows.length ? d.quadroObsRows.map(o=>[
        o.data, `${o.titulo}\n${o.conteudo ? (o.conteudo.length > 70 ? o.conteudo.substring(0,70) + '...' : o.conteudo) : ''}`,
        o.categoria, o.setor || "Geral", o.prioridade, o.status, (o.patrimonio && o.patrimonio !== "—") ? o.patrimonio : "—"
      ]) : [["—", "Nenhuma ocorrência registrada no período selecionado", "", "", "", "", ""]],
      theme: "grid",
      styles: { font:"helvetica", fontSize:7.5, cellPadding:2.4, textColor:[36,39,31], lineColor:[219,216,203], lineWidth:0.2 },
      headStyles: { fillColor:[46,61,52], textColor:[255,255,255], fontStyle:"bold", fontSize:8 },
      alternateRowStyles: { fillColor:[249,248,244] },
      didParseCell: function(data){
        if(data.section === "body" && d.quadroObsRows.length && (data.column.index === 4 || data.column.index === 5)){
          const c = parseBadgeColors(data.cell.raw);
          data.cell.styles.fillColor = c.bg;
          data.cell.styles.textColor = c.fg;
          data.cell.styles.fontStyle = "bold";
        }
      }
    });
    currentY = doc.lastAutoTable.finalY + 7;
  }

  if(d.chkNotas){
    addSectionHeader("Procedimentos e Base de Conhecimento TI (Bloco de Notas)", `${d.notasRows.length} item(ns)`);
    doc.autoTable({
      startY: currentY,
      margin: commonMargin,
      head: [["Procedimento / Título", "Pasta / Categoria", "Tags", "Atualização", "Resumo do Procedimento"]],
      body: d.notasRows.length ? d.notasRows.map(n=>[
        n.titulo, n.pasta, (n.tags||[]).join(' '), n.dataModificacao || n.dataCriacao || "—",
        (n.conteudo || "").replace(/<[^>]+>/g, '').substring(0, 95) + ((n.conteudo||"").length > 95 ? '...' : '')
      ]) : [["—", "Nenhum procedimento encontrado no período selecionado", "", "", ""]],
      theme: "grid",
      styles: { font:"helvetica", fontSize:7.5, cellPadding:2.4, textColor:[36,39,31], lineColor:[219,216,203], lineWidth:0.2 },
      headStyles: { fillColor:[46,61,52], textColor:[255,255,255], fontStyle:"bold", fontSize:8 },
      alternateRowStyles: { fillColor:[249,248,244] }
    });
    currentY = doc.lastAutoTable.finalY + 7;
  }

  /* Aplica Cabeçalho e Rodapé personalizados da Prefeitura em TODAS as páginas */
  const totalPages = doc.internal.getNumberOfPages();
  for(let p = 1; p <= totalPages; p++){
    doc.setPage(p);

    /* Faixa superior institucional */
    doc.setFillColor(46, 61, 52);
    doc.rect(0, 0, pageW, 4, "F");
    doc.setFillColor(166, 92, 44);
    doc.rect(0, 4, pageW, 1.2, "F");

    /* Brasão / Marca InventárioTI */
    doc.setFillColor(46, 61, 52);
    doc.roundedRect(marginX, 9, 12, 12, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(255, 255, 255);
    doc.text("INVENTÁRIOTI", marginX + 6, 16.5, {align:"center"});

    /* Textos personalizados do cabeçalho da Prefeitura */
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(46, 61, 52);
    doc.text(d.headOrgao, marginX + 15, 13);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(88, 91, 78);
    doc.text(d.headSetor, marginX + 15, 17.5);

    if(d.headInfo){
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(139, 141, 126);
      doc.text(d.headInfo, marginX + 15, 21.5);
    }

    /* Metadados à direita no cabeçalho */
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(88, 91, 78);
    doc.text(`Emissão: ${emissionDateStr}`, pageW - marginX, 13, {align:"right"});
    doc.text(`Página ${p} de ${totalPages}`, pageW - marginX, 17.5, {align:"right"});

    /* Linha divisória do cabeçalho */
    doc.setDrawColor(219, 216, 203);
    doc.setLineWidth(0.4);
    doc.line(marginX, 25, pageW - marginX, 25);

    /* Rodapé personalizado da Prefeitura */
    const footY = pageH - 18;
    doc.setDrawColor(219, 216, 203);
    doc.setLineWidth(0.3);
    doc.line(marginX, footY, pageW - marginX, footY);

    /* Linha de responsável/assinatura à esquerda do rodapé */
    doc.setDrawColor(88, 91, 78);
    doc.setLineWidth(0.25);
    doc.line(marginX, footY + 6, marginX + 68, footY + 6);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(36, 39, 31);
    doc.text(d.footResp, marginX, footY + 9.8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(139, 141, 126);
    doc.text("Responsável pela emissão / Conferência", marginX, footY + 13);

    /* Texto institucional à direita do rodapé */
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(88, 91, 78);
    if(d.footTexto){
      doc.text(d.footTexto, pageW - marginX, footY + 6.5, {align:"right"});
    }
    doc.setFontSize(7);
    doc.setTextColor(139, 141, 126);
    doc.text(`${d.headOrgao} · Página ${p} de ${totalPages}`, pageW - marginX, footY + 11.5, {align:"right"});
  }

  doc.save(`relatorio-inventarioti-${d.startIso || 'inicio'}-a-${d.endIso || 'fim'}.pdf`);
  showToast("Relatório PDF gerado com sucesso");
}

function exportRelatorioCSV(){
  const d = getFilteredReportData();
  const lines = [];
  lines.push(`"RELATORIO INVENTÁRIOTI - INVENTARIO DE TI - PERIODO: ${formatIsoToBr(d.startIso)} A ${formatIsoToBr(d.endIso)}"`);
  lines.push(`"Filtros aplicados - Setor: ${d.setor || 'Todos'} | RAM: ${d.ramText} | Armazenamento: ${d.armText} | Status: ${d.status || 'Todos'} | Risco: ${d.risco || 'Todos'}"`);
  lines.push("");

  if(d.chkInv){
    lines.push(`"--- INVENTARIO DE TI E HARDWARE ---"`);
    lines.push(`"Patrimonio";"Equipamento";"Setor";"Sigla";"Usuario";"Processador";"RAM";"Tipo Armazenamento";"Armazenamento";"Status";"Data Registro"`);
    d.invRows.forEach(r=>{
      lines.push([r.patrimonio,r.equipamento,r.setor,SECRETARIAS_SIGLAS[r.setor]||"",r.usuario,r.processador||"—",r.ram||"—",r.tipoArmazenamento||"—",r.armazenamento||"—",r.status,r.dataCadastro||"—"].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";"));
    });
    lines.push("");
  }
  if(d.chkPecas){
    lines.push(`"--- PECAS AVULSAS ARMAZENADAS (SEM TOMBAMENTO) ---"`);
    lines.push(`"Nome";"Categoria";"Marca/Modelo";"Quantidade";"Localizacao";"Estado";"Tipo_Especificacao"`);
    d.pecasRows.forEach(p=>{
      lines.push([p.nome,p.categoria,p.marcaModelo||"—",p.quantidade,p.localizacao,p.estado,getPecaSpecDisplay(p)].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";"));
    });
    lines.push("");
  }
  if(d.chkMov){
    lines.push(`"--- MOVIMENTACOES DE ESTOQUE DE PECAS (ALMOXARIFADO) ---"`);
    lines.push(`"Data";"Peca / Componente";"Categoria";"Tipo";"Quantidade";"Origem";"Destino";"Responsavel";"Motivo / Justificativa"`);
    d.movRows.forEach(m=>{
      lines.push([m.data,m.pecaNome,m.categoria,m.tipo,`${m.qtd} un`,m.origem,m.destino,m.responsavel,m.motivo||"—"].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";"));
    });
    lines.push("");
  }
  if(d.chkBkp){
    lines.push(`"--- BACKUPS POR EQUIPAMENTO E RISCO DE PERDA ---"`);
    lines.push(`"Patrimonio";"Equipamento";"Setor";"Analise de Necessidade";"Risco de Perda";"Local";"Frequencia";"Ultima Execucao";"Status"`);
    d.bkpRows.forEach(r=>{
      const invItem = getInvByPatrimonio(r.patrimonio);
      lines.push([r.patrimonio,invItem?invItem.equipamento:"—",invItem?invItem.setor:r.setor,r.analiseNecessidade,r.riscoPerda,r.local,r.frequencia,r.ultimaExecucao,r.status].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";"));
    });
    lines.push("");
  }
  if(d.chkUsr){
    lines.push(`"--- USUARIOS E ACESSOS ---"`);
    lines.push(`"Servidor";"Setor";"Equipamento";"Sistemas";"Tipo Acesso";"Situacao";"Data"`);
    d.usrRows.forEach(r=>{
      lines.push([r.servidor,r.setor,r.computador,r.sistemas,r.tipoAcesso,r.situacao,r.dataRegistro||"—"].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";"));
    });
    lines.push("");
  }
  if(d.chkObs){
    lines.push(`"--- HISTORICO DE OBSERVACOES NO PERIODO ---"`);
    lines.push(`"Data";"Patrimonio";"Equipamento";"Setor";"Observacao"`);
    d.obsRows.forEach(o=>{
      lines.push([o.data,o.patrimonio,o.equipamento,o.setor,o.texto].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";"));
    });
    lines.push("");
  }
  if(d.chkQuadroObs){
    lines.push(`"--- QUADRO DE OBSERVACOES E OCORRENCIAS ---"`);
    lines.push(`"Data";"Titulo";"Descricao";"Categoria";"Setor";"Prioridade";"Status";"Patrimonio"`);
    d.quadroObsRows.forEach(o=>{
      lines.push([o.data,o.titulo,o.conteudo||"",o.categoria,o.setor||"Geral",o.prioridade,o.status,o.patrimonio||"—"].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";"));
    });
    lines.push("");
  }
  if(d.chkNotas){
    lines.push(`"--- PROCEDIMENTOS E BASE DE CONHECIMENTO (BLOCO DE NOTAS) ---"`);
    lines.push(`"Titulo";"Pasta";"Tags";"Atualizacao";"Conteudo"`);
    d.notasRows.forEach(n=>{
      lines.push([n.titulo, n.pasta, (n.tags||[]).join(' '), n.dataModificacao || n.dataCriacao || "—", (n.conteudo||"").replace(/<[^>]+>/g, '')].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";"));
    });
  }

  const blob = new Blob(["\uFEFF" + lines.join("\n")], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `relatorio-ti-${d.startIso || 'inicio'}-a-${d.endIso || 'fim'}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("Relatório CSV exportado com sucesso");
}

function populateRamReportFilter(){
  populateReportSpecFilters();
}

function initTableDragScroll(){
  document.querySelectorAll('.table-wrap').forEach(wrap => {
    if(wrap._dragScrollInitialized) return;
    wrap._dragScrollInitialized = true;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    wrap.addEventListener('mousedown', (e) => {
      if(e.target.closest('button, a, input, select, textarea, details, label, .badge, .status-badge, .row-btn, .btn')) return;
      isDown = true;
      wrap.classList.add('is-dragging');
      startX = e.pageX - wrap.offsetLeft;
      scrollLeft = wrap.scrollLeft;
    });

    const stopDrag = () => {
      if(!isDown) return;
      isDown = false;
      wrap.classList.remove('is-dragging');
    };

    wrap.addEventListener('mouseleave', stopDrag);
    wrap.addEventListener('mouseup', stopDrag);

    wrap.addEventListener('mousemove', (e) => {
      if(!isDown) return;
      e.preventDefault();
      const x = e.pageX - wrap.offsetLeft;
      const walk = (x - startX) * 1.3;
      wrap.scrollLeft = scrollLeft - walk;
    });
  });
}

// Histórico de navegação para o botão Voltar
const HISTORICO_VIEWS = [];
let voltandoView = false;
let viewAtual = 'dashboard';
function atualizarBotaoVoltar(){
  const b = document.getElementById('btnVoltarPagina');
  if(b) b.style.display = HISTORICO_VIEWS.length ? 'inline-flex' : 'none';
}
function voltarPagina(){
  const anterior = HISTORICO_VIEWS.pop();
  if(!anterior) return;
  voltandoView = true;
  switchView(anterior);
  voltandoView = false;
}

function switchView(view){
  if((view === 'nuvem' || view === 'banco') && isEstagiario()) view = 'dashboard';
  if(!voltandoView && view !== viewAtual){ HISTORICO_VIEWS.push(viewAtual); if(HISTORICO_VIEWS.length > 30) HISTORICO_VIEWS.shift(); }
  viewAtual = view;
  atualizarBotaoVoltar();
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active', b.dataset.view===view));
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  const targetView = document.getElementById('view-'+view);
  if(targetView) targetView.classList.add('active');
  const meta = pageMeta[view];
  document.getElementById('pageTitle').textContent = meta ? meta.title : (view === 'nuvem' ? 'Nuvem & Sincronização Automática' : 'InventárioTI');
  if(view === 'relatorios'){
    renderRelatorio();
  }
  if(view === 'nuvem' && typeof renderCloudView === 'function'){
    renderCloudView();
  }
  setTimeout(initTableDragScroll, 30);
}

document.querySelectorAll('.nav-item').forEach(btn=>{
  btn.addEventListener('click', ()=>switchView(btn.dataset.view));
});

