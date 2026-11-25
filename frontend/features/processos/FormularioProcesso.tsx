"use client";
import type { FormEvent } from "react";

import { useState } from "react";
import { office } from "../../lib/office";
import styles from "./processos.module.css";

export default function FormularioProcesso() {
    const [numero, setNumero] = useState("");
    const [titulo, setTitulo] = useState("");
    const [tribunal, setTribunal] = useState("tjpe");
    const [saving, setSaving] = useState(false);
    const [erro, setErro] = useState("");

    async function enviar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const org = new URLSearchParams(window.location.search).get("org");

        if (!numero.trim() || !titulo.trim()) {
            setErro("Preencha o número e o título do processo");
            return;
        }
        setErro("");
        setSaving(true);
        try {
            await office("casos", { numero, apelido: titulo, tribunal, ...(org && { org: Number(org) }) });
            window.location.assign("/escritorio");
        } catch (error) {
            setErro(error instanceof Error ? error.message : "Não foi possível salvar.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className={styles.form} onSubmit={enviar}>
            <label className={styles.campo}>
                Número
                <input value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="0000000-00.2026.8.17.0000" />
            </label>

            <label className={styles.campo}>
                Título
                <input value={titulo} onChange={(e) => setTitulo(e.target.value)} />
            </label>

            <label className={styles.campo}>
                Tribunal
                <select value={tribunal} onChange={e => setTribunal(e.target.value)}>
                    <option value="tjpe">TJPE</option><option value="trt6">TRT-6</option><option value="trf5">TRF-5</option>
                </select>
            </label>
            {erro && <span className={styles.erro}>{erro}</span>}

            <button className={styles.botao} type="submit" disabled={saving}>Salvar processo</button>
        </form>
    );
}