import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import Providers from './providers';
export const metadata: Metadata = { title: 'Caderno Âmbar | Equipe', description: 'Acompanhamento de casos e organização de providências.' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="pt-BR"><body><a className="skip" href="#conteudo">Pular para conteúdo</a><header><Link className="brand" href="/">▤ <span>Caderno <i>Âmbar</i><small>ACOMPANHAMENTO EM EQUIPE</small></span></Link><nav aria-label="Navegação principal"><Link href="/">O projeto</Link><Link href="/painel">Painel de treino</Link><Link href="/escritorio">Meu escritório ↗</Link></nav></header><Providers>{children}</Providers><footer>Luiz · Suellen · Victor · Esther <span>Projeto acadêmico · Dados de demonstração</span></footer></body></html> }
