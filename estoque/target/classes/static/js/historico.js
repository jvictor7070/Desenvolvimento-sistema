let historicoCache = [];

async function carregarHistorico() {
  try {
    const lista = await apiRequest('/api/movimentacoes');
    historicoCache = Array.isArray(lista) ? lista : [];
    aplicarFiltrosHistorico();
  } catch (err) {
    mostrarMensagem(err.message, 'erro');
  }
}

function aplicarFiltrosHistorico() {
  const termoProduto = document.getElementById('filtroProduto').value.trim().toLowerCase();
  const tipoSelecionado = document.getElementById('filtroTipo').value;

  const filtrados = historicoCache.filter(m => {
    const nomeProduto = (m.produto?.nome || '').toLowerCase();
    const bateProduto = !termoProduto || nomeProduto.includes(termoProduto);
    const bateTipo = !tipoSelecionado || m.tipo === tipoSelecionado;
    return bateProduto && bateTipo;
  });

  renderizarTabelaHistorico(filtrados);
}

function renderizarTabelaHistorico(lista) {
  const tbody = document.getElementById('tabelaHistorico');
  tbody.innerHTML = '';

  if (lista.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="texto-centro">Nenhuma movimentação registrada.</td></tr>';
    return;
  }

  lista.forEach(m => {
    const id = m.idMovimentacao ?? m.id;
    const isEntrada = m.tipo === 'ENTRADA';
    const classeBadge = isEntrada ? 'badge-entrada' : 'badge-saida';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${id}</td>
      <td>${escapeHtml(m.produto?.nome) || '-'}</td>
      <td><span class="badge ${classeBadge}">${m.tipo}</span></td>
      <td>${m.quantidade}</td>
      <td>${formatarDataHora(m.dataHora)}</td>
      <td>${escapeHtml(m.usuario?.nome) || '-'}</td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById('filtroProduto').addEventListener('input', aplicarFiltrosHistorico);
document.getElementById('filtroTipo').addEventListener('change', aplicarFiltrosHistorico);

carregarHistorico();