let produtosMovCache = [];

async function carregarProdutosMovimentacao() {
  const select = document.getElementById('produtoId');
  try {
    const lista = await apiRequest('/api/produtos');
    produtosMovCache = Array.isArray(lista) ? lista : [];
    select.innerHTML = '<option value="">Selecione um produto...</option>';

    produtosMovCache.forEach(p => {
      const id = p.idProduto ?? p.id;
      const option = document.createElement('option');
      option.value = id;
      option.textContent = `${p.nome} (Disponível: ${p.quantidade})`;
      select.appendChild(option);
    });

    atualizarPreviewEstoque();
  } catch (err) {
    select.innerHTML = '<option value="">Erro ao carregar produtos</option>';
    mostrarMensagem(err.message, 'erro');
  }
}

function atualizarPreviewEstoque() {
  const box = document.getElementById('previewEstoque');
  const produtoId = Number(document.getElementById('produtoId').value);
  const tipo = document.getElementById('tipo').value;
  const qtd = Number(document.getElementById('quantidade').value);

  const produto = produtosMovCache.find(p => (p.idProduto ?? p.id) === produtoId);
  if (!produto) {
    box.style.display = 'none';
    return;
  }

  const atual = Number(produto.quantidade);
  const delta = Number.isNaN(qtd) || qtd <= 0 ? 0 : qtd;
  const projetado = tipo === 'ENTRADA' ? atual + delta : atual - delta;

  box.style.display = 'block';
  if (tipo === 'SAIDA' && delta > atual) {
    box.style.borderLeftColor = '#dc2626';
    box.innerHTML = `<strong>Atenção:</strong> Estoque atual de <strong>${produto.nome}</strong> é <strong>${atual}</strong>. Saída de <strong>${delta}</strong> excede o disponível.`;
  } else {
    box.style.borderLeftColor = '#2563eb';
    box.innerHTML = `Produto: <strong>${produto.nome}</strong> | Estoque atual: <strong>${atual}</strong> → Saldo após operação: <strong>${projetado}</strong>`;
  }
}

document.getElementById('produtoId').addEventListener('change', atualizarPreviewEstoque);
document.getElementById('tipo').addEventListener('change', atualizarPreviewEstoque);
document.getElementById('quantidade').addEventListener('input', atualizarPreviewEstoque);

document.getElementById('formMovimentacao').addEventListener('submit', async (e) => {
  e.preventDefault();
  limparMensagem();

  const produtoId = Number(document.getElementById('produtoId').value);
  const tipo = document.getElementById('tipo').value;
  const quantidade = Number(document.getElementById('quantidade').value);

  const produto = produtosMovCache.find(p => (p.idProduto ?? p.id) === produtoId);
  if (!produto) {
    mostrarMensagem('Selecione um produto válido.', 'erro');
    return;
  }

  if (Number.isNaN(quantidade) || quantidade <= 0) {
    mostrarMensagem('A quantidade movimentada deve ser maior que zero.', 'erro');
    return;
  }

  if (tipo === 'SAIDA' && quantidade > produto.quantidade) {
    mostrarMensagem(`Saída bloqueada: estoque disponível (${produto.quantidade}) é menor que a quantidade solicitada (${quantidade}).`, 'erro');
    return;
  }

  const payload = {
    produto: { idProduto: produtoId },
    tipo,
    quantidade
  };

  try {
    await apiRequest('/api/movimentacoes', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    mostrarMensagem('Movimentação registrada e estoque atualizado com sucesso!', 'sucesso');
    document.getElementById('formMovimentacao').reset();
    await carregarProdutosMovimentacao();
  } catch (err) {
    mostrarMensagem(err.message, 'erro');
  }
});

carregarProdutosMovimentacao();