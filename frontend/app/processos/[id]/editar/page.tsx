import Link from "next/link";
import styles from "../../../../features/processos/processos.module.css";
import EditarProcesso from "../../../../features/processos/EditarProcesso";

export default function EditarProcessoPage({ params }: { params: { id: string } }) {
    return (
        <main className={styles.pagina}>
            <h1>Editar processo</h1>
            <Link className={styles.linkAcao} href="/processos">
                Voltar para a lista
            </Link>
            <EditarProcesso id={params.id} />
        </main>
    );
}