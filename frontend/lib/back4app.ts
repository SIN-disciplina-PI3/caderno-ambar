// O navegador usa a sessão HttpOnly; nenhuma chave administrativa é incluída no bundle.
export async function requisicao<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch("/api/back4app" + path, {
    method, credentials: "same-origin", cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.erro ?? "Não foi possível completar a operação.");
  return data as T;
}
