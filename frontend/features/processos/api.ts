import { requisicao } from "../../lib/back4app";
export type Processo = { id: string; numero: string; titulo: string; status: string; descricao: string };
export type DadosProcesso = Omit<Processo, "id">;
type Stored = DadosProcesso & { objectId: string };
const adapt = (p: Stored): Processo => ({ id:p.objectId, numero:p.numero, titulo:p.titulo, status:p.status, descricao:p.descricao || "" });
export async function listarProcessos() {
  const r = await requisicao<{results:Stored[]}>("/classes/Processo");
  return r.results.map(adapt);
}
export async function criarProcesso(dados: DadosProcesso): Promise<Processo> {
  const r = await requisicao<{objectId:string}>("/classes/Processo","POST",dados);
  return {...dados,id:r.objectId};
}
export async function editarProcesso(id:string,dados:DadosProcesso):Promise<Processo> {
  await requisicao("/classes/Processo/"+id,"PUT",dados); return {...dados,id};
}
export async function excluirProcesso(id:string) { await requisicao("/classes/Processo/"+id,"DELETE"); }
