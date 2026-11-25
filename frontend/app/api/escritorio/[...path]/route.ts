const origin = process.env.AMBAR_BACKEND_URL ?? "http://127.0.0.1:8095";
const allowed = /^(conta(?:\/(?:cadastro|login|sair|recuperar|redefinir))?|contexto|organizacao\/nome|casos(?:\/\d+\/(?:detalhe|historico|consultar|avancar-demo))?|demonstracao)$/;

async function forward(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const path = (await context.params).path.join("/");
  if (!allowed.test(path)) return new Response(null, { status: 404 });
  const url = new URL(request.url);
  const post = request.method === "POST";
  if (post && (request.headers.get("sec-fetch-site") === "cross-site" ||
    (request.headers.has("origin") && request.headers.get("origin") !== url.origin))) {
    return Response.json({ erro: "Origem recusada." }, { status: 403 });
  }
  try {
    const upstream = await fetch(new URL("/api/" + path + url.search, origin), {
      method: request.method,
      headers: { Cookie: request.headers.get("cookie") ?? "", ...(post ? { "Content-Type": "application/json" } : {}) },
      body: post ? await request.text() : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
      redirect: "error",
    });
    const headers = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store" });
    for (const cookie of upstream.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch {
    return Response.json({ erro: "Serviço do escritório indisponível." }, { status: 503 });
  }
}
export const GET = forward;
export const POST = forward;
