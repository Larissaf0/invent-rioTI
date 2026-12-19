/* =====================================================
   FORM CONFIG (para o painel de cadastro/edição)
===================================================== */
const FORMS = {
  inventario:{
    title:{new:"Novo item de inventário", edit:"Editar item de inventário", details:"Detalhes do equipamento"},
    subtitle:"Dados do equipamento, predefinição de hardware e alocação",
    fields:[
      {key:"patrimonio", label:"Nº de patrimônio", type:"text", placeholder:"Ex.: PAT-2213"},
      {key:"equipamento", label:"Equipamento (selecionar ou digitar novo)", type:"combo-hardware", preset:"equipamento", placeholder:"Selecione ou digite um novo equipamento..."},
      {key:"setor", label:"Setor", type:"select", options:()=>SETORES},
      {key:"usuario", label:"Usuário responsável", type:"text", placeholder:"Nome do servidor ou local"},
      {key:"processador", label:"Processador (Hardware)", type:"combo-hardware", preset:"processador", placeholder:"Ex.: Core i5"},
      {key:"ram", label:"Quantidade de RAM (info - DDR)", type:"combo-hardware", preset:"ram", placeholder:"Ex.: 8GB DDR4, 16GB DDR4, 32GB DDR4..."},
      {key:"tipoArmazenamento", label:"Tipo de armazenamento", type:"combo-hardware", preset:"tipoArmazenamento", placeholder:"Ex.: SSD NVMe M.2, SSD SATA, HD SATA..."},
      {key:"armazenamento", label:"Armazenamento / Capacidade", type:"combo-hardware", preset:"armazenamento", placeholder:"Ex.: SSD 256GB, SSD NVMe 512GB, HD 500GB..."},
      {key:"so", label:"Sistema operacional", type:"text", placeholder:"Ex.: Windows 11"},
      {key:"complemento", label:"Periférico / Outra especificação", type:"combo-hardware", preset:"complemento", placeholder:"Ex.: Laser monocromática ou —"},
      {key:"especificacoes", label:"Especificações técnicas (Resumo)", type:"text", placeholder:"Gerado automaticamente ou editável"},
      {key:"status", label:"Status", type:"select", options:()=>["Em uso","Ativo","Manutenção","Inativo"]},
      {key:"dataCadastro", label:"Data de registro", type:"text", placeholder:"dd/mm/aaaa"},
      {key:"observacoes", label:"Observações", type:"textarea", placeholder:"Opcional"}
    ],
    data:()=>inventario, render:()=>{ renderInventario(); renderBackups(); renderDashAlerts(); renderDashInventoryChart(); renderRelatorio(); }
  },
  usuarios:{
    title:{new:"Novo acesso", edit:"Editar acesso", details:"Detalhes do acesso"},
    subtitle:"Vínculo do servidor com equipamentos e sistemas",
    fields:[
      {key:"servidor", label:"Servidor", type:"text", placeholder:"Nome completo"},
      {key:"setor", label:"Setor", type:"select", options:()=>SETORES},
      {key:"computador", label:"Computador vinculado (Inventário)", type:"select", options:()=>["—", ...inventario.map(i=>i.patrimonio)]},
      {key:"sistemas", label:"Sistemas utilizados", type:"text", placeholder:"Ex.: SIGEduc / e-Fisco"},
      {key:"tipoAcesso", label:"Tipo de acesso", type:"select", options:()=>["Padrão","Administrador"]},
      {key:"situacao", label:"Situação", type:"select", options:()=>["Ativo","Suspenso","Pendente","Revogado"]},
      {key:"dataRegistro", label:"Data do vínculo/atualização", type:"text", placeholder:"dd/mm/aaaa"}
    ],
    data:()=>usuarios, render:()=>{ renderUsuarios(); renderRelatorio(); }
  },
  backups:{
    title:{new:"Nova análise e rotina de backup", edit:"Editar análise e rotina de backup", details:"Detalhes do backup por equipamento"},
    subtitle:"Análise de necessidade por risco de perda de informação vinculada ao equipamento",
    fields:[
      {key:"patrimonio", label:"Equipamento do Inventário", type:"select-equipamento"},
      {key:"setor", label:"Setor do equipamento", type:"select", options:()=>SETORES},
      {key:"analiseNecessidade", label:"Análise de necessidade (Dados e cópia)", type:"textarea", placeholder:"Ex.: PC da Sec. de Tributos com docs de contribuintes sem cópia em nuvem"},
      {key:"riscoPerda", label:"Risco de perda de informação", type:"select", options:()=>["Risco Alto","Risco Médio","Risco Baixo"]},
      {key:"local", label:"Cópia / Local de armazenamento", type:"select", options:()=>["Sem cópia em nuvem (Apenas local)","Nuvem (Backup Municipal)","Servidor local + nuvem","Servidor local","Nuvem externa (TJ)"]},
      {key:"tipo", label:"Tipo de backup", type:"select", options:()=>["Completo","Incremental","Sincronização em nuvem","Configuração"]},
      {key:"frequencia", label:"Frequência", type:"select", options:()=>["Diária","Semanal","Mensal"]},
      {key:"ultimaExecucao", label:"Última execução", type:"text", placeholder:"dd/mm/aaaa hh:mm"},
      {key:"status", label:"Status", type:"select", options:()=>["Concluído","Atrasado","Falhou"]}
    ],
    data:()=>backups, render:()=>{ renderBackups(); renderDashAlerts(); renderRelatorio(); }
  },
  pecas:{
    title:{new:"Nova peça avulsa armazenada", edit:"Editar peça avulsa", details:"Detalhes da peça avulsa"},
    subtitle:"Componente, peça de reposição ou periférico sem número de tombamento",
    fields:[
      {key:"nome", label:"Descrição / Nome da peça", type:"text", placeholder:"Ex.: Memória RAM Kingston 8GB DDR4 2666MHz"},
      {key:"categoria", label:"Categoria", type:"select", options:()=>PECAS_CATEGORIAS},
      {key:"tipoDisco", label:"Tipo de armazenamento (SSD ou HD)", type:"select-conditional", condition:"armazenamento", options:()=>["SSD", "HD", "SSD NVMe M.2", "SSD SATA", "HD SATA"]},
      {key:"quantidadeRam", label:"Quantidade de RAM", type:"select-conditional", condition:"ram", allowCustom:true, options:()=>["128MB", "256MB", "384MB", "512MB", "768MB", "1GB", "1.5GB", "2GB", "3GB", "4GB", "6GB", "8GB", "12GB", "16GB", "24GB", "32GB", "64GB", "128GB", "Personalizado (Digitar valor)"]},
      {key:"tipoDdr", label:"Geração / Tipo DDR", type:"select-conditional", condition:"ram", options:()=>["DDR4", "DDR3", "DDR5", "DDR2", "DDR1 / SDR", "Não aplicável"]},
      {key:"marcaModelo", label:"Marca / Modelo / Código", type:"text", placeholder:"Ex.: Kingston KVR26N19S8/8"},
      {key:"quantidade", label:"Quantidade atual em estoque", type:"number", placeholder:"Ex.: 6"},
      {key:"localizacao", label:"Local de armazenamento", type:"text", placeholder:"Ex.: Armário TI - Prateleira 2 / Caixa 01"},
      {key:"estado", label:"Estado de conservação", type:"select", options:()=>PECAS_ESTADOS},
      {key:"dataEntrada", label:"Data de entrada", type:"text", placeholder:"dd/mm/aaaa"},
      {key:"origemFornecedor", label:"Origem / Fornecedor / Lote (selecionar da tabela ou digitar livremente)", type:"combo-hardware", preset:"origemFornecedor", placeholder:"Selecione da lista da tabela ou digite nova origem..."},
      {key:"observacoes", label:"Observações adicionais", type:"textarea", placeholder:"Opcional"}
    ],
    data:()=>pecasAvulsas, render:()=>{ renderPecas(); renderRelatorio(); }
  },
  observacoes:{
    title:{new:"Nova observação / ocorrência", edit:"Editar observação", details:"Detalhes da observação"},
    subtitle:"Anotações técnicas, pendências, manutenções e lembretes de TI",
    fields:[
      {key:"titulo", label:"Título resumido", type:"text", placeholder:"Ex.: Substituição de fonte no PC da Educação"},
      {key:"conteudo", label:"Conteúdo / Detalhes da ocorrência", type:"textarea", placeholder:"Descreva com detalhes a observação, manutenção ou solicitação..."},
      {key:"categoria", label:"Categoria", type:"select", options:()=>OBS_CATEGORIAS},
      {key:"prioridade", label:"Prioridade / Urgência", type:"select", options:()=>OBS_PRIORIDADES},
      {key:"status", label:"Status de acompanhamento", type:"select", options:()=>OBS_STATUSES},
      {key:"setor", label:"Setor / Sec. relacionada", type:"select", options:()=>["Geral / Setor de TI", ...SETORES]},
      {key:"patrimonio", label:"Equipamento vinculado (Inventário - Opcional)", type:"select", options:()=>["—", ...inventario.map(i=>i.patrimonio)]},
      {key:"pecaVinculada", label:"Peça avulsa vinculada (Estoque - Opcional)", type:"select", options:()=>["—", ...pecasAvulsas.map(p=>p.nome)]},
      {key:"prazo", label:"Prazo limite / Data prevista", type:"text", placeholder:"dd/mm/aaaa (Opcional)"},
      {key:"tags", label:"Tags / Etiquetas (ex.: #urgente, #hardware)", type:"text", placeholder:"Ex.: #urgente, #hardware, #fonte"},
      {key:"cor", label:"Cor do cartão / nota", type:"select", options:()=>["yellow","green","blue","rose","purple","neutral"]}
    ],
    data:()=>observacoesCadastradas, render:()=>{ renderObservacoes(); renderRelatorio(); }
  },
  movimentacao:{
    title:{new:"Movimentação de estoque de peças", edit:"Registrar movimentação", details:"Movimentação de estoque"},
    subtitle:"Registro de entrada, saída ou baixa de peças armazenadas",
    fields:[
      {key:"pecaNome", label:"Peça avulsa", type:"select-peca"},
      {key:"tipoMov", label:"Tipo de movimentação", type:"select", options:()=>["Saída (Instalação / Baixa / Descarte)", "Entrada (Compra / Recebimento / Devolução)"]},
      {key:"qtdMov", label:"Quantidade movimentada", type:"number", placeholder:"Ex.: 1"},
      {key:"destinoMotivo", label:"Motivo / Destino / Aplicação", type:"text", placeholder:"Ex.: Manutenção preventiva ou upgrade"},
      {key:"patrimonioDestino", label:"Equipamento de destino (Inventário - Opcional)", type:"select", options:()=>["—", ...inventario.map(i=>`${i.patrimonio} — ${i.equipamento}`)]},
      {key:"responsavel", label:"Responsável pela movimentação", type:"text", placeholder:"Ex.: Setor de TI / Almoxarifado"},
      {key:"dataMov", label:"Data da movimentação", type:"text", placeholder:"dd/mm/aaaa"}
    ],
    data:()=>[], render:()=>{ renderPecas(); renderRelatorio(); }
  },
  tarefas:{
    title:{new:"Nova Tarefa / Bloco de Checklist", edit:"Editar Tarefa / Checklist", details:"Detalhes da Tarefa Realizada"},
    subtitle:"Registro de atendimento, checklist operacional e laudo",
    fields:[
      {key:"titulo", label:"Título da tarefa ou rotina", type:"text", placeholder:"Ex.: Revisão preventiva dos servidores do CPD"},
      {key:"descricao", label:"Descrição da atividade realizada", type:"textarea", placeholder:"Descreva o objetivo do atendimento ou manutenção..."},
      {key:"tipo", label:"Tipo de tarefa", type:"select", options:()=>TAREFAS_TIPOS},
      {key:"setor", label:"Sec. / Setor", type:"select", options:()=>SETORES},
      {key:"tecnico", label:"Responsável", type:"text", placeholder:"Ex.: Responsável (TI)"},
      {key:"data", label:"Data da tarefa", type:"text", placeholder:"dd/mm/aaaa"},
      {key:"horario", label:"Horário", type:"text", placeholder:"hh:mm"},
      {key:"patrimonio", label:"Equipamento vinculado (Inventário - Opcional)", type:"select", options:()=>["—", ...inventario.map(i=>i.patrimonio)]},
      {key:"itensTexto", label:"Itens do checklist (um por linha)", type:"textarea", placeholder:"Item 1\nItem 2\nItem 3..."},
      {key:"observacoes", label:"Laudo técnico / Observações finais", type:"textarea", placeholder:"Opcional"},
      {key:"concluida", label:"Situação da tarefa", type:"select", options:()=>["Pendente / Em Andamento", "100% Concluída"]}
    ],
    data:()=>tarefasRealizadas, render:()=>{ renderObservacoes(); renderRelatorio(); }
  },
  bloco_notas:{
    title:{new:"Nova Nota no Bloco", edit:"Editar Nota", details:"Detalhes da Nota"},
    subtitle:"Procedimentos, tutoriais de sistemas, configurações e comandos técnicos",
    fields:[
      {key:"titulo", label:"Título da anotação", type:"text", placeholder:"Ex.: Configuração padrão de impressoras de rede"},
      {key:"pasta", label:"Pasta organizadora", type:"select", options:()=>NOTAS_PASTAS},
      {key:"conteudo", label:"Conteúdo / Procedimento / Comandos", type:"textarea", placeholder:"Digite as orientações passo a passo ou comandos..."},
      {key:"tags", label:"Tags / Etiquetas (ex.: #tutorial, #rede)", type:"text", placeholder:"Ex.: #tutorial, #rede, #impressora"},
      {key:"cor", label:"Cor da nota", type:"select", options:()=>["emerald","blue","amber","rose","purple","slate"]},
      {key:"fixada", label:"Fixar nota no topo?", type:"select", options:()=>["Não", "Sim (Fixar no topo)"]}
    ],
    data:()=>blocoNotas, render:()=>{ renderObservacoes(); renderRelatorio(); }
  },
  secretarias_notas:{
    title:{new:"Nova Anotação da Sec.", edit:"Editar Anotação", details:"Detalhes da Anotação"},
    subtitle:"Particularidades locais, infraestrutura, sistemas e contatos da sec.",
    fields:[
      {key:"secretaria", label:"Sec. / Órgão Municipal", type:"select", options:()=>SETORES},
      {key:"titulo", label:"Título da anotação / particularidade", type:"text", placeholder:"Ex.: Portas sobressalentes do switch"},
      {key:"categoria", label:"Categoria", type:"select", options:()=>SECRETARIAS_CATEGORIAS},
      {key:"prioridade", label:"Prioridade", type:"select", options:()=>["Alta","Média","Informativa"]},
      {key:"autor", label:"Técnico / Autor da anotação", type:"text", placeholder:"Ex.: Técnico / Analista de TI"},
      {key:"data", label:"Data de registro", type:"text", placeholder:"dd/mm/aaaa"},
      {key:"conteudo", label:"Conteúdo da anotação / detalhes técnicos", type:"textarea", placeholder:"Descreva com detalhes a particularidade da sec..."}
    ],
    data:()=>secretariasNotas, render:()=>{ renderObservacoes(); renderRelatorio(); }
  }
};

let drawerState = {module:null, idx:null, mode:null};

function openDetails(module, idx){
  drawerState = {module, idx, mode:"details"};
  const cfg = FORMS[module];
  const record = cfg.data()[idx] || {};

  document.getElementById('drawerTitle').textContent = cfg.title.details;
  document.getElementById('drawerSubtitle').textContent = cfg.subtitle;

  let extraLinkedHtml = "";
  if(module === "inventario"){
    const bkp = getBackupByPatrimonio(record.patrimonio);
    let bkpBlockHtml = "";
    if(bkp){
      bkpBlockHtml = `
        <div class="detail-item">
          <span class="detail-label">Backup e Risco de Perda (Interligado)</span>
          <div class="linked-box">
            <div class="linked-box-head">
              <span class="linked-box-title">Risco: ${badge(bkp.record.riscoPerda)}</span>
              <span>Status: ${badge(bkp.record.status)}</span>
            </div>
            <div class="linked-box-sub"><strong>Análise:</strong> ${bkp.record.analiseNecessidade}</div>
            <div class="linked-box-sub"><strong>Local:</strong> ${bkp.record.local} · <strong>Freq.:</strong> ${bkp.record.frequencia}</div>
            <div>
              <button class="btn btn-secondary" style="padding:6px 10px;font-size:12px;" data-jump-backup="${bkp.idx}">
                Ver detalhes do backup
              </button>
            </div>
          </div>
        </div>
      `;
    }else{
      bkpBlockHtml = `
        <div class="detail-item">
          <span class="detail-label">Backup e Risco de Perda (Interligado)</span>
          <div class="linked-box">
            <div class="linked-box-sub">Este equipamento ainda não possui análise de necessidade de backup cadastrada.</div>
            <div>
              <button class="btn btn-secondary" style="padding:6px 10px;font-size:12px;" data-create-backup-for="${record.patrimonio}">
                Analisar necessidade de backup
              </button>
            </div>
          </div>
        </div>
      `;
    }

    const mods = Array.isArray(record.historicoModificacoes) ? record.historicoModificacoes : [];
    const modBlockHtml = `
      <div class="detail-item mod-history-section">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
          <div>
            <span class="detail-label" style="font-size:13px;font-weight:700;color:var(--ink);">Histórico de Modificações de Peças (${mods.length})</span>
            <div style="font-size:11.5px;color:var(--ink-faint);">Registro de trocas, upgrades e substituições de hardware executadas no equipamento</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px;font-size:11.5px;color:var(--green-800);border-color:var(--green-300);background:#f0fdf4;display:inline-flex;align-items:center;gap:5px;font-weight:600;" data-open-mod-for="${idx}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            Registrar Modificação
          </button>
        </div>
        ${renderModHistoryHtml(mods, idx)}
      </div>
    `;

    extraLinkedHtml = bkpBlockHtml + modBlockHtml;
  } else if(module === "backups"){
    const invIdx = inventario.findIndex(i=>i.patrimonio === record.patrimonio);
    const invItem = invIdx >= 0 ? inventario[invIdx] : null;
    if(invItem){
      extraLinkedHtml = `
        <div class="detail-item">
          <span class="detail-label">Equipamento Vinculado no Inventário</span>
          <div class="linked-box">
            <div class="linked-box-head">
              <span class="linked-box-title">${invItem.patrimonio} — ${invItem.equipamento}</span>
              ${badge(invItem.status)}
            </div>
            <div class="linked-box-sub"><strong>Usuário:</strong> ${invItem.usuario} · <strong>Setor:</strong> ${invItem.setor}</div>
            <div class="linked-box-sub"><strong>Especificações:</strong> ${invItem.especificacoes}</div>
            <div>
              <button class="btn btn-secondary" style="padding:6px 10px;font-size:12px;" data-jump-inventario="${invIdx}">
                Ver equipamento no Inventário
              </button>
            </div>
          </div>
        </div>
      `;
    }
  } else if(module === "pecas"){
    const movs = Array.isArray(record.movimentacoes) ? record.movimentacoes : [];
    const isCrit = Number(record.quantidade) <= 0;
    const isLow = Number(record.quantidade) <= 2;
    extraLinkedHtml = `
      <div class="detail-item">
        <span class="detail-label">Situação do Estoque</span>
        <div style="margin-top:4px;">
          ${isCrit
            ? '<span class="stock-badge critical">Esgotado (0 unidades)</span>'
            : (isLow
                ? `<span class="stock-badge low">Estoque Baixo (${record.quantidade} un em estoque)</span>`
                : `<span class="stock-badge ok">Estoque Regular (${record.quantidade} un em estoque)</span>`)}
        </div>
      </div>
      <div class="detail-item">
        <span class="detail-label">Histórico de Movimentações (+ / -)</span>
        <div style="margin-top:6px;">
          ${movs.length ? `
            <div style="display:flex;flex-direction:column;gap:6px;max-height:220px;overflow-y:auto;">
              ${movs.map(m=>`
                <div style="padding:8px 10px;background:var(--surface-muted);border:1px solid var(--border);border-radius:var(--radius-sm);font-size:12px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;">
                    <strong style="color:${m.tipo==='Entrada'?'var(--green-700)':'var(--red-700)'};">${m.tipo==='Entrada'?'+':'-'}${m.qtd} un (${m.tipo})</strong>
                    <span style="color:var(--ink-faint);">${m.data}</span>
                  </div>
                  <div style="color:var(--ink);margin-top:2px;">
                    ${m.origem ? `<span style="color:var(--ink-faint);">${m.origem} ➔</span> ` : ''}
                    <strong>${m.destino || '—'}</strong>
                  </div>
                  ${m.motivo && m.motivo !== '—' ? `<div style="color:var(--ink-soft);font-size:11.5px;margin-top:2px;">${m.motivo}</div>` : ''}
                  ${m.responsavel ? `<div style="color:var(--ink-faint);font-size:11px;margin-top:1px;">Responsável: ${m.responsavel}</div>` : ''}
                </div>
              `).join('')}
            </div>
          ` : '<div style="color:var(--ink-faint);font-size:12px;">Nenhuma movimentação registrada.</div>'}
          <div style="margin-top:10px;">
            <button class="btn btn-secondary" style="font-size:12px;padding:7px 12px;width:100%;justify-content:center;" data-open-mov-for="${idx}">
              Registrar Entrada / Saída de Peça
            </button>
          </div>
        </div>
      </div>
    `;
  } else if(module === "observacoes"){
    const patItem = record.patrimonio && record.patrimonio !== "—" ? getInvByPatrimonio(record.patrimonio) : null;
    const pecaItem = record.pecaVinculada && record.pecaVinculada !== "—" ? pecasAvulsas.find(p=>p.nome === record.pecaVinculada) : null;
    extraLinkedHtml = `
      <div class="detail-item">
        <span class="detail-label">Status de Resolução</span>
        <div style="display:flex;align-items:center;gap:10px;margin-top:4px;">
          ${badge(record.status)}
          <button class="btn btn-secondary" style="padding:5px 9px;font-size:11.5px;" data-toggle-obs-done="${idx}">
            ${record.concluido ? "Reabrir Ocorrência" : "Marcar como Concluído / Resolvido"}
          </button>
        </div>
      </div>
      ${patItem ? `
        <div class="detail-item">
          <span class="detail-label">Equipamento Vinculado</span>
          <div class="linked-box">
            <div class="linked-box-head">
              <span class="linked-box-title">${patItem.patrimonio} — ${patItem.equipamento}</span>
              ${badge(patItem.status)}
            </div>
            <div class="linked-box-sub"><strong>Setor:</strong> ${patItem.setor} · <strong>Usuário:</strong> ${patItem.usuario}</div>
            <div>
              <button class="btn btn-secondary" style="padding:4px 8px;font-size:11.5px;" data-jump-inventario="${inventario.indexOf(patItem)}">
                Ver no Inventário
              </button>
            </div>
          </div>
        </div>
      ` : ''}
      ${pecaItem ? `
        <div class="detail-item">
          <span class="detail-label">Peça Avulsa Vinculada</span>
          <div class="linked-box">
            <div class="linked-box-head">
              <span class="linked-box-title">${pecaItem.nome}</span>
              <span class="stock-badge ${Number(pecaItem.quantidade)<=2?'low':'ok'}">${pecaItem.quantidade} un em estoque</span>
            </div>
            <div class="linked-box-sub"><strong>Local:</strong> ${pecaItem.localizacao} · <strong>Categoria:</strong> ${pecaItem.categoria}</div>
            <div>
              <button class="btn btn-secondary" style="padding:4px 8px;font-size:11.5px;" data-jump-peca="${pecasAvulsas.indexOf(pecaItem)}">
                Ver Peça no Almoxarifado
              </button>
            </div>
          </div>
        </div>
      ` : ''}
    `;
  } else if(module === "tarefas"){
    const items = Array.isArray(record.itensChecklist) ? record.itensChecklist : [];
    const invItem = record.patrimonio && record.patrimonio !== "—" ? getInvByPatrimonio(record.patrimonio) : null;
    extraLinkedHtml = `
      <div class="detail-item">
        <span class="detail-label">Checklist de Itens (${items.filter(i=>i.concluido).length}/${items.length} concluídos)</span>
        <div class="checklist-items-list" style="margin-top:6px;">
          ${items.map(i=>`
            <div class="checklist-item ${i.concluido?'done':''}">
              ${i.concluido
                ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--green-700)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polyline points="20 6 9 17 4 12"/></svg>'
                : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--ink-faint)" stroke-width="2" style="flex-shrink:0;"><circle cx="12" cy="12" r="9"/></svg>'}
              <span>${i.texto}</span>
            </div>
          `).join('')}
        </div>
      </div>
      ${invItem ? `
        <div class="detail-item">
          <span class="detail-label">Equipamento Vinculado</span>
          <div class="linked-box">
            <div class="linked-box-head">
              <span class="linked-box-title">${invItem.patrimonio} — ${invItem.equipamento}</span>
              ${badge(invItem.status)}
            </div>
            <div class="linked-box-sub"><strong>Setor:</strong> ${invItem.setor} · <strong>Usuário:</strong> ${invItem.usuario}</div>
          </div>
        </div>
      ` : ''}
    `;
  } else if(module === "bloco_notas"){
    extraLinkedHtml = `
      <div class="detail-item">
        <span class="detail-label">Ações Rápidas da Nota</span>
        <div style="display:flex;gap:8px;margin-top:4px;">
          <button class="btn btn-secondary" style="padding:5px 10px;font-size:12px;" data-note-copy="${idx}">
            Copiar Conteúdo Completo
          </button>
          <button class="btn btn-secondary" style="padding:5px 10px;font-size:12px;display:inline-flex;align-items:center;gap:5px;" data-note-pin="${idx}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            ${record.fixada ? "Desafixar Nota" : "Fixar no Topo"}
          </button>
        </div>
      </div>
    `;
  }

  const body = document.getElementById('drawerBody');
  body.innerHTML = `<div class="detail-list">` + cfg.fields.filter(f=>{
    if(module === "pecas"){
      const cat = String(record.categoria || "");
      const isArm = cat.toLowerCase().includes("armazenamento");
      const isRam = cat.toUpperCase().includes("RAM");
      if(f.condition === "armazenamento" && !isArm) return false;
      if(f.condition === "ram" && !isRam) return false;
    }
    return true;
  }).map(f=>{
    let val = record[f.key] !== undefined && record[f.key] !== "" ? record[f.key] : "—";
    if(module === "backups" && f.key === "patrimonio"){
      val = formatEquipamentoLabel(val);
    }
    if(module === "backups" && f.key === "setor"){
      const invItem = getInvByPatrimonio(record.patrimonio);
      if(invItem) val = invItem.setor;
    }
    if(["status","situacao","riscoPerda"].includes(f.key)){
      return `<div class="detail-item"><span class="detail-label">${f.label}</span><div class="detail-value">${badge(val)}</div></div>`;
    }
    if(f.key === "observacoes"){
      return `<div class="detail-item"><span class="detail-label">${f.label}</span><div class="detail-value">${val}</div>${renderObsHistory(record.historicoObservacoes)}</div>`;
    }
    return `<div class="detail-item"><span class="detail-label">${f.label}</span><div class="detail-value">${val}</div></div>`;
  }).join('') + extraLinkedHtml + `</div>`;

  const foot = document.getElementById('drawerFoot');
  const modBtnHtml = (module === "inventario") ? `
    <button class="btn btn-secondary" data-drawer-mod-pecas="${idx}" style="color:var(--green-800);border-color:var(--green-300);background:#f0fdf4;font-weight:600;display:inline-flex;align-items:center;gap:5px;">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
      Modificar Peças
    </button>
  ` : '';
  foot.innerHTML = `
    <button class="btn btn-danger" data-drawer-del style="margin-right:auto;">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
      Excluir
    </button>
    <button class="btn btn-secondary" data-drawer-cancel>Fechar</button>
    ${modBtnHtml}
    <button class="btn btn-primary" data-drawer-edit>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
      Editar
    </button>
  `;

  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('open');
}

function renderComboField(f, val){
  const displayVal = val === "—" ? "" : (val || "");
  const isOrigem = f.preset === "origemFornecedor" || f.preset === "origem";
  const hintHtml = isOrigem 
    ? `<div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">Origens registradas na tabela disponíveis para padronização. Você pode digitar livremente qualquer outra origem.</div>` 
    : (f.preset === "ram" ? `<div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">Selecione da lista com opções abaixo de 2GB ou digite valor personalizado.</div>` : "");
  return `
    <div class="field combo-wrap" data-combo-preset="${f.preset}">
      <label>${f.label}</label>
      <div class="combo-input-wrap">
        <input type="text" data-field="${f.key}" placeholder="${f.placeholder||''}" value="${displayVal}" autocomplete="off">
        <button type="button" class="combo-toggle" tabindex="-1" title="Selecionar da lista ou digitar novo">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
      </div>
      <div class="combo-menu"></div>
      ${hintHtml}
    </div>
  `;
}

function setupComboFields(container){
  container.querySelectorAll('.combo-wrap').forEach(wrap=>{
    const presetKey = wrap.dataset.comboPreset;
    const input = wrap.querySelector('input');
    const toggle = wrap.querySelector('.combo-toggle');
    const menu = wrap.querySelector('.combo-menu');
    if(!input || !toggle || !menu) return;

    function updateMenu(filterText){
      const list = (presetKey === "origemFornecedor" || presetKey === "origem")
        ? getOrigemPresets()
        : (HARDWARE_PRESETS[presetKey] || []);
      const q = (filterText || "").trim().toLowerCase();
      const filtered = q ? list.filter(item=>item.toLowerCase().includes(q)) : list;
      const exactMatch = list.some(item=>item.toLowerCase() === q);

      let html = filtered.map(item=>`
        <div class="combo-item ${item===input.value?'active':''}" data-combo-val="${item}">
          <span>${item}</span>
        </div>
      `).join('');

      if(q && !exactMatch){
        const labelNew = (presetKey === "origemFornecedor" || presetKey === "origem") ? "+ Inserir nova origem na lista: " : "+ Inserir novo na lista: ";
        html += `<div class="combo-item-new" data-combo-new="${input.value.trim()}">${labelNew}"${input.value.trim()}"</div>`;
      }
      if(!html){
        html = `<div class="combo-item" style="color:var(--ink-faint);cursor:default;">Digite para adicionar novo item...</div>`;
      }
      menu.innerHTML = html;
    }

    input.addEventListener('focus', ()=>{
      document.querySelectorAll('.combo-menu.open').forEach(m=>{ if(m!==menu) m.classList.remove('open'); });
      updateMenu("");
      menu.classList.add('open');
    });

    input.addEventListener('input', ()=>{
      updateMenu(input.value);
      menu.classList.add('open');
      autoComposeEspecificacoes(container);
    });

    toggle.addEventListener('click', e=>{
      e.stopPropagation();
      const isOpen = menu.classList.contains('open');
      document.querySelectorAll('.combo-menu.open').forEach(m=>m.classList.remove('open'));
      if(!isOpen){
        updateMenu("");
        menu.classList.add('open');
        input.focus();
      }
    });

    menu.addEventListener('click', e=>{
      e.stopPropagation();
      const opt = e.target.closest('[data-combo-val]');
      if(opt){
        const chosenVal = opt.dataset.comboVal;
        if(chosenVal.includes("Personalizado")){
          input.value = "";
          input.placeholder = presetKey === "ram" ? "Digite o valor de RAM personalizado (ex.: 512MB, 1GB)..." : "Digite o valor personalizado...";
          menu.classList.remove('open');
          input.focus();
          return;
        }
        input.value = chosenVal;
        menu.classList.remove('open');
        autoComposeEspecificacoes(container);
        return;
      }
      const newOpt = e.target.closest('[data-combo-new]');
      if(newOpt){
        const newVal = newOpt.dataset.comboNew;
        addHardwarePreset(presetKey, newVal);
        input.value = newVal;
        menu.classList.remove('open');
        autoComposeEspecificacoes(container);
        showToast(`"${newVal}" adicionado à lista de predefinições`);
      }
    });
  });
}

function autoComposeEspecificacoes(container){
  const procEl = container.querySelector('[data-field="processador"]');
  const ramEl = container.querySelector('[data-field="ram"]');
  const tipoArmEl = container.querySelector('[data-field="tipoArmazenamento"]');
  const armEl = container.querySelector('[data-field="armazenamento"]');
  const compEl = container.querySelector('[data-field="complemento"]');
  const espEl = container.querySelector('[data-field="especificacoes"]');
  if(!espEl) return;

  const parts = [];
  if(procEl && procEl.value.trim() && procEl.value.trim() !== "Não aplicável" && procEl.value.trim() !== "—") parts.push(procEl.value.trim());
  if(ramEl && ramEl.value.trim() && ramEl.value.trim() !== "Não aplicável" && ramEl.value.trim() !== "—") parts.push(ramEl.value.trim());
  
  const armVal = armEl ? armEl.value.trim() : "";
  const tipoVal = tipoArmEl ? tipoArmEl.value.trim() : "";
  if(armVal && armVal !== "Não aplicável" && armVal !== "—"){
    parts.push(armVal);
  } else if(tipoVal && tipoVal !== "Não aplicável" && tipoVal !== "—"){
    parts.push(tipoVal);
  }

  if(compEl && compEl.value.trim() && compEl.value.trim() !== "Não aplicável" && compEl.value.trim() !== "—") parts.push(compEl.value.trim());
  if(parts.length){
    espEl.value = parts.join(" / ");
  }
}

