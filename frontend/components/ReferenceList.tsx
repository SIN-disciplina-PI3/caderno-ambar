"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { requisicao } from "../lib/back4app";
type Item={objectId:string;nome?:string;titulo?:string;email?:string;descricao?:string;texto?:string;data?:{iso:string};processo?:{titulo?:string;numero?:string}};
export default function ReferenceList({entity,title,description}:{entity:string;title:string;description:string}) {
  const q=useQuery({queryKey:["referencia",entity],queryFn:async()=>(await requisicao<{results:Item[]}>("/classes/"+entity)).results});
  return <main id="conteudo" className="office-page"><p className="eyebrow">INFORMAÇÕES DA CARTEIRA</p><h1>{title}</h1><p>{description}</p><Link className="secondary" href="/escritorio">Voltar ao escritório</Link>
    {q.isPending && <p role="status">Carregando…</p>}
    {q.error && <p role="alert">{q.error.message} <button onClick={()=>q.refetch()}>Tentar novamente</button></p>}
    {q.data?.length===0 && <p className="notice">Nenhum registro nesta conta.</p>}
    <ul className="reference-grid">{q.data?.map(i=><li key={i.objectId}><h2>{i.nome||i.titulo||i.processo?.titulo||"Movimentação"}</h2><p>{i.descricao||i.texto||i.email}</p>{i.data?.iso && <time dateTime={i.data.iso}>{new Date(i.data.iso).toLocaleDateString("pt-BR")}</time>}<small>Registro {i.objectId}</small></li>)}</ul>
  </main>;
}
