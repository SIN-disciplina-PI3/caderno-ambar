"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    criarProcesso,
    excluirProcesso,
    listarProcessos,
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

export function useExcluirProcesso() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: excluirProcesso,
        onSuccess: () => qc.invalidateQueries({ queryKey: CHAVE }),
    });
}
