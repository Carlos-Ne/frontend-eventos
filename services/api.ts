// =================================================================
// Configuração base da comunicação com a API (backend-eventos)
// -----------------------------------------------------------------
// Toda chamada passa por `requisicao`: ela monta a URL, coloca o token
// do admin quando precisa e transforma o erro da API
// ({ status: "error", message }) num ErroApi com a mensagem pronta.
// =================================================================
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3002").replace(/\/+$/, "");

const CHAVE_TOKEN_ADMIN = "eventos.admin.token";

export class ErroApi extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

export function lerTokenAdmin(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(CHAVE_TOKEN_ADMIN);
  } catch {
    return null;
  }
}

export function salvarTokenAdmin(token: string | null): void {
  try {
    if (token) localStorage.setItem(CHAVE_TOKEN_ADMIN, token);
    else localStorage.removeItem(CHAVE_TOKEN_ADMIN);
  } catch {
    // navegador sem armazenamento: o token vale só nesta aba
  }
}

type Opcoes = {
  metodo?: "GET" | "POST" | "PATCH" | "DELETE";
  corpo?: unknown;
  admin?: boolean; // envia o token do admin
  formulario?: FormData; // upload de arquivo
};

export async function requisicao<T>(caminho: string, op: Opcoes = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (op.corpo !== undefined) headers["Content-Type"] = "application/json";
  if (op.admin) {
    const token = lerTokenAdmin();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: op.metodo ?? "GET",
      headers,
      body: op.formulario ?? (op.corpo !== undefined ? JSON.stringify(op.corpo) : undefined),
      cache: "no-store",
    });
  } catch {
    throw new ErroApi("Não foi possível falar com a API. Ela está ligada?", 0);
  }

  if (resposta.status === 204) return undefined as T;
  const json = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new ErroApi(json.message ?? `Erro ${resposta.status}`, resposta.status);
  }
  return json as T;
}

// Monta "?a=1&b=2" ignorando valores vazios.
export function consulta(parametros: Record<string, string | number | boolean | undefined | null>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(parametros)) {
    if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  }
  const texto = p.toString();
  return texto ? `?${texto}` : "";
}
