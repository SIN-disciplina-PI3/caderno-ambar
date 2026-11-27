"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./processos.module.css";
import { useEditarProcesso, useProcessos } from "./hooks";
import type { Processo } from "./api";

function FormularioEdicao({ processo }: { processo: Processo }) {
    const router = useRouter();
    const editar = useEditarProcesso();

    const [numero, setNumero] = useState(processo.numero);
    const [titulo, setTitulo] = useState(processo.titulo);
    const [status, setStatus] = useState(processo.status);
    const [descricao, setDescricao] = useState(processo.descricao);
    const [erro, setErro] = useState("");

    function enviar(e: React.FormEvent) {
        e.preventDefault();

        if (!numero.trim() || !titulo.trim()) {
            setErro("Preencha o número e o título do processo.");
            return;
        }

        setErro("");
        editar.mutate(
            { id: processo.id, dados: { numero: numero.trim(), titulo: titulo.trim(), status, descricao } },
            { onSuccess: () => router.push("/processos") }
        );
    }

    return (
        <form className={styles.form} onSubmit={enviar}>
            <label className={styles.campo}>
                Número
                <input value={numero} onChange={(e) => setNumero(e.target.value)} />
            </label>

            <label className={styles.campo}>
                Título
                <input value={titulo} onChange={(e) => setTitulo(e.target.value)} />
            </label>

            <label className={styles.campo}>
                Status
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option>Em andamento</option>
                    <option>Concluído</option>
                    <option>Arquivado</option>
                </select>
            </label>

            <label className={styles.campo}>
                Descrição
                <textarea rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </label>

            {erro && <span className={styles.erro}>{erro}</span>}
            {editar.isError && <span className={styles.erro}>Não foi possível salvar as alterações.</span>}

            <button className={styles.botao} type="submit" disabled={editar.isPending}>
                {editar.isPending ? "Salvando..." : "Salvar alterações"}
            </button>
        </form>
    );
}

export default function EditarProcesso({ id }: { id: string }) {
    const { data, isLoading } = useProcessos();

    if (isLoading) return <p>Carregando processo...</p>;

    const processo = data?.find((p) => p.id === id);
    if (!processo) {
        return (
            <p>
                Processo não encontrado. <Link href="/processos">Voltar para a lista</Link>
            </p>
        );
    }

    return <FormularioEdicao processo={processo} />;
}
