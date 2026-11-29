import Link from "next/link";
import FormularioProcesso from "../../../features/processos/FormularioProcesso";
import styles from "../../../features/processos/processos.module.css";

export default function NovoProcessoPage() {
  return <main id="conteudo" className={styles.ficha}>
    <nav className={styles.trilha} aria-label="Localização"><Link href="/processos">Processos</Link><span aria-hidden="true">/</span><span>Novo processo</span></nav>
    <section className={styles.masthead}>
      <p className="eyebrow">Carteira do escritório</p>
      <h1>Novo processo</h1>
    </section>
    <div className={styles.acoesFicha}><small>Cadastre o caso, defina a revisão inicial e anexe um PDF, se necessário.</small></div>
    <FormularioProcesso />
  </main>;
}
