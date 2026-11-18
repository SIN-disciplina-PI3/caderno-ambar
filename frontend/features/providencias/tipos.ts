export type StatusProvidencia = 'pendente' | 'em_andamento' | 'concluida';

export const STATUS_LABEL: Record<StatusProvidencia, string> = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
};

export interface Pointer {
  __type: 'Pointer';
  className: string;
  objectId: string;
}

export interface DataParse {
  __type: 'Date';
  iso: string;
}

export interface Providencia {
  objectId: string;
  titulo: string;
  descricao?: string;
  prazo?: DataParse | null;
  status: StatusProvidencia;
  processo?: Pointer & { titulo?: string; numero?: string };
  createdAt: string;
  updatedAt: string;
}

/** Dados do formulário (prazo no formato AAAA-MM-DD). */
export interface ProvidenciaEntrada {
  titulo: string;
  descricao: string;
  prazo: string;
  status: StatusProvidencia;
  processoId: string;
}

export interface ProcessoOpcao {
  objectId: string;
  titulo?: string;
  numero?: string;
}

export interface Comentario {
  objectId: string;
  texto: string;
  providencia: Pointer;
  autor?: Pointer & { username?: string };
  createdAt: string;
}
