import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import Providers from './providers';
import PerfilConta from './PerfilConta';
import { contaAtiva } from '../lib/conta-ativa';
export const metadata: Metadata = { title: 'Caderno Âmbar | Equipe', description: 'Acompanhamento de casos e organização de providências.' };
export default async function RootLayout({children}:{children:React.ReactNode}) { const conta = await contaAtiva(); return <html lang="pt-BR"><body><a className="skip" href="#conteudo">Pular para conteúdo</a><header><Link className="brand" href="/"><span>Caderno <i>Âmbar</i><small>ACOMPANHAMENTO EM EQUIPE</small></span></Link><nav aria-label="Navegação principal"><Link href="/">O projeto</Link><Link href="/escritorio">Escritório</Link><Link href="/processos">Processos</Link><Link href="/providencias">Providências</Link>{conta ? <PerfilConta {...conta} /> : <Link href="/entrar">Entrar</Link>}</nav></header><Providers>{children}</Providers><footer>Luiz · Suellen · Victor · Ester <span>Projeto acadêmico · Dados fictícios para estudo</span></footer></body></html> }
