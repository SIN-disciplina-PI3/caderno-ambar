import Link from "next/link";
import styles from "./entrar.module.css";

export function AccessAside() {
  return <aside className={styles.aside}>
    <div>
      <p className="eyebrow">ESPAÇO DE TRABALHO</p>
      <h2>O caso inteiro,<br /><em>em perspectiva.</em></h2>
      <p>Organize seus processos, acompanhe providências e registre comentários.</p>
      <Link href="/painel">Explorar o painel de treino <span aria-hidden="true">↗</span></Link>
    </div>
  </aside>;
}
