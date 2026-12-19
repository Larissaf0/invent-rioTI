/* Backup: exporta um arquivo JSON com todos os dados. Usado pela aba Banco de Dados. */
function exportarCopia(){
  const dados = { exportadoEm: new Date().toISOString(), ...(window.FB ? FB.estadoAtual() : {
    inventario, pecas: pecasAvulsas, observacoes: observacoesCadastradas, backups, tarefas: tarefasRealizadas,
    notas: blocoNotas, secretarias: secretariasNotas, usuarios }) };
  const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'inventario-ti-copia-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
