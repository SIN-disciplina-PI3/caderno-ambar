import Link from "next/link";
import Styles from "../../features/processos;processo.module.css";

const processos = [
    { numero: "0001/2026", titulo: "Processo de exemplo 1", status: "Em andamento" },
    { numero: "0002/2026", titulo: "Processo de exemplo 2", status: "Concluído" },
];

export default function ProcessosPage() {
    return (
        <main>
            <h1>Processos</h1>
            <p>
                <Link href="/processos/novo">+ Novo processo</Link>
            </p>
            <ul>
                {processos.map((p) => (
                    <li key={p.numero}>
                        {p.numero} — {p.titulo} ({p.status})
                    </li>
                ))}
            </ul>
        </main>
    );
}