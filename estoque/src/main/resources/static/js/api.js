function mostrarMensagem(texto, tipo = 'sucesso') {
  const el = document.getElementById('mensagem');
  if (!el) return;
  el.textContent = texto;
  el.className = `msg ${tipo}`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function limparMensagem() {
  const el = document.getElementById('mensagem');
  if (!el) return;
  el.textContent = '';
  el.className = 'msg';
}

async function extrairErro(response) {
  const texto = await response.text();
  try {
    const json = JSON.parse(texto);
    if (Array.isArray(json.errors) && json.errors.length > 0) {
      return json.errors.map(e => e.defaultMessage || e.message).join(' | ');
    }
    return json.mensagem || json.message || json.erro || texto || 'Erro ao processar a solicitação.';
  } catch {
    return texto || `Erro HTTP ${response.status}`;
  }
}

async function apiRequest(url, options = {}) {
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options
  };

  const response = await fetch(url, config);

  if (response.status === 401) {
    window.location.href = '/login.html';
    return null;
  }

  if (!response.ok) {
    throw new Error(await extrairErro(response));
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  return contentType.includes('application/json') ? response.json() : response.text();
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function formatarDataHora(dataHora) {
  if (!dataHora) return '-';
  if (Array.isArray(dataHora)) {
    const [ano, mes, dia, hora = 0, min = 0, seg = 0] = dataHora;
    return new Date(ano, mes - 1, dia, hora, min, seg).toLocaleString('pt-BR');
  }
  return new Date(dataHora).toLocaleString('pt-BR');
}
function escapeHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}
