"use client";

import Link from "next/link";
import styles from "./processos.module.css";
import { useExcluirProcesso, useProcessos } from "./hooks";

export default function ListaProcessos() {
    const { data, isLoading, error } = useProcessos();
    const excluir = useExcluirProcesso();

    if (isLoading) return <p>Carregando processos...</p>;
    if (error) return <p role="alert" className={styles.erro}>{error.message}</p>;
    if (!data || data.length === 0) return <p>Nenhum processo cadastrado.</p>;

    return (
        <><p role="status" className={styles.erro}>{excluir.error?.message}</p><ul className={styles.lista}>
            {data.map((p) => (
                <li className={styles.item} key={p.id}>
                    <span className={styles.itemTitulo}>
                        {p.numero} — {p.titulo}
                    </span>
                    <span className={styles.status}>{p.status}</span>
                    <div>
                        <Link className={styles.linkAcao} href={`/processos/${p.id}/editar`}>
                            Editar
                        </Link>{" "}
                        <button
                            className={styles.botao}
                            type="button"
                            onClick={() => { if (window.confirm(`Excluir o processo "${p.titulo}"? Esta operação é permanente.`)) excluir.mutate(p.id); }}
                            disabled={excluir.isPending}
                        >
                            Excluir
                        </button>
                    </div>
                </li>
            ))}
        </ul></>
    );
}
