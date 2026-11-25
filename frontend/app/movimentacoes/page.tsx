import Link from "next/link";
import styles from "../../features/processos/processos.module.css";

const movimentacoes = [
    {
        id: 1,
        processo: "0001/2026",
        data: "10/11/2026",
        descricao: "Documentos recebidos e anexados ao processo",
    },
    {
        id: 2,
        processo: "0002/2026",
        data: "12/11/2026",
        descricao: "Processo encaminhado ao responsável",
    },
];

export default function MovimentacoesPage() {
    return (
        <main id="conteudo" className={styles.pagina}>
            <p className="eyebrow">HISTÓRICO DE DEMONSTRAÇÃO</p>
            <h1>Movimentações</h1>
            <Link className={styles.linkAcao} href="/processos">
                Voltar para processos
            </Link>
            <ul className={styles.lista}>
                {movimentacoes.map((m) => (
                    <li className={styles.item} key={m.id}>
                        <span className={styles.itemTitulo}>Processo {m.processo}</span>
                        <div className={styles.itemInfo}>
                            {m.data} — {m.descricao}
                        </div>
                    </li>
                ))}
            </ul>
        </main>
    );
}