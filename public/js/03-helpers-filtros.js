/* =====================================================
   HELPERS
===================================================== */
function badgeClass(value){
  const green = ["Em uso","Ativo","Concluído","Risco Baixo"];
  const orange = ["Manutenção","Suspenso","Pendente","Atrasado","Risco Médio"];
  const red = ["Inativo","Revogado","Falhou","Risco Alto"];
  if(green.includes(value)) return "green";
  if(orange.includes(value)) return "orange";
  if(red.includes(value)) return "red";
  return "neutral";
}
function badge(value){
  return `<span class="badge ${badgeClass(value)}">${value}</span>`;
}
function getInvByPatrimonio(pat){
  return inventario.find(i=>i.patrimonio === pat) || null;
}
function getBackupByPatrimonio(pat){
  const idx = backups.findIndex(b=>b.patrimonio === pat);
  return idx >= 0 ? {record: backups[idx], idx} : null;
}
function formatEquipamentoLabel(pat){
  const item = getInvByPatrimonio(pat);
  return item ? `${item.patrimonio} — ${item.equipamento}` : pat;
}
function fillSelect(el, options, placeholder){
  el.innerHTML = `<option value="">${placeholder}</option>` + options.map(o=>{
    const sigla = SECRETARIAS_SIGLAS[o];
    const lbl = sigla ? `${o} (${sigla})` : o;
    return `<option value="${o}">${lbl}</option>`;
  }).join('');
}
function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(()=>t.classList.remove('show'), 2400);
}

/* =====================================================
   ESTADO DOS FILTROS
===================================================== */
const state = {
  inv:{q:"",setor:"",status:"",ram:[],armazenamento:"",rapido:""},
  pecas:{q:"",cat:"",estado:"",estoque:"",view:"table"},
  usr:{q:"",setor:"",situacao:""},
  bkp:{q:"",setor:"",risco:"",status:""},
  rep:{ram:[],armazenamento:"",status:""},
  obs:{
    activeSubtab: "checklist",
    checklist:{q:"", tipo:"", setor:"", status:""},
    notas:{q:"", pasta:"", sort:"pin_first", tag:"", viewMode:"cards", activeNoteId:"nota-1"},
    secretarias:{selectedSec:"Sec. de Administração", q:"", cat:""},
    q:"",cat:"",prio:"",setor:"",tag:"",hideCompleted:false,groupBy:"status",layout:"cards"
  }
};

