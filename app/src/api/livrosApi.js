import { API_URL } from "../config";

const TIMEOUT_MS = 8000;

// Converte o corpo de erro do FastAPI (string ou lista de erros de validação) em texto.
function mensagemDeErro(dados, status) {
  const detalhe = dados && dados.detail;
  if (typeof detalhe === "string") return detalhe;
  if (Array.isArray(detalhe) && detalhe.length > 0) {
    return detalhe.map((d) => `${(d.loc || []).slice(1).join(".")}: ${d.msg}`).join("\n");
  }
  return `Erro ${status} ao falar com a API.`;
}

// Função única de requisição HTTP: timeout, tratamento de erros de rede e de JSON inválido.
async function requisicao(caminho, opcoes = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const resposta = await fetch(`${API_URL}${caminho}`, {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      ...opcoes,
    });

    if (resposta.status === 204) return null; // DELETE: sem corpo

    let dados;
    try {
      dados = await resposta.json();
    } catch {
      throw new Error("Resposta inválida recebida da API.");
    }
    if (!resposta.ok) throw new Error(mensagemDeErro(dados, resposta.status));
    return dados;
  } catch (erro) {
    if (erro.name === "AbortError") {
      throw new Error("A API demorou demais para responder. Verifique a conexão.");
    }
    if (erro instanceof TypeError) {
      throw new Error(`Não foi possível conectar à API em ${API_URL}.`);
    }
    throw erro;
  } finally {
    clearTimeout(timer);
  }
}

// GET /livros?busca=&categoria=
export function listarLivros({ busca = "", categoria = "" } = {}) {
  const params = [];
  if (busca) params.push(`busca=${encodeURIComponent(busca)}`);
  if (categoria) params.push(`categoria=${encodeURIComponent(categoria)}`);
  const query = params.length ? `?${params.join("&")}` : "";
  return requisicao(`/livros${query}`);
}

// GET /categorias
export const listarCategorias = () => requisicao("/categorias");

// GET /livros/{id}
export const buscarLivro = (id) => requisicao(`/livros/${id}`);

// POST /livros
export const criarLivro = (livro) =>
  requisicao("/livros", { method: "POST", body: JSON.stringify(livro) });

// PUT /livros/{id}
export const atualizarLivro = (id, livro) =>
  requisicao(`/livros/${id}`, { method: "PUT", body: JSON.stringify(livro) });

// PATCH /livros/{id}
export const alterarLivro = (id, campos) =>
  requisicao(`/livros/${id}`, { method: "PATCH", body: JSON.stringify(campos) });

// DELETE /livros/{id}
export const excluirLivro = (id) => requisicao(`/livros/${id}`, { method: "DELETE" });
