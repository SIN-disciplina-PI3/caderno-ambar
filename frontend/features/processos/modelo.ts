export const revisoes = ["Não iniciada", "Aguardando revisão", "Ajustes solicitados", "Revisada"] as const;
export const situacoes = ["Em andamento", "Aguardando revisão", "Concluído"] as const;
export const campos = {
  numero: "Número / referência", titulo: "Título", descricao: "Descrição", status: "Status do processo",
  categoria: "Categoria", responsavel: "Responsável", partes: "Cliente ou partes", numeroJudicial: "Número judicial",
  orgao: "Órgão ou tribunal", proximaAcao: "Próxima ação", prazo: "Prazo", providenciaId: "Providência vinculada",
  revisao: "Status da revisão", revisor: "Pessoa revisora", notaRevisao: "Nota de revisão",
};
export type Campo = keyof typeof campos;
export type Alteracao = { campo: string; anterior: string; novo: string };
export type Evento = { id: string; titulo: string; data: string; autor: string; descricao?: string; documentoId?: string; mudancas?: Alteracao[] };
export type Documento = { id: string; titulo: string; tipo: string; descricao: string; revisao: string; nota: string; versoes: Versao[] };
export type Versao = { id: string; nome: string; data: string; autor: string; tamanho: number };
export const limitePdf = 48 * 1024;

export const grupos: {titulo:string; campos:Campo[]}[] = [
  { titulo:"Dados do processo", campos:["numero","titulo","descricao","categoria","partes","numeroJudicial","orgao"] },
  { titulo:"Acompanhamento", campos:["status","responsavel","providenciaId","proximaAcao","prazo"] },
  { titulo:"Revisão interna", campos:["revisao","revisor","notaRevisao"] },
];
