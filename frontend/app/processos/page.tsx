import Link from "next/link";
import styles from "../../features/processos/processos.module.css";
import ListaProcessos from "../../features/processos/ListaProcessos";

export default function ProcessosPage() {
    return (
        <main id="conteudo" className={styles.pagina}>
            <p className="eyebrow">CARTEIRA DE PROCESSOS</p>
            <div className={styles.topo}>
                <h1>Processos</h1>
                <Link className={styles.botao} href="/processos/novo">
                    Novo processo
                </Link>
            </div>
            <ListaProcessos />
        </main>
    );
}