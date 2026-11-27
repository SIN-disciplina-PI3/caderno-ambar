"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./processos.module.css";
import { useCriarProcesso } from "./hooks";

export default function FormularioProcesso() {
    const router = useRouter();
    const criar = useCriarProcesso();

    const [numero, setNumero] = useState("");
    const [titulo, setTitulo] = useState("");
    const [status, setStatus] = useState("Em andamento");
    const [descricao, setDescricao] = useState("");
    const [erro, setErro] = useState("");

    function enviar(e: React.FormEvent) {
        e.preventDefault();

        if (!numero.trim() || !titulo.trim()) {
            setErro("Preencha o número e o título do processo.");
            return;
        }

        setErro("");
        criar.mutate(
            { numero: numero.trim(), titulo: titulo.trim(), status, descricao },
            { onSuccess: () => router.push("/processos") }
        );
    }

    return (
        <form className={styles.form} onSubmit={enviar}>
            <label className={styles.campo}>
                Número
                <input value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="0003/2026" />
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
            {criar.isError && <span className={styles.erro}>Não foi possível salvar o processo.</span>}

            <button className={styles.botao} type="submit" disabled={criar.isPending}>
                {criar.isPending ? "Salvando..." : "Salvar processo"}
            </button>
        </form>
    );
}
