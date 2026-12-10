let produtosCache = [];

async function carregarCategoriasSelect() {
  const select = document.getElementById('categoriaId');
  try {
    const categorias = await apiRequest('/api/categorias');
    select.innerHTML = '<option value="">Selecione uma categoria...</option>';

    categorias.forEach(cat => {
      const id = cat.idCategoria ?? cat.id;
      const option = document.createElement('option');
      option.value = id;
      option.textContent = cat.nome;
      select.appendChild(option);
    });
  } catch (err) {
    select.innerHTML = '<option value="">Erro ao carregar categorias</option>';
    mostrarMensagem(err.message, 'erro');
  }
}

async function carregarProdutos() {
  const termo = document.getElementById('buscaNome').value.trim();
  const url = termo ? `/api/produtos?nome=${encodeURIComponent(termo)}` : '/api/produtos';

  try {
    const lista = await apiRequest(url);
    produtosCache = Array.isArray(lista) ? lista : [];
    renderizarTabelaProdutos(produtosCache);
  } catch (err) {
    mostrarMensagem(err.message, 'erro');
  }
}

function renderizarTabelaProdutos(lista) {
  const tbody = document.getElementById('tabelaProdutos');
  tbody.innerHTML = '';

  if (lista.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="texto-centro">Nenhum produto encontrado.</td></tr>';
    return;
  }

  lista.forEach(p => {
    const id = p.idProduto ?? p.id;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${id}</td>
      <td>${p.nome}</td>
      <td>${p.quantidade}</td>
      <td>${formatarMoeda(p.preco)}</td>
      <td>${p.categoria?.nome || '-'}</td>
      <td>${p.usuario?.nome || '-'}</td>
      <td>
        <button type="button" class="btn-sm" onclick="prepararEdicaoProduto(${id})">Editar</button>
        <button type="button" class="btn-sm btn-danger" onclick="excluirProduto(${id})">Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById('formProduto').addEventListener('submit', async (e) => {
  e.preventDefault();
  limparMensagem();

  const idProduto = document.getElementById('idProduto').value;
  const nome = document.getElementById('nome').value.trim();
  const quantidade = Number(document.getElementById('quantidade').value);
  const preco = Number(document.getElementById('preco').value);
  const categoriaId = Number(document.getElementById('categoriaId').value);

  if (!nome || !categoriaId || Number.isNaN(quantidade) || quantidade < 0 || Number.isNaN(preco) || preco <= 0) {
    mostrarMensagem('Preencha todos os campos obrigatórios com valores válidos.', 'erro');
    return;
  }

  const payload = {
    nome,
    quantidade,
    preco,
    categoria: { idCategoria: categoriaId }
  };

  try {
    if (idProduto) {
      await apiRequest(`/api/produtos/${idProduto}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      mostrarMensagem('Produto atualizado com sucesso!', 'sucesso');
    } else {
      await apiRequest('/api/produtos', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      mostrarMensagem('Produto cadastrado com sucesso!', 'sucesso');
    }

    limparFormProduto();
    await carregarProdutos();
  } catch (err) {
    mostrarMensagem(err.message, 'erro');
  }
});

function prepararEdicaoProduto(id) {
  const produto = produtosCache.find(p => (p.idProduto ?? p.id) === id);
  if (!produto) return;

  document.getElementById('idProduto').value = id;
  document.getElementById('nome').value = produto.nome;
  document.getElementById('quantidade').value = produto.quantidade;
  document.getElementById('preco').value = produto.preco;
  document.getElementById('categoriaId').value = produto.categoria?.idCategoria ?? produto.categoria?.id ?? '';
  document.getElementById('tituloForm').textContent = `Editar Produto #${id}`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function excluirProduto(id) {
  if (!confirm('Deseja realmente excluir este produto?')) return;
  limparMensagem();

  try {
    await apiRequest(`/api/produtos/${id}`, { method: 'DELETE' });
    mostrarMensagem('Produto excluído com sucesso!', 'sucesso');
    await carregarProdutos();
  } catch (err) {
    mostrarMensagem(err.message, 'erro');
  }
}

function limparFormProduto() {
  document.getElementById('formProduto').reset();
  document.getElementById('idProduto').value = '';
  document.getElementById('tituloForm').textContent = 'Cadastrar Produto';
}

function limparBuscaProdutos() {
  document.getElementById('buscaNome').value = '';
  carregarProdutos();
}

carregarCategoriasSelect();
carregarProdutos();