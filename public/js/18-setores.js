/* Setores e órgãos: cadastrados no banco de dados. Administradora importa a lista por CSV, com conferência antes de salvar. */
(function(){
  const topo = document.getElementById('topbarLogoutBtn');
  if(!topo) return;
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'btnSetores'; b.className = 'btn btn-secondary btn-sm';
  b.title = 'Lista de setores e órgãos (salvos no banco de dados)'; b.textContent = 'Setores'; b.style.marginRight = '8px';
  b.addEventListener('click', abrirSetores);
  topo.before(b);
})();

function abrirSetores(){
  if(!isAdmin(currentOperator)) return showToast('Apenas a administradora pode alterar os setores.');
  document.getElementById('setoresModal')?.remove();
  const fundo = document.createElement('div');
  fundo.id = 'setoresModal';
  fundo.style.cssText = 'position:fixed;inset:0;background:rgba(20,10,25,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';
  const caixa = document.createElement('div');
  caixa.style.cssText = 'background:#fff;border-radius:12px;max-width:960px;width:100%;max-height:90vh;overflow:auto;padding:22px;color:#2a1a2b;';
  caixa.innerHTML = `<h2 style="margin:0 0 6px;font-size:20px;">Setores e órgãos</h2>
    <p style="margin:0 0 12px;font-size:13.5px;">Hoje há <strong>${SETORES_DETALHE.length}</strong> setores cadastrados no banco. Para atualizar, importe a planilha (colunas: sigla, nome, superior). Nada é salvo antes da sua confirmação.</p>
    <input type="file" accept=".csv" id="setoresArquivo">
    <div id="setoresPrevia" style="margin-top:12px;"></div>
    <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
      <button type="button" class="btn btn-secondary" id="setoresFechar">Fechar</button>
    </div>`;
  fundo.appendChild(caixa);
  document.body.appendChild(fundo);
  caixa.querySelector('#setoresFechar').onclick = () => fundo.remove();
  caixa.querySelector('#setoresArquivo').addEventListener('change', async (e) => {
    const arquivo = e.target.files[0];
    if(!arquivo) return;
    const linhas = lerCSV(await arquivo.text());
    const cab = (linhas[0] || []).map(x => x.trim().toLowerCase());
    if(!cab.includes('sigla') || !cab.includes('nome')) return showToast('A planilha precisa das colunas sigla, nome e superior.');
    const idx = { sigla: cab.indexOf('sigla'), nome: cab.indexOf('nome'), superior: cab.indexOf('superior') };
    const lista = [], erros = [], vistas = new Set();
    linhas.slice(1).forEach((l, k) => {
      const sigla = (l[idx.sigla] || '').trim().toUpperCase();
      const nome = (l[idx.nome] || '').trim();
      const superior = idx.superior >= 0 ? (l[idx.superior] || '').trim().toUpperCase() : '';
      if(!sigla && !nome) return;
      if(!sigla || !nome) return erros.push({ linha: k + 2, motivo: 'Sigla ou nome vazio' });
      if(vistas.has(sigla)) return erros.push({ linha: k + 2, motivo: `Sigla ${sigla} repetida` });
      vistas.add(sigla);
      lista.push({ sigla, nome, superior });
    });
    // Nomes repetidos (ex.: vários "Agente Administrativo") recebem a sigla entre parênteses
    const contagem = {};
    lista.forEach(s => { contagem[s.nome] = (contagem[s.nome] || 0) + 1; });
    lista.forEach(s => { if(contagem[s.nome] > 1) s.nome = `${s.nome} (${s.sigla})`; });
    const siglas = new Set(lista.map(s => s.sigla));
    lista.forEach(s => { if(s.superior && !siglas.has(s.superior)) erros.push({ linha: '—', motivo: `${s.sigla}: superior ${s.superior} não existe na lista` }); });
    mostrarPreviaSetores(caixa.querySelector('#setoresPrevia'), lista, erros);
  });
}

function mostrarPreviaSetores(alvo, lista, erros){
  alvo.innerHTML = '';
  const resumo = document.createElement('p');
  resumo.style.cssText = 'font-size:13.5px;margin:0 0 8px;';
  resumo.textContent = `Setores na planilha: ${lista.length} · Com erro: ${erros.length}`;
  alvo.appendChild(resumo);
  if(erros.length){
    alvo.appendChild(tabela(['Linha', 'Problema'], erros.slice(0, 100).map(e => [[String(e.linha)], [e.motivo, 'color:#9b1c1c;']])));
  }
  alvo.appendChild(tabela(['Sigla', 'Nome', 'Superior'], lista.slice(0, 40).map(s => [[s.sigla], [s.nome], [s.superior || '—']])));
  const botao = document.createElement('button');
  botao.type = 'button'; botao.className = 'btn btn-primary'; botao.style.marginTop = '12px';
  botao.textContent = `Salvar ${lista.length} setores no banco`;
  botao.disabled = erros.length > 0 || lista.length === 0;
  botao.onclick = async () => {
    botao.disabled = true; botao.textContent = 'Salvando...';
    try {
      await FB.salvarSetores(lista);
      definirSetores(lista);
      showToast(`${lista.length} setores salvos no banco.`);
      document.getElementById('setoresModal')?.remove();
    } catch(err){
      console.error(err);
      showToast('Não foi possível salvar os setores. Verifique a conexão e tente de novo.');
      botao.disabled = false; botao.textContent = `Salvar ${lista.length} setores no banco`;
    }
  };
  alvo.appendChild(botao);
}
