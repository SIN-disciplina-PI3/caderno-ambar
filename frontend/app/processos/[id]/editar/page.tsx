import Link from "next/link";
import styles from "../../../../features/processos/processos.module.css";
import EditarProcesso from "../../../../features/processos/EditarProcesso";

export default async function EditarProcessoPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return (
        <main className={styles.pagina}>
            <h1>Editar processo</h1>
            <Link className={styles.linkAcao} href="/processos">
                Voltar para a lista
            </Link>
            <EditarProcesso id={id} />
        </main>
    );
}
