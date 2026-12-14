const API_URL = "http://localhost:3000";

// Centraliza todas as chamadas para padronizar corpo e mensagens de erro.
export async function apiFetch(method, caminho, corpo) {
  const opcoes = {
    method: method,
    headers: { "Content-Type": "application/json" },
  };

  if (corpo !== undefined && corpo !== null) {
    opcoes.body = JSON.stringify(corpo);
  }

  let resposta;
  try {
    resposta = await fetch(API_URL + caminho, opcoes);
  } catch (erro) {
    throw new Error("A API está fora do ar. Inicie o backend em http://localhost:3000.");
  }

  if (resposta.status === 204) {
    return null;
  }

  const dados = await resposta.json();

  if (!resposta.ok) {
    const erro = new Error(dados.erro || "Não foi possível concluir a operação.");
    erro.detalhes = dados.detalhes || [];
    throw erro;
  }

  return dados;
}
