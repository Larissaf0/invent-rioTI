/* Ações da barra superior: Sincronizar agora e Exportar cópia de segurança */
(function(){
  const topo = document.getElementById('topbarLogoutBtn');
  if(!topo) return;
  const botao = (id, texto, dica, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.id = id; b.className = 'btn btn-secondary btn-sm';
    b.title = dica; b.textContent = texto; b.style.marginRight = '8px';
    b.addEventListener('click', fn);
    return b;
  };
  topo.before(
    botao('btnSincronizarAgora', 'Sincronizar agora', 'Envia os dados deste computador para o banco', sincronizarAgora),
    botao('btnExportarCopia', 'Exportar cópia', 'Baixa um arquivo com todos os dados', exportarCopia)
  );
})();

async function sincronizarAgora(){
  if(!window.FB || !FB.usuarioLogado()) return showToast('Faça login para sincronizar.');
  showToast('Sincronizando...');
  const ok = await FB.sincronizar(FB.estadoAtual());
  showToast(ok ? 'Dados sincronizados.' : 'Não foi possível sincronizar agora. Tente de novo.');
}

function exportarCopia(){
  const dados = { exportadoEm: new Date().toISOString(), ...(window.FB ? FB.estadoAtual() : {}) };
  const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'inventario-ti-copia-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
