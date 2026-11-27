import Link from "next/link";

export default function Home() {
  return <main id="conteudo" className="home">
    <section className="home-intro">
      <p className="eyebrow">ACOMPANHAMENTO DE CASOS</p>
      <h1>Seus processos.<br /><i>O próximo trabalho organizado.</i></h1>
      <p className="lead">Cadastre processos, organize providências e registre comentários sobre o trabalho. Seus registros ficam salvos na sua conta.</p>
      <div className="home-actions"><Link className="primary" href="/escritorio">Acessar meu escritório <span aria-hidden="true">↗</span></Link><Link className="secondary" href="/painel">Explorar o treino</Link></div>
    </section>
    <div className="home-photo" aria-hidden="true" />
    <section className="home-steps" aria-label="Como funciona">
      <article><h2>Processos</h2><p>Cadastre número, título, descrição e situação. Edite ou exclua os registros da sua carteira.</p></article>
      <article><h2>Providências</h2><p>Vincule tarefas aos processos e acompanhe o que está pendente, em andamento ou concluído.</p></article>
      <article><h2>Informações de apoio</h2><p>Consulte categorias, responsáveis, movimentações e comentários. O treino usa exemplos fictícios separados da sua conta.</p></article>
    </section>
  </main>;
}
