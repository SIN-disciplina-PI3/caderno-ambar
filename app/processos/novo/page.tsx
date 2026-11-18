import Link from "next/link";
import FormularioProcesso from "../../../features/processos/FormularioProcesso";

export default function NovaprocessoPage() {
    return (
        <main>
            <h1>Novo processo</h1>
            <FormularioProcesso />
            <p>
                <Link href="/processos">Voltar para a lista</Link>
            </p>
        </main>
    );
}