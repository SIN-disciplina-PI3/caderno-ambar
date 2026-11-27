"use client";
import { useState, type FormEvent } from "react";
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
  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!numero.trim() || !titulo.trim()) { setErro("Preencha o número e o título."); return; }
    setErro("");
    criar.mutate({ numero: numero.trim(), titulo: titulo.trim(), status, descricao }, { onSuccess: () => router.push("/processos") });
  }
  return <form className={styles.form} onSubmit={enviar}>
    <label className={styles.campo}>Número<input required maxLength={80} value={numero} onChange={e => setNumero(e.target.value)} placeholder="DEMO-001 ou número do processo" /></label>
    <label className={styles.campo}>Título<input required maxLength={160} value={titulo} onChange={e => setTitulo(e.target.value)} /></label>
    <label className={styles.campo}>Situação<select value={status} onChange={e => setStatus(e.target.value)}><option>Em andamento</option><option>Aguardando revisão</option><option>Concluído</option></select></label>
    <label className={styles.campo}>Descrição<textarea maxLength={3000} value={descricao} onChange={e => setDescricao(e.target.value)} /></label>
    {(erro || criar.error) && <p role="alert" className={styles.erro}>{erro || criar.error?.message}</p>}
    <button className={styles.botao} disabled={criar.isPending}>{criar.isPending ? "Salvando…" : "Salvar processo"}</button>
  </form>;
}

