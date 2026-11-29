import { cookies } from "next/headers";
export class BackendError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export type ParseObject = { objectId: string; [key: string]: any };
export const pointer = (className: string, objectId: string) => ({ __type: "Pointer", className, objectId });
export const ownerACL = (id: string) => ({ [id]: { read: true, write: true } });
export async function parse<T = ParseObject>(path: string, method = "GET", body?: unknown, token?: string): Promise<T> {
  const id = process.env.BACK4APP_APP_ID;
  const key = process.env.BACK4APP_REST_KEY;
  if (!id || !key) throw new BackendError(503, "O banco ainda não foi configurado neste ambiente.");
  const base = process.env.BACK4APP_SERVER_URL || "https://parseapi.back4app.com";
  if (!base.startsWith("https://")) throw new BackendError(503, "A conexão do banco precisa usar HTTPS.");
  let response: Response;
  try {
    response = await fetch(base.replace(/\/$/, "") + "/" + path, {
      method, cache: "no-store", signal: AbortSignal.timeout(15000),
      headers: { "X-Parse-Application-Id": id, "X-Parse-REST-API-Key": key,
        "Content-Type": "application/json", ...(token ? { "X-Parse-Session-Token": token } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch { throw new BackendError(503, "Não foi possível acessar o banco. Tente novamente."); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = data.code;
    const status = code === 209 || code === 101 && path === "login" ? 401 : code === 101 ? 404 : code === 119 ? 403 : response.status;
    const message = code === 209 ? "Sua sessão expirou. Entre novamente." : code === 101 && path === "login" ? "E-mail ou senha incorretos." : code === 101 ? "Registro não encontrado." : code === 202 || code === 203 ? "Já existe uma conta com este e-mail." : code === 119 ? "Você não tem permissão para essa operação." : "Não foi possível concluir a operação no banco.";
    throw new BackendError(status, message);
  }
  return data as T;
}
export async function session() {
  const token = (await cookies()).get("ambar-session")?.value;
  if (!token) throw new BackendError(401, "Entre na sua conta para continuar.");
  const user = await parse<ParseObject>("users/me", "GET", undefined, token);
  return { token, user };
}
export async function saveSession(token: string) {
  (await cookies()).set("ambar-session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
}
export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  // Next pode normalizar request.url para localhost mesmo quando o navegador usa
  // 127.0.0.1. O Host recebido representa o destino real da requisição.
  let originHost: string | undefined;
  try { originHost = origin ? new URL(origin).host : undefined; } catch { throw new BackendError(403, "Origem recusada."); }
  if (request.headers.get("sec-fetch-site") === "cross-site" || originHost && originHost !== request.headers.get("host")) throw new BackendError(403, "Origem recusada.");
}
export async function jsonBody(request: Request, limite = 16000): Promise<Record<string, any>> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new BackendError(415, "Envie dados em JSON.");
  const raw = await request.text();
  if (raw.length > limite) throw new BackendError(413, "Dados acima do limite.");
  try { const data = JSON.parse(raw); if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error(); return data; }
  catch { throw new BackendError(400, "Dados inválidos."); }
}
export function errorResponse(error: unknown) {
  return Response.json({ erro: error instanceof BackendError ? error.message : "Não foi possível completar a operação." }, { status: error instanceof BackendError ? error.status : 500, headers: { "Cache-Control": "no-store" } });
}
