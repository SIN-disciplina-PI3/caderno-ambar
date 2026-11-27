import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  atualizarProvidencia,
  criarComentario,
  criarProvidencia,
  excluirComentario,
  excluirProvidencia,
  listarComentarios,
  listarProcessosOpcoes,
  listarProvidencias,
} from './api';
import type { ProvidenciaEntrada, StatusProvidencia } from './tipos';

export const chaves = {
  providencias: ['providencias'] as const,
  lista: (status?: StatusProvidencia) => ['providencias', status ?? 'todas'] as const,
  processos: ['processos-opcoes'] as const,
  comentarios: (providenciaId: string) => ['comentarios', providenciaId] as const,
};

export function useProvidencias(status?: StatusProvidencia) {
  return useQuery({ queryKey: chaves.lista(status), queryFn: () => listarProvidencias(status) });
}

export function useProcessosOpcoes() {
  return useQuery({ queryKey: chaves.processos, queryFn: listarProcessosOpcoes });
}

export function useSalvarProvidencia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dados }: { id?: string; dados: ProvidenciaEntrada }) =>
      id ? atualizarProvidencia(id, dados) : criarProvidencia(dados),
    onSuccess: () => qc.invalidateQueries({ queryKey: chaves.providencias }),
  });
}

export function useExcluirProvidencia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => excluirProvidencia(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: chaves.providencias });
      qc.invalidateQueries({ queryKey: ['comentarios'] });
    },
  });
}

export function useComentarios(providenciaId: string) {
  return useQuery({
    queryKey: chaves.comentarios(providenciaId),
    queryFn: () => listarComentarios(providenciaId),
    enabled: Boolean(providenciaId),
  });
}

export function useCriarComentario(providenciaId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (texto: string) => criarComentario(providenciaId, texto),
    onSuccess: () => qc.invalidateQueries({ queryKey: chaves.comentarios(providenciaId) }),
  });
}

export function useExcluirComentario(providenciaId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => excluirComentario(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: chaves.comentarios(providenciaId) }),
  });
}
