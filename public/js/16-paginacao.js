/* Paginação simples para tabelas e cartões grandes (25 por página) */
const PAG_TAM = 25;
const PAG_ESTADO = {};

function paginar(chave, rows, sig){
  const p = PAG_ESTADO[chave] || (PAG_ESTADO[chave] = { pagina: 1, sig: null });
  if(p.sig !== sig){ p.pagina = 1; p.sig = sig; }
  const total = Math.max(1, Math.ceil(rows.length / PAG_TAM));
  p.pagina = Math.min(Math.max(1, p.pagina), total);
  const ini = (p.pagina - 1) * PAG_TAM;
  return { itens: rows.slice(ini, ini + PAG_TAM), pagina: p.pagina, total, quantidade: rows.length, ini };
}

function montarPaginador(chave, pag, render, ancora){
  let el = document.getElementById(chave + '-pager');
  if(!el){
    el = document.createElement('div');
    el.id = chave + '-pager';
    el.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:14px 2px 6px;font-size:13px;color:var(--text-muted,#6b6b5f);';
    ancora.insertAdjacentElement('afterend', el);
  }
  if(!pag || pag.total <= 1){ el.style.display = 'none'; el.innerHTML = ''; return; }
  el.style.display = 'flex';
  el.innerHTML = `
    <span>Mostrando ${pag.ini + 1}–${Math.min(pag.ini + PAG_TAM, pag.quantidade)} de ${pag.quantidade}</span>
    <span style="display:flex;align-items:center;gap:8px;">
      <button class="btn btn-secondary btn-sm" data-pag="${chave}" data-dir="-1" ${pag.pagina <= 1 ? 'disabled' : ''}>Anterior</button>
      <span>Página ${pag.pagina} de ${pag.total}</span>
      <button class="btn btn-secondary btn-sm" data-pag="${chave}" data-dir="1" ${pag.pagina >= pag.total ? 'disabled' : ''}>Próxima</button>
    </span>`;
  el.querySelectorAll('button[data-pag]').forEach(b => b.onclick = () => {
    PAG_ESTADO[chave].pagina += Number(b.dataset.dir);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


document.getElementById('btnVoltarPagina')?.addEventListener('click', () => voltarPagina());
