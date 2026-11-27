"use client";
import Link from "next/link";
import { useMutation,useQuery,useQueryClient } from "@tanstack/react-query";
import { office } from "../../lib/office";
import { useProcessos } from "../../features/processos/hooks";
import { useProvidencias } from "../../features/providencias/hooks";
import { usePanelStore } from "../providers";
export default function Escritorio() {
  const qc=useQueryClient();
  const user=useQuery({queryKey:["session"],queryFn:()=>office<{nome:string;empresa:string}>("conta"),retry:false});
  const processos=useProcessos();
  const providencias=useProvidencias();
  const search=usePanelStore(s=>s.search), setSearch=usePanelStore(s=>s.setSearch);
  const sair=useMutation({mutationFn:()=>office("conta/sair",{}),onSuccess:()=>{qc.clear();window.location.assign("/entrar");}});
  const list=processos.data?.filter(p=>(p.titulo+" "+p.numero).toLowerCase().includes(search.toLowerCase()));
  return <main id="conteudo" className="office-page">
    <div className="office-controls office-masthead"><div><p className="eyebrow">SEU ESPAÇO DE TRABALHO</p><h1>{user.data?.empresa || "Meu escritório"}</h1><p>{user.data?.nome || "Sua carteira de processos e providências."}</p></div><button className="secondary" disabled={sair.isPending} onClick={()=>sair.mutate()}>Sair</button></div>
    <section className="stats" aria-label="Resumo da carteira"><article><span>Processos registrados</span><strong>{processos.data?.length ?? "—"}</strong><Link href="/processos">Abrir processos →</Link></article><article><span>Providências pendentes</span><strong>{providencias.data?.filter(p=>p.status!=="concluida").length ?? "—"}</strong><Link href="/providencias">Organizar providências →</Link></article><article><span>Informações de apoio</span><strong className="word">Referências</strong><Link href="/categorias">Categorias</Link> · <Link href="/responsaveis">Responsáveis</Link></article></section>
    <div className="office-controls office-actions"><Link className="primary" href="/processos/novo">Novo processo</Link><Link className="secondary" href="/providencias">Providências</Link><Link className="secondary" href="/movimentacoes">Movimentações</Link><Link className="secondary" href="/comentarios">Comentários</Link></div>
    <section className="list"><div className="list-head"><div><p className="eyebrow">CARTEIRA</p><h2>Seus processos</h2></div><label>Buscar<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Título ou número" /></label></div>
    {(processos.error || sair.error) && <p role="alert" className="notice">{processos.error?.message || sair.error?.message}</p>}
    {processos.isPending && <p className="notice">Carregando processos…</p>}
    {!processos.isPending && list?.length===0 && <p className="notice">Nenhum processo encontrado. Cadastre um processo para começar.</p>}
    <div className="table-wrap"><table><thead><tr><th>Número</th><th>Título</th><th>Situação</th><th>Ação</th></tr></thead><tbody>{list?.map(p=><tr key={p.id}><td>{p.numero}</td><td>{p.titulo}</td><td>{p.status}</td><td><Link href={"/processos/"+p.id+"/editar"}>Abrir e editar →</Link></td></tr>)}</tbody></table></div></section>
    <p className="note">Dados acadêmicos fictícios persistidos no Back4App. A versão desta entrega organiza registros; não consulta tribunais nem calcula prazos legais.</p>
  </main>;
}
