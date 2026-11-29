import { campos, revisoes, situacoes, limitePdf, type Campo, type Documento, type Evento, type Versao } from "../../../../features/processos/modelo";
import { BackendError, checkOrigin, errorResponse, jsonBody, ownerACL, parse, pointer, session, type ParseObject } from "../../../../lib/back4app-server";

const classes = new Set(["Processo", "Providencia", "Categoria", "Responsavel", "Movimentacao", "Comentario"]);
const fields: Record<string, string[]> = { Processo: ["numero", "titulo", "status", "descricao"], Providencia: ["titulo", "descricao", "status", "prazo", "processo"], Comentario: ["texto", "providencia"] };
const lerHistorico = (valor: unknown): Evento[] => {
  if (Array.isArray(valor)) return valor;
  if (typeof valor !== "string" || !valor) return [];
  const eventos: unknown = JSON.parse(valor);
  return Array.isArray(eventos) ? eventos : [];
};
const encode = (value: unknown) => encodeURIComponent(JSON.stringify(value));

const texto = (valor: unknown, max = 160) => {
        if (typeof valor !== "string" || valor.trim().length > max) throw new BackendError(400, "Confira o tamanho e o formato dos campos.");
        return valor.trim();
      };
function versaoPdf(arquivo: { base64?: unknown; nome?: unknown }, evento: Evento) {
  const base64 = texto(arquivo.base64, 4 * Math.ceil(limitePdf / 3));
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length > limitePdf || bytes.toString("base64") !== base64 || bytes.subarray(0,5).toString() !== "%PDF-") throw new BackendError(400, "Envie um PDF válido de até 48 KB.");
  return { id: crypto.randomUUID(), nome: texto(arquivo.nome), data: evento.data, autor: evento.autor, tamanho: bytes.length, base64 };
}
async function handle(request: Request, context: { params: Promise<{ path: string[] }> }) {
  try {
    if (request.method !== "GET") checkOrigin(request);
    const { token, user } = await session();
    const parts = (await context.params).path;
    if (parts.join("/") === "users/me" && request.method === "GET") return Response.json({ objectId: user.objectId, username: user.username, nome: user.nome, empresa: user.empresa });
        const [kind, name, id, recurso, documentoId, versaoId] = parts;
    if (kind === "classes" && name === "Processo" && id && recurso === "ficha") {
      if (!/^[a-zA-Z0-9]{10}$/.test(id) || parts.length > 6) throw new BackendError(404, "Processo não encontrado.");
      const processo = await parse<ParseObject>("classes/Processo/" + id, "GET", undefined, token);
      if (processo.dono?.objectId !== user.objectId) throw new BackendError(404, "Processo não encontrado.");
      type Arquivo = Versao & { base64: string };
      type Anexo = Omit<Documento, "versoes"> & { versoes: Arquivo[] };
      const ficha = (processo.ficha ?? {}) as Partial<Record<Campo, string>>;
      const documentos = (processo.anexosProcesso ?? []) as Anexo[];
      const eventos = lerHistorico(processo.historico);
      const valores = Object.fromEntries(Object.keys(campos).map(campo => [campo, String(
        ["numero", "titulo", "descricao", "status"].includes(campo) ? processo[campo] ?? "" :
          ficha[campo as Campo] ?? (campo === "revisao" ? revisoes[0] : "")
      )]));
      const relacionados = (classe: string) => parse<{ results: ParseObject[] }>(
        "classes/" + classe + "?where=" + encode({ processo: pointer("Processo", id), dono: pointer("_User", user.objectId) }) + "&limit=200",
        "GET", undefined, token
      );
      if (request.method === "GET" && documentoId && versaoId) {
        const arquivo = documentos.find(doc => doc.id === documentoId)?.versoes.find(v => v.id === versaoId);
        if (!arquivo) throw new BackendError(404, "Arquivo não encontrado.");
        return new Response(new Uint8Array(Buffer.from(arquivo.base64, "base64")), { headers: {
          "Content-Type": "application/pdf", "Content-Disposition": (new URL(request.url).searchParams.has("baixar") ? "attachment" : "inline") + "; filename*=UTF-8''" + encodeURIComponent(arquivo.nome).replace(/'/g, "%27"),
          "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "sandbox",
        } });
      }
      if (documentoId || versaoId) throw new BackendError(404, "Rota não encontrada.");
      if (request.method === "GET") {
        const [mov, prov] = await Promise.all([relacionados("Movimentacao"), relacionados("Providencia")]);
        const historico = [
          ...(eventos.some(evento => evento.titulo === "Processo cadastrado") ? [] : [{ id: "criacao", titulo: "Processo cadastrado", data: processo.createdAt, autor: "" }]),
          ...mov.results.map(m => ({ id: m.objectId, titulo: m.titulo, data: m.data?.iso ?? m.createdAt, autor: "", descricao: m.descricao })),
          ...eventos,
        ].sort((a,b) => String(b.data).localeCompare(String(a.data)));
        return Response.json({ valores, atualizado: processo.updatedAt, historico, providencias: prov.results.map(p => ({ id:p.objectId, titulo:p.titulo, prazo:p.prazo?.iso, status:p.status })),
          documentos: documentos.map(doc => ({...doc, versoes: doc.versoes.map(({base64: _, ...versao}) => versao)})) }, { headers: { "Cache-Control": "private, no-store" } });
      }
      if (request.method !== "PUT") throw new BackendError(405, "Método não permitido.");
      const input = await jsonBody(request, 80_000);
      if (input.atualizado !== processo.updatedAt) throw new BackendError(409, "O processo foi atualizado. Recarregue a ficha antes de salvar.");
      const patch: Record<string, unknown> = {};
      const evento: Evento = { id: crypto.randomUUID(), titulo: "Processo atualizado", data: new Date().toISOString(), autor: user.nome || user.username };
      if (input.valores) {
        const novos = { ...valores };
        for (const campo of Object.keys(campos) as Campo[]) {
          if (Object.hasOwn(input.valores, campo)) novos[campo] = texto(input.valores[campo], ["descricao","notaRevisao"].includes(campo) ? 3000 : 160);
        }
        if (!novos.numero || !novos.titulo || !situacoes.some(s => s === novos.status) || !revisoes.some(s => s === novos.revisao)) throw new BackendError(400, "Confira título, referência e status.");
        if (novos.prazo && (!/^\d{4}-\d{2}-\d{2}$/.test(novos.prazo) || Number.isNaN(Date.parse(novos.prazo)) || new Date(novos.prazo).toISOString().slice(0,10) !== novos.prazo)) throw new BackendError(400, "Prazo inválido.");
        if (novos.providenciaId && !(await relacionados("Providencia")).results.some(p => p.objectId === novos.providenciaId)) throw new BackendError(400, "Escolha uma providência deste processo.");
        evento.mudancas = (Object.keys(campos) as Campo[]).filter(c => novos[c] !== valores[c]).map(c => ({ campo: campos[c], anterior: valores[c], novo: novos[c] }));
        if (!evento.mudancas.length) return Response.json({ status: "Nenhuma alteração." });
        const {numero, titulo, descricao, status, ...extras} = novos;
        Object.assign(patch,{ numero,titulo,descricao,status,ficha:extras });
      } else if (input.documento) {
        const dados = input.documento;
        const anterior = documentos.find(d => d.id === dados.id);
        if (dados.id && !anterior) throw new BackendError(404, "Documento não encontrado.");
        const doc: Anexo = { id: anterior?.id ?? crypto.randomUUID(), titulo: texto(dados.titulo), tipo: texto(dados.tipo), descricao: texto(dados.descricao, 1000),
          revisao: texto(dados.revisao), nota: texto(dados.nota, 1000), versoes: [...(anterior?.versoes ?? [])] };
        if (!doc.titulo || !revisoes.some(s => s === doc.revisao)) throw new BackendError(400, "Informe um título e um status de revisão.");
        if (dados.arquivo) {
          doc.versoes.push(versaoPdf(dados.arquivo, evento));
          doc.revisao = "Aguardando revisão";
        }
        if (!doc.versoes.length) throw new BackendError(400, "Selecione o PDF.");
        patch.anexosProcesso = [...documentos.filter(d => d.id !== doc.id), doc];
        if (Buffer.byteLength(JSON.stringify(patch.anexosProcesso)) > 96_000) throw new BackendError(400, "Este processo atingiu o espaço disponível para documentos.");
        evento.titulo = !anterior ? "Documento anexado" : dados.arquivo ? "Nova versão anexada" : "Documento atualizado";
        evento.descricao = doc.titulo;
        evento.documentoId = doc.id;
        evento.mudancas = anterior ? (["titulo","tipo","descricao","revisao","nota"] as const).filter(c => doc[c] !== anterior[c]).map(c => ({
          campo: ({titulo:"Título",tipo:"Tipo",descricao:"Descrição",revisao:"Revisão do documento",nota:"Nota de revisão"})[c], anterior: anterior[c], novo: doc[c]
        })) : [];
        if (anterior && !dados.arquivo && !evento.mudancas.length) return Response.json({ status: "Nenhuma alteração." });
      } else throw new BackendError(400, "Informe o que deseja salvar.");
      patch.historico = JSON.stringify([...eventos, evento]);
      await parse("classes/Processo/" + id, "PUT", patch, token);
      return Response.json({ status: "Alterações salvas." });
    }
    if (kind !== "classes" || !classes.has(name) || parts.length > 3 || id && !/^[a-zA-Z0-9]{10}$/.test(id)) throw new BackendError(404, "Rota não encontrada.");
    const path = `classes/${name}`;
    const own = async (cls: string, oid: string) => {
      if (!/^[a-zA-Z0-9]{10}$/.test(oid)) throw new BackendError(400, "Identificador inválido.");
      const item = await parse<ParseObject>(`classes/${cls}/${oid}`, "GET", undefined, token);
      if (item.dono?.objectId !== user.objectId) throw new BackendError(404, "Registro não encontrado.");
      return item;
    };
    const original = id ? await own(name, id) : undefined;
    if (request.method === "GET") {
      if (id) {
        const item = original!;
        if (name === "Processo") {
          const { anexosProcesso: _anexos, documentos: _documentos, historico: _historico, ...publico } = item;
          return Response.json(publico, { headers: { "Cache-Control": "private, no-store" } });
        }
        return Response.json(item, { headers: { "Cache-Control": "no-store" } });
      }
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
      const selecao = name === "Processo" ? "&keys=numero,titulo,status,descricao,createdAt,updatedAt" : "";
      const query = `?where=${encode(permitted)}&order=-createdAt&limit=200&include=processo,providencia,autor${selecao}`;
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
    const criandoProcesso = name === "Processo" && request.method === "POST";
    const input = await jsonBody(request, criandoProcesso ? 80_000 : undefined);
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
    if (criandoProcesso) {
      const ficha: Record<string,string> = {};
      for (const campo of Object.keys(campos) as Campo[]) {
        if (!["numero","titulo","descricao","status","providenciaId"].includes(campo) && Object.hasOwn(input, campo)) {
          ficha[campo] = texto(input[campo], campo === "notaRevisao" ? 3000 : 160);
        }
      }
      if (ficha.revisao && !revisoes.some(item => item === ficha.revisao)) throw new BackendError(400, "Status da revisão inválido.");
      if (ficha.prazo && (!/^\d{4}-\d{2}-\d{2}$/.test(ficha.prazo) || Number.isNaN(Date.parse(ficha.prazo)) || new Date(ficha.prazo).toISOString().slice(0,10) !== ficha.prazo)) throw new BackendError(400, "Prazo inválido.");
      const evento: Evento = {id:crypto.randomUUID(),titulo:"Processo cadastrado",data:new Date().toISOString(),autor:user.nome || user.username};
      const historico = [evento];
      body.ficha = ficha;
      if (input.documento) {
        const { titulo, tipo, descricao, arquivo } = input.documento;
        const docEvento: Evento = {...evento,id:crypto.randomUUID(),titulo:"Documento anexado",documentoId:crypto.randomUUID(),descricao:texto(titulo)};
        if (!docEvento.descricao || !arquivo) throw new BackendError(400, "Informe o título e o PDF do documento.");
        body.anexosProcesso = [{id:docEvento.documentoId,titulo:docEvento.descricao,tipo:texto(tipo ?? ""),descricao:texto(descricao ?? "",1000),
          nota:"",revisao:revisoes[1],versoes:[versaoPdf(arquivo,docEvento)]}];
        historico.push(docEvento);
      }
      body.historico = JSON.stringify(historico);
    }
    if (name === "Processo" && original) {
      const mudancas = (["numero","titulo","descricao","status"] as const).filter(c => body[c] !== undefined && body[c] !== (original[c] ?? "")).map(c => ({
        campo: campos[c], anterior: String(original[c] ?? ""), novo: String(body[c]),
      }));
      if (!mudancas.length) return Response.json({ status: "Nenhuma alteração." });
      body.historico = JSON.stringify([...lerHistorico(original.historico), {id:crypto.randomUUID(), titulo:"Processo atualizado", data:new Date().toISOString(), autor:user.nome || user.username, mudancas}]);
    }
    return Response.json(await parse(path + (id ? `/${id}` : ""), request.method, body, token), { status: id ? 200 : 201 });
  } catch (error) { return errorResponse(error); }
}
export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const DELETE = handle;
