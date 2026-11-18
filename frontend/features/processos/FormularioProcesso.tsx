"use client";

import { useState } from "react";
import styles from "./processos.module.css";

export default function FormularioProcesso() {
    const [numero, setNumero] = useState("");
    const [titulo, setTitulo] = useState("");
    const [status, setStatus] = useState("Em andamento");
    const [descricao, setDescricao] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    function enviar(e: RecordingState.FormEvent) {
        e.preventDefault();
        setSucesso("");

        if (!numero.trim() || !titulo.trim()) {
            setErro("Preencha o número e o título do processo");
            return;
        }
        setErro("");
        console.log({ numero, titulo, status, descricao });
        setSucesso("Processo validado.");
        setNumero("");
        setTitulo("");
        setDescricao("");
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
            {sucesso && <span className={styles.sucesso}>{sucesso}</span>}

            <button className={styles.botao} type="submit">Salvar processo</button>
        </form>
    );
}