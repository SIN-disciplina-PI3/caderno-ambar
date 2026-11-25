import Link from "next/link";

export default function Home() {
  return <main id="conteudo" className="home">
    <section className="home-intro">
      <p className="eyebrow">ACOMPANHAMENTO DE CASOS</p>
      <h1>Saiba o que mudou.<br /><i>Organize o que vem depois.</i></h1>
      <p className="lead">Reúna os casos do escritório em uma carteira. Compare movimentações, registre o histórico e consulte relatórios por caso.</p>
      <div className="home-actions"><Link className="primary" href="/escritorio">Acessar meu escritório <span aria-hidden="true">↗</span></Link><Link className="secondary" href="/painel">Explorar o treino</Link></div>
    </section>
    <div className="home-photo" aria-hidden="true" />
    <section className="home-steps" aria-label="Como funciona">
      <article><h2>Acompanhe</h2><p>Reúna os casos do escritório e identifique o que precisa de atenção.</p></article>
      <article><h2>Compare</h2><p>Veja o antes e depois de cada atualização na linha do tempo.</p></article>
      <article><h2>Compartilhe</h2><p>Filtre o histórico e salve o relatório do caso em PDF.</p></article>
    </section>
  </main>;
}
