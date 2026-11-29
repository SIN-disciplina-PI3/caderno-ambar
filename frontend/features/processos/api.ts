import { requisicao } from "../../lib/back4app";
export type Processo = { id: string; numero: string; titulo: string; status: string; descricao: string };
export type DadosProcesso = Omit<Processo, "id"> & { documento?: { titulo: string; tipo: string; descricao: string; arquivo: { nome: string; base64: string } } };
type Stored = DadosProcesso & { objectId: string };
const adapt = (p: Stored): Processo => ({ id:p.objectId, numero:p.numero, titulo:p.titulo, status:p.status, descricao:p.descricao || "" });
export async function listarProcessos() {
  const r = await requisicao<{results:Stored[]}>("/classes/Processo");
  return r.results.map(adapt);
}
export async function criarProcesso(dados: DadosProcesso): Promise<{id:string}> {
  const r = await requisicao<{objectId:string}>("/classes/Processo","POST",dados);
  return { id:r.objectId };
}
export async function excluirProcesso(id:string) { await requisicao("/classes/Processo/"+id,"DELETE"); }
