"use client";

import Link from "next/link";
import styles from "./processos.module.css";
import { useExcluirProcesso, useProcessos } from "./hooks";

export default function ListaProcessos() {
    const { data, isLoading, error } = useProcessos();
    const excluir = useExcluirProcesso();

    if (isLoading) return <p className={styles.aviso}>Carregando processos...</p>;
    if (error) return <p role="alert" className={styles.erro}>{error.message}</p>;
    if (!data || data.length === 0) return <p className={styles.aviso}>Nenhum processo cadastrado.</p>;

    return (
        <>
            {excluir.error && (
                <p role="alert" className={styles.erro}>{excluir.error.message}</p>
            )}
            <ul className={styles.lista}>
                {data.map((p) => (
                    <li className={styles.item} key={p.id}>
                        <div className={styles.cabecalho}>
                            <h3 className={styles.itemTitulo}>
                                {p.numero} — {p.titulo}
                            </h3>
                            <span className={styles.status}>{p.status}</span>
                        </div>
                        <div className={styles.acoes}>
                            <Link className={styles.botaoSecundario} href={`/processos/${p.id}`}>Ver processo</Link>
                            <Link
                                className={styles.botaoSecundario}
                                href={`/processos/${p.id}/editar`}
                            >
                                Editar
                            </Link>
                            <button
                                className={styles.botaoPerigo}
                                type="button"
                                onClick={() => {
                                    if (window.confirm(`Excluir o processo "${p.titulo}"? Esta operação é permanente.`)) {
                                        excluir.mutate(p.id);
                                    }
                                }}
                                disabled={excluir.isPending}
                            >
                                Excluir
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
}
