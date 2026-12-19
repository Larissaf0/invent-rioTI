/* Importação do CSV do formulário "Inventário e Catalogação de Equipamentos".
   Antes de gravar, mostra a conferência e só importa quando a pessoa confirma. */
if(!SETORES.includes('A revisar')) SETORES.push('A revisar');

function lerCSV(t){
  const linhas = []; let l = [], c = '', aspas = false;
  t = t.replace(/^\uFEFF/, '');
  for(let i = 0; i < t.length; i++){
    const ch = t[i];
    if(aspas){ if(ch === '"'){ if(t[i+1] === '"'){ c += '"'; i++; } else aspas = false; } else c += ch; }
    else if(ch === '"') aspas = true;
    else if(ch === ','){ l.push(c); c = ''; }
    else if(ch === '\n'){ l.push(c); linhas.push(l); l = []; c = ''; }
    else if(ch !== '\r') c += ch;
  }
  if(c || l.length){ l.push(c); linhas.push(l); }
  return linhas;
}

// A secretaria citada vale mais que a função ("finanças da educação" = Educação)
const REGRAS_SETOR = [
  [/procon/, "PROCON"], [/procuradoria/, "Procuradoria-Geral do Município"],
  [/saude|ubs|\btfd\b|farmacia|epidemi|regulacao/, "Sec. Municipal de Saúde"],
  [/educa|seduc|ensino|merenda|comcreche|alfabetiza/, "Sec. de Educação"],
  [/rural|recursos hidricos|incra/, "Sec. de Desenvolvimento Rural"],
  [/social|bolsa familia|crianca feliz|convivencia/, "Sec. de Desenvolvimento Social"],
  [/cultura|esporte/, "Sec. de Cultura e Esporte"],
  [/obras/, "Sec. de Desenvolvimento Urbano e Obras"],
  [/servicos publicos/, "Sec. de Serviços Públicos"],
  [/planejamento|meio ambiente/, "Sec. de Planejamento e Meio Ambiente"],
  [/ciencia/, "Sec. de Desenvolvimento Econômico, Ciência e Tecnologia"],
  [/controladoria/, "Controladoria e Controle Interno"],
  [/juventude/, "Coord. Municipal da Juventude"], [/mulher/, "Coord. Municipal da Mulher"],
  [/comunicacao/, "Sec. de Comunicação"], [/gabinete (do )?prefeito/, "Gabinete do Prefeito"],
  [/tribut|contabil|financas|tesouraria/, "Sec. de Finanças"],
  [/^administracao$/, "Sec. de Administração"]
];
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function setorDe(local, origem){
  for(const texto of [local, origem]){
    const r = REGRAS_SETOR.find(([re]) => re.test(semAcento(texto)));
    if(r) return r[1];
  }
  return 'A revisar';
}

function converterLinhas(linhas){
  let semTomb = 0;
  return linhas.slice(1).filter(x => x.some(v => v.trim())).map((x, k) => {
    const [carimbo = '', , tomb = '', tipo = '', cap = '', arm = '', ram = '', ddr = '', cpu = '', so = '', estado = '', relato = '', local = '', origem = ''] = x.map(v => v.trim());
    const patrimonio = tomb || 'SEM-TOMB-' + String(++semTomb).padStart(3, '0');
    const armazenamento = /^\d+$/.test(cap) ? cap + 'GB' : cap;
    const memoria = [/^\d+$/.test(ram) ? ram + 'GB' : ram, /^DDR\d/i.test(ddr) ? ddr.toUpperCase() : ''].filter(Boolean).join(' ');
    const situacao = semAcento(estado + ' ' + relato);
    const status = /nao (esta )?(em uso|sendo utilizado)|nao utilizado|desligado$/.test(semAcento(relato + ' ' + so + ' ' + local)) ? 'Inativo'
      : /defeito|inoperante|nao liga/.test(situacao) ? 'Manutenção' : 'Em uso';
    const obs = [`Local informado: ${local}`, so && `SO: ${so}`, estado && `Estado: ${estado}`, relato && `Relato: ${relato}`,
      `Importado do formulário (${carimbo})`].filter(Boolean).join(' | ');
    return {
      linha: k + 2,
      semTombamento: !tomb,
      item: {
        id: `form-${carimbo}-${patrimonio}`, patrimonio, equipamento: tipo || 'Não informado', setor: setorDe(local, origem),
        usuario: local, processador: cpu, ram: memoria, tipoArmazenamento: arm, armazenamento, complemento: '—', so,
        especificacoes: [cpu, memoria, [arm, armazenamento].filter(Boolean).join(' ')].filter(Boolean).join(' / '),
        status, dataCadastro: carimbo.split(' ')[0], observacoes: obs
      }
    };
  });
}

// Confere a planilha: tombamento único (não repete na planilha nem no inventário)
function analisarImportacao(linhas){
  const existentes = new Set(inventario.map(i => String(i.patrimonio).trim()));
  const vistos = new Map();
  const aceitos = [], ignorados = [];
  for(const r of converterLinhas(linhas)){
    const p = r.item.patrimonio;
    if(!r.semTombamento){
      if(existentes.has(p)){ ignorados.push({ ...r, motivo: 'Tombamento já cadastrado no inventário' }); continue; }
      if(vistos.has(p)){ ignorados.push({ ...r, motivo: `Tombamento repetido na planilha (igual à linha ${vistos.get(p)})` }); continue; }
      vistos.set(p, r.linha);
    }
    aceitos.push(r);
  }
  return {
    total: aceitos.length + ignorados.length, aceitos, ignorados,
    semTomb: aceitos.filter(r => r.semTombamento).length,
    aRevisar: aceitos.filter(r => r.item.setor === 'A revisar').length
  };
}

function celula(tr, texto, estilo){
  const td = document.createElement('td');
  td.textContent = texto ?? '';
  td.style.cssText = 'padding:6px 8px;border-bottom:1px solid #eee;font-size:12.5px;vertical-align:top;' + (estilo || '');
  tr.appendChild(td);
}
function tabela(cabecalhos, linhas){
  const t = document.createElement('table');
  t.style.cssText = 'width:100%;border-collapse:collapse;margin-top:8px;';
  const thead = document.createElement('tr');
  cabecalhos.forEach(h => { const th = document.createElement('th'); th.textContent = h; th.style.cssText = 'text-align:left;padding:6px 8px;background:#f4f2f6;font-size:12px;'; thead.appendChild(th); });
  t.appendChild(thead);
  linhas.forEach(cols => { const tr = document.createElement('tr'); cols.forEach(c => celula(tr, c[0], c[1])); t.appendChild(tr); });
  return t;
}

function mostrarConferencia(res, aoConfirmar){
  document.getElementById('importConferencia')?.remove();
  const fundo = document.createElement('div');
  fundo.id = 'importConferencia';
  fundo.style.cssText = 'position:fixed;inset:0;background:rgba(20,10,25,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';
  const caixa = document.createElement('div');
  caixa.style.cssText = 'background:#fff;border-radius:12px;max-width:960px;width:100%;max-height:90vh;overflow:auto;padding:22px;font-family:inherit;color:#2a1a2b;';

  const titulo = document.createElement('h2');
  titulo.textContent = 'Conferir importação';
  titulo.style.cssText = 'margin:0 0 6px;font-size:20px;';
  caixa.appendChild(titulo);

  const resumo = document.createElement('p');
  resumo.style.cssText = 'margin:0 0 12px;font-size:13.5px;line-height:1.6;';
  resumo.textContent = `Linhas na planilha: ${res.total} · Serão importadas: ${res.aceitos.length} · Ignoradas: ${res.ignorados.length} · Sem tombamento (código gerado): ${res.semTomb} · Setor a revisar: ${res.aRevisar}`;
  caixa.appendChild(resumo);

  if(res.ignorados.length){
    const h = document.createElement('h3'); h.textContent = 'Ignoradas (corrigir na planilha e importar de novo)';
    h.style.cssText = 'margin:14px 0 0;font-size:14px;color:#9b1c1c;';
    caixa.appendChild(h);
    caixa.appendChild(tabela(['Linha', 'Tombamento', 'Motivo'],
      res.ignorados.slice(0, 100).map(r => [[String(r.linha)], [r.item.patrimonio], [r.motivo, 'color:#9b1c1c;']])));
  }

  const h2 = document.createElement('h3'); h2.textContent = `Prévia dos equipamentos (primeiros ${Math.min(30, res.aceitos.length)})`;
  h2.style.cssText = 'margin:16px 0 0;font-size:14px;';
  caixa.appendChild(h2);
  caixa.appendChild(tabela(['Tombamento', 'Equipamento', 'Setor', 'Usuário', 'Status'],
    res.aceitos.slice(0, 30).map(r => [
      [r.item.patrimonio], [r.item.equipamento], [r.item.setor, r.item.setor === 'A revisar' ? 'color:#b45309;font-weight:600;' : ''],
      [r.item.usuario], [r.item.status]])));

  const botoes = document.createElement('div');
  botoes.style.cssText = 'display:flex;justify-content:flex-end;gap:10px;margin-top:18px;';
  const cancelar = document.createElement('button');
  cancelar.type = 'button'; cancelar.className = 'btn btn-secondary'; cancelar.textContent = 'Cancelar';
  cancelar.onclick = () => fundo.remove();
  const confirmar = document.createElement('button');
  confirmar.type = 'button'; confirmar.className = 'btn btn-primary';
  confirmar.textContent = `Confirmar importação (${res.aceitos.length})`;
  confirmar.disabled = res.aceitos.length === 0;
  confirmar.onclick = () => { fundo.remove(); aoConfirmar(); };
  botoes.append(cancelar, confirmar);
  caixa.appendChild(botoes);

  fundo.appendChild(caixa);
  document.body.appendChild(fundo);
}

(function(){
  const novo = document.querySelector('[data-new="inventario"]');
  if(!novo) return;
  const botao = document.createElement('button');
  botao.type = 'button'; botao.className = 'btn'; botao.id = 'btnImportarCSV'; botao.textContent = 'Importar planilha (CSV)';
  const campo = document.createElement('input');
  campo.type = 'file'; campo.accept = '.csv'; campo.hidden = true;
  novo.before(botao, campo);
  botao.addEventListener('click', () => {
    if(isVisitor(currentOperator)) return showToast('Modo Visitante: apenas visualização.');
    campo.click();
  });
  campo.addEventListener('change', async () => {
    const arquivo = campo.files[0]; campo.value = '';
    if(!arquivo) return;
    const linhas = lerCSV(await arquivo.text());
    if(!/tombamento/i.test((linhas[0] || []).join())) return showToast('Essa planilha não é a do formulário de inventário.');
    const res = analisarImportacao(linhas);
    mostrarConferencia(res, () => {
      const existentes = new Set(inventario.map(i => i.id));
      const novos = res.aceitos.map(r => r.item).filter(i => !existentes.has(i.id));
      inventario.push(...novos);
      saveAppState();
      FORMS.inventario.render();
      showToast(`${novos.length} equipamentos importados.`);
    });
  });
})();
