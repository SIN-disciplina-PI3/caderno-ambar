import Link from "next/link";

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
        <main>
            <h1>Movimentações</h1>
            <p>
                <Link href="/processos">Voltar para processos</Link>
            </p>
            <ul>
                {movimentacoes.map((m) => (
                    <li key={m.id}>
                        {m.data} — Processo {m.processo}: {m.descricao}
                    </li>
                ))}
            </ul>
        </main>
    );
}