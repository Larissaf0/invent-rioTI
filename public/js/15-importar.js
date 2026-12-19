/* Importação do CSV do formulário "Inventário e Catalogação de Equipamentos" */
if(!SETORES.includes('A revisar')) SETORES.push('A revisar');

function lerCSV(t){
  const linhas=[]; let l=[], c='', aspas=false;
  t=t.replace(/^\uFEFF/,'');
  for(let i=0;i<t.length;i++){
    const ch=t[i];
    if(aspas){ if(ch==='"'){ if(t[i+1]==='"'){c+='"';i++;} else aspas=false; } else c+=ch; }
    else if(ch==='"') aspas=true;
    else if(ch===','){ l.push(c); c=''; }
    else if(ch==='\n'){ l.push(c); linhas.push(l); l=[]; c=''; }
    else if(ch!=='\r') c+=ch;
  }
  if(c||l.length){ l.push(c); linhas.push(l); }
  return linhas;
}

// Ordem importa: a secretaria citada vale mais que a função ("finanças da educação" = Educação)
const REGRAS_SETOR=[
  [/procon/,"PROCON"],[/procuradoria/,"Procuradoria-Geral do Município"],
  [/saude|ubs|\btfd\b|farmacia|epidemi|regulacao/,"Sec. Municipal de Saúde"],
  [/educa|seduc|ensino|merenda|comcreche|alfabetiza/,"Sec. de Educação"],
  [/rural|recursos hidricos|incra/,"Sec. de Desenvolvimento Rural"],
  [/social|bolsa familia|crianca feliz|convivencia/,"Sec. de Desenvolvimento Social"],
  [/cultura|esporte/,"Sec. de Cultura e Esporte"],
  [/obras/,"Sec. de Desenvolvimento Urbano e Obras"],
  [/servicos publicos/,"Sec. de Serviços Públicos"],
  [/planejamento|meio ambiente/,"Sec. de Planejamento e Meio Ambiente"],
  [/ciencia/,"Sec. de Desenvolvimento Econômico, Ciência e Tecnologia"],
  [/controladoria/,"Controladoria e Controle Interno"],
  [/juventude/,"Coord. Municipal da Juventude"],[/mulher/,"Coord. Municipal da Mulher"],
  [/comunicacao/,"Sec. de Comunicação"],[/gabinete (do )?prefeito/,"Gabinete do Prefeito"],
  [/tribut|contabil|financas|tesouraria/,"Sec. de Finanças"],
  [/^administracao$/,"Sec. de Administração"]
];
const semAcento=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function setorDe(local,origem){
  for(const texto of [local,origem]){
    const r=REGRAS_SETOR.find(([re])=>re.test(semAcento(texto)));
    if(r) return r[1];
  }
  return 'A revisar';
}

function converterLinhas(linhas){
  const vistos={}; let semTomb=0;
  return linhas.slice(1).filter(x=>x.some(v=>v.trim())).map(x=>{
    const [carimbo='',,tomb='',tipo='',cap='',arm='',ram='',ddr='',cpu='',so='',estado='',relato='',local='',origem='']=x.map(v=>v.trim());
    let patrimonio=tomb || 'SEM-TOMB-'+String(++semTomb).padStart(3,'0');
    const n=(vistos[patrimonio]=(vistos[patrimonio]||0)+1);
    if(n>1) patrimonio+=` (${n})`;
    const armazenamento=/^\d+$/.test(cap)?cap+'GB':cap;
    const memoria=[/^\d+$/.test(ram)?ram+'GB':ram, /^DDR\d/i.test(ddr)?ddr.toUpperCase():''].filter(Boolean).join(' ');
    const situacao=semAcento(estado+' '+relato);
    const status=/nao (esta )?(em uso|sendo utilizado)|nao utilizado|desligado$/.test(semAcento(relato+' '+so+' '+local))?'Inativo'
      :/defeito|inoperante|nao liga/.test(situacao)?'Manutenção':'Em uso';
    const obs=[`Local informado: ${local}`, so&&`SO: ${so}`, estado&&`Estado: ${estado}`, relato&&`Relato: ${relato}`,
      n>1&&'Tombamento repetido na planilha: conferir', `Importado do formulário (${carimbo})`].filter(Boolean).join(' | ');
    return {id:`form-${carimbo}-${patrimonio}`, patrimonio, equipamento:tipo||'Não informado', setor:setorDe(local,origem),
      usuario:local, processador:cpu, ram:memoria, tipoArmazenamento:arm, armazenamento, complemento:'—', so,
      especificacoes:[cpu,memoria,[arm,armazenamento].filter(Boolean).join(' ')].filter(Boolean).join(' / '),
      status, dataCadastro:carimbo.split(' ')[0], observacoes:obs};
  });
}

(function(){
  const novo=document.querySelector('[data-new="inventario"]');
  if(!novo) return;
  const botao=document.createElement('button');
  botao.type='button'; botao.id='btnImportarCSV'; botao.className='btn'; botao.textContent='Importar planilha (CSV)';
  const campo=document.createElement('input');
  campo.type='file'; campo.accept='.csv'; campo.hidden=true;
  novo.before(botao,campo);
  botao.addEventListener('click',()=>{
    if(isVisitor(currentOperator)) return showToast('Modo Visitante: apenas visualização.');
    campo.click();
  });
  campo.addEventListener('change',async()=>{
    const arquivo=campo.files[0]; campo.value='';
    if(!arquivo) return;
    const linhas=lerCSV(await arquivo.text());
    if(!/tombamento/i.test((linhas[0]||[]).join())) return showToast('Essa planilha não é a do formulário de inventário.');
    const existentes=new Set(inventario.map(i=>i.id));
    const novos=converterLinhas(linhas).filter(i=>!existentes.has(i.id));
    inventario.push(...novos);
    saveAppState();
    FORMS.inventario.render();
    showToast(`${novos.length} equipamentos importados (${novos.filter(i=>i.setor==='A revisar').length} com setor a revisar).`);
  });
})();
