import Link from "next/link";
import styles from "../../features/processos/processos.module.css";
import ListaProcessos from "../../features/processos/ListaProcessos";

export default function ProcessosPage() {
    return (
        <main className={styles.pagina}>
            <h1>Processos</h1>
            <Link className={styles.linkAcao} href="/processos/novo">
                + Novo processo
            </Link>
            <ListaProcessos />
        </main>
    );
}