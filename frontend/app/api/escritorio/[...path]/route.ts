import { cookies } from "next/headers";
import { BackendError, checkOrigin, errorResponse, jsonBody, parse, saveSession, session, type ParseObject } from "../../../../lib/back4app-server";
async function handle(request: Request, context: { params: Promise<{ path: string[] }> }) {
  try {
    const path = (await context.params).path.join("/");
    if (request.method === "POST") checkOrigin(request);
    const data = request.method === "POST" ? await jsonBody(request) : {};
    if (["conta/login", "conta/cadastro", "conta/recuperar"].includes(path) && request.method === "POST") {
      const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BackendError(400, "Informe um e-mail válido.");
      if (path === "conta/recuperar") {
        try { await parse("requestPasswordReset", "POST", { email }); }
        catch (error) { if (!(error instanceof BackendError && error.status === 404)) throw error; }
        return Response.json({ status: "Se houver uma conta para este e-mail, você receberá as instruções de recuperação. Confira também o spam." });
      }
      if (typeof data.senha !== "string" || data.senha.length < (path === "conta/cadastro" ? 10 : 1) || data.senha.length > 128) throw new BackendError(400, "Confira sua senha (10 a 128 caracteres no cadastro).");
      const user = await parse<ParseObject>(path === "conta/login" ? "login" : "users", "POST", {
        username: email, password: data.senha,
        ...(path === "conta/cadastro" ? { email, nome: String(data.nome || "").trim().slice(0,120), empresa: String(data.empresa || "Meu escritório").trim().slice(0,120) } : {}),
      });
      await saveSession(user.sessionToken);
      return Response.json({ status: "Acesso realizado.", usuario: { nome: user.nome, email: user.email } });
    }
    if (path === "conta/sair" && request.method === "POST") {
      const token = (await cookies()).get("ambar-session")?.value;
      try { if (token) await parse("logout", "POST", {}, token); } catch (error) { if (!(error instanceof BackendError && error.status === 401)) throw error; } finally { (await cookies()).delete("ambar-session"); }
      return Response.json({ status: "Sessão encerrada." });
    }
    const { user, token } = await session();
    if (path === "conta") return Response.json({ objectId: user.objectId, nome: user.nome, email: user.email, empresa: user.empresa });
    if (path === "contexto") return Response.json([{ id: user.objectId, nome: user.empresa || "Meu escritório" }]);
    if (path === "organizacao/nome" && request.method === "POST") {
      if (typeof data.nome !== "string" || !data.nome.trim()) throw new BackendError(400, "Informe o nome do escritório.");
      await parse(`users/${user.objectId}`, "PUT", { empresa: data.nome.trim().slice(0,120) }, token);
      return Response.json({ status: "Escritório atualizado." });
    }
    throw new BackendError(404, "Rota não encontrada.");
  } catch (error) { return errorResponse(error); }
}
export const GET = handle;
export const POST = handle;
