"use client";

import Link from "next/link";
import styles from "./processos.module.css";
import { useExcluirProcesso, useProcessos } from "./hooks";

export default function ListaProcessos() {
    const { data, isLoading, isError } = useProcessos();
    const excluir = useExcluirProcesso();

    if (isLoading) return <p>Carregando processos...</p>;
    if (isError) return <p className={styles.erro}>Não foi possível carregar os processos.</p>;
    if (!data || data.length === 0) return <p>Nenhum processo cadastrado.</p>;

    return (
        <ul className={styles.lista}>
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
                            onClick={() => excluir.mutate(p.id)}
                            disabled={excluir.isPending}
                        >
                            Excluir
                        </button>
                    </div>
                </li>
            ))}
        </ul>
    );
}