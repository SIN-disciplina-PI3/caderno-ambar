import Link from 'next/link';
import Panel from './panel';
export default function Page(){return <main id="conteudo" className="dashboard"><p className="eyebrow">MEU CADERNO / VISÃO GERAL</p><div className="heading"><div><h1>O trabalho, <i>em perspectiva.</i></h1><p>Acompanhe a rotina e encontre o próximo passo.</p></div><Link href="/" className="back">← Sobre o projeto</Link></div><div className="notice"><strong>Demonstração de interface</strong><span>Os exemplos abaixo são fictícios. Nada é enviado a tribunais ou salvo no banco nesta etapa.</span></div><Panel/></main>}
