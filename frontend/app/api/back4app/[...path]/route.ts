import { BackendError, checkOrigin, errorResponse, jsonBody, ownerACL, parse, pointer, session, type ParseObject } from "../../../../lib/back4app-server";

const classes = new Set(["Processo", "Providencia", "Categoria", "Responsavel", "Movimentacao", "Comentario"]);
const fields: Record<string, string[]> = { Processo: ["numero", "titulo", "status", "descricao"], Providencia: ["titulo", "descricao", "status", "prazo", "processo"], Comentario: ["texto", "providencia"] };
const encode = (value: unknown) => encodeURIComponent(JSON.stringify(value));

async function handle(request: Request, context: { params: Promise<{ path: string[] }> }) {
  try {
    if (request.method !== "GET") checkOrigin(request);
    const { token, user } = await session();
    const parts = (await context.params).path;
    if (parts.join("/") === "users/me" && request.method === "GET") return Response.json({ objectId: user.objectId, username: user.username, nome: user.nome, empresa: user.empresa });
    const [kind, name, id] = parts;
    if (kind !== "classes" || !classes.has(name) || parts.length > 3 || id && !/^[a-zA-Z0-9]{10}$/.test(id)) throw new BackendError(404, "Rota não encontrada.");
    const path = `classes/${name}`;
    const own = async (cls: string, oid: string) => {
      if (!/^[a-zA-Z0-9]{10}$/.test(oid)) throw new BackendError(400, "Identificador inválido.");
      const item = await parse<ParseObject>(`classes/${cls}/${oid}`, "GET", undefined, token);
      if (item.dono?.objectId !== user.objectId) throw new BackendError(404, "Registro não encontrado.");
      return item;
    };
    if (id) await own(name, id);
    if (request.method === "GET") {
      if (id) return Response.json(await own(name, id), { headers: { "Cache-Control": "no-store" } });
      const url = new URL(request.url);
      let filter: Record<string, unknown> = {};
      try { filter = JSON.parse(url.searchParams.get("where") || "{}"); } catch { throw new BackendError(400, "Filtro inválido."); }
      const permitted: Record<string, unknown> = {};
      if (typeof filter.status === "string") permitted.status = filter.status;
      for (const [field, cls] of [["providencia", "Providencia"], ["processo", "Processo"]]) {
        const value = filter[field] as { objectId?: string } | undefined;
        if (value?.objectId) { await own(cls, value.objectId); permitted[field] = pointer(cls, value.objectId); }
      }
      permitted.dono = pointer("_User", user.objectId);
      const query = `?where=${encode(permitted)}&order=-createdAt&limit=200&include=processo,providencia,autor`;
      return Response.json(await parse(path + query, "GET", undefined, token), { headers: { "Cache-Control": "no-store" } });
    }
    if (!fields[name]) throw new BackendError(405, "Esta entidade é somente leitura.");
    if (request.method === "DELETE") {
      if (!id) throw new BackendError(400, "Informe o registro.");
      if (name === "Processo") {
        const related = await parse<{ results: ParseObject[] }>(`classes/Providencia?where=${encode({ processo: pointer(name, id), dono: pointer("_User", user.objectId) })}&limit=1`, "GET", undefined, token);
        if (related.results.length) throw new BackendError(409, "Exclua ou desvincule as providências deste processo antes de excluí-lo.");
      }
      return Response.json(await parse(`${path}/${id}`, "DELETE", undefined, token));
    }
    if (request.method !== "POST" && request.method !== "PUT") throw new BackendError(405, "Método não permitido.");
    if (request.method === "PUT" && !id || request.method === "POST" && id) throw new BackendError(400, "Operação inválida.");
    const input = await jsonBody(request);
    const body: Record<string, unknown> = {};
    for (const field of fields[name]) if (input[field] !== undefined) body[field] = input[field];
    const required = name === "Processo" ? ["titulo", "numero"] : name === "Comentario" ? ["texto"] : ["titulo"];
    for (const key of required) if (typeof body[key] !== "string" || !(body[key] as string).trim()) throw new BackendError(400, "Preencha os campos obrigatórios.");
    for (const [key, value] of Object.entries(body)) if (typeof value === "string") {
      if (value.length > (key === "descricao" || key === "texto" ? 3000 : 160)) throw new BackendError(400, "Um campo excedeu o limite de tamanho.");
      body[key] = value.trim();
    }
    if (name === "Providencia" && !["pendente", "em_andamento", "concluida"].includes(String(body.status))) throw new BackendError(400, "Situação inválida.");
    if (name === "Processo" && !["Em andamento", "Aguardando revisão", "Concluído"].includes(String(body.status))) throw new BackendError(400, "Situação inválida.");
    for (const [field, cls] of [["processo", "Processo"], ["providencia", "Providencia"]]) {
      const value = body[field] as { objectId?: string; __op?: string } | undefined;
      if (value?.__op === "Delete") { body[field] = { __op: "Delete" }; continue; }
      if (value) { if (!value.objectId) throw new BackendError(400, "Vínculo inválido."); await own(cls, value.objectId); body[field] = pointer(cls, value.objectId); }
    }
    if (name === "Comentario" && !body.providencia) throw new BackendError(400, "Escolha uma providência.");
    if (body.prazo && (body.prazo as any).__op !== "Delete") {
      const iso = (body.prazo as any).iso;
      if (typeof iso !== "string" || Number.isNaN(Date.parse(iso))) throw new BackendError(400, "Prazo inválido.");
      body.prazo = { __type: "Date", iso: new Date(iso).toISOString() };
    }
    if (!id) { body.dono = pointer("_User", user.objectId); body.ACL = ownerACL(user.objectId); if (name === "Comentario") body.autor = pointer("_User", user.objectId); }
    return Response.json(await parse(path + (id ? `/${id}` : ""), request.method, body, token), { status: id ? 200 : 201 });
  } catch (error) { return errorResponse(error); }
}
export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const DELETE = handle;
