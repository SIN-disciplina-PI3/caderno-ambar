"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    criarProcesso,
    editarProcesso,
    excluirProcesso,
    listarProcessos,
    type DadosProcesso,
} from "./api";

const CHAVE = ["processos"];

export function useProcessos() {
    return useQuery({ queryKey: CHAVE, queryFn: listarProcessos });
}

export function useCriarProcesso() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: criarProcesso,
        onSuccess: () => qc.invalidateQueries({ queryKey: CHAVE }),
    });
}

export function useEditarProcesso() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, dados }: { id: string; dados: DadosProcesso }) => editarProcesso(id, dados),
        onSuccess: () => qc.invalidateQueries({ queryKey: CHAVE }),
    });
}

export function useExcluirProcesso() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: excluirProcesso,
        onSuccess: () => qc.invalidateQueries({ queryKey: CHAVE }),
    });
}