const API_URL = '/api/categorias';

const form = document.getElementById('form-categoria');
const inputId = document.getElementById('categoria-id');
const inputNome = document.getElementById('nome');
const inputDescricao = document.getElementById('descricao');
const tituloForm = document.getElementById('titulo-form');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');
const tabelaBody = document.getElementById('tabela-categorias');
const campoPesquisa = document.getElementById('campo-pesquisa');
const alerta = document.getElementById('alerta');

document.addEventListener('DOMContentLoaded', () => carregarCategorias());

function exibirMensagem(texto, tipo = 'success') {
    alerta.textContent = texto;
    alerta.className = `alert alert-${tipo}`;
    alerta.style.display = 'block';
    setTimeout(() => {
        alerta.style.display = 'none';
    }, 5000);
}

async function carregarCategorias(termo = '') {
    try {
        const url = termo ? `${API_URL}?nome=${encodeURIComponent(termo)}` : API_URL;
        const resposta = await fetch(url);
        if (!resposta.ok) throw new Error('Falha ao carregar categorias.');

        const categorias = await resposta.json();
        renderizarTabela(categorias);
    } catch (erro) {
        exibirMensagem(erro.message, 'error');
    }
}

function renderizarTabela(categorias) {
    tabelaBody.innerHTML = '';

    if (categorias.length === 0) {
        tabelaBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">Nenhuma categoria encontrada.</td></tr>`;
        return;
    }

    categorias.forEach(cat => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${cat.id}</td>
            <td>${escapeHtml(cat.nome)}</td>
            <td>${cat.descricao ? escapeHtml(cat.descricao) : '-'}</td>
            <td>
                <button class="btn btn-warning btn-sm" onclick="prepararEdicao(${cat.id})">Editar</button>
                <button class="btn btn-danger btn-sm btn-excluir">Excluir</button>
            </td>
        `;
        tr.querySelector('.btn-excluir').addEventListener('click', () => excluirCategoria(cat.id, cat.nome));
        tabelaBody.appendChild(tr);
    });
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = inputId.value;
    const payload = {
        nome: inputNome.value,
        descricao: inputDescricao.value
    };

    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.mensagem || 'Erro ao salvar categoria.');
        }

        exibirMensagem(id ? 'Categoria atualizada com sucesso!' : 'Categoria cadastrada com sucesso!', 'success');
        resetarFormulario();
        carregarCategorias(campoPesquisa.value);
    } catch (erro) {
        exibirMensagem(erro.message, 'error');
    }
});

async function prepararEdicao(id) {
    try {
        const resposta = await fetch(`${API_URL}/${id}`);
        const cat = await resposta.json();

        if (!resposta.ok) {
            throw new Error(cat.mensagem || 'Erro ao buscar dados da categoria.');
        }

        inputId.value = cat.id;
        inputNome.value = cat.nome;
        inputDescricao.value = cat.descricao || '';
        tituloForm.textContent = `Editar Categoria #${cat.id}`;
        btnSalvar.textContent = 'Atualizar Categoria';
        btnCancelar.style.display = 'inline-block';
        inputNome.focus();
    } catch (erro) {
        exibirMensagem(erro.message, 'error');
    }
}

async function excluirCategoria(id, nome) {
    if (!confirm(`Deseja realmente excluir a categoria "${nome}"?`)) return;

    try {
        const resposta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.mensagem || 'Não foi possível excluir a categoria.');
        }

        exibirMensagem(dados.mensagem || 'Categoria excluída com sucesso!', 'success');
        if (inputId.value == id) resetarFormulario();
        carregarCategorias(campoPesquisa.value);
    } catch (erro) {
        exibirMensagem(erro.message, 'error');
    }
}

function resetarFormulario() {
    form.reset();
    inputId.value = '';
    tituloForm.textContent = 'Nova Categoria';
    btnSalvar.textContent = 'Salvar Categoria';
    btnCancelar.style.display = 'none';
}

btnCancelar.addEventListener('click', resetarFormulario);

document.getElementById('btn-pesquisar').addEventListener('click', () => {
    carregarCategorias(campoPesquisa.value);
});

document.getElementById('btn-limpar').addEventListener('click', () => {
    campoPesquisa.value = '';
    carregarCategorias();
});

campoPesquisa.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') carregarCategorias(campoPesquisa.value);
});

function escapeHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}