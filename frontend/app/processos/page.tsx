import Link from "next/link";
import styles from "../../features/processos/processos.module.css";

const processos = [
    { numero: "0001/2026", titulo: "Processo de exemplo 1", status: "Em andamento" },
    { numero: "0002/2026", titulo: "Processo de exemplo 2", status: "Concluído" },
];

export default function ProcessosPage() {
    return (
        <main id="conteudo" className={styles.pagina}>
            <p className="eyebrow">CARTEIRA DE DEMONSTRAÇÃO</p>
            <h1>Processos</h1>
            <Link className={styles.linkAcao} href="/processos/novo">
                + Novo processo
            </Link>
            <ul className={styles.lista}>
                {processos.map((p) => (
                    <li className={styles.item} key={p.numero}>
                        <span className={styles.itemTitulo}>
                            {p.numero} — {p.titulo}
                        </span>
                        <span className={styles.status}>{p.status}</span>
                    </li>
                ))}
            </ul>
        </main>
    );
}