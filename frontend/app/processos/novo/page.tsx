import Link from "next/link";
import FormularioProcesso from "../../../features/processos/FormularioProcesso";
import styles from "../../../features/processos/processos.module.css";

export default function NovoProcessoPage() {
  return <main id="conteudo" className={styles.pagina}>
    <Link className={styles.linkAcao} href="/escritorio">← Voltar ao escritório</Link>
    <p className="eyebrow">CARTEIRA DO ESCRITÓRIO</p>
    <h1>Novo processo</h1>
    <p>Informe o número de referência, o título e a situação. Use dados fictícios para a apresentação.</p>
    <FormularioProcesso />
  </main>;
}
