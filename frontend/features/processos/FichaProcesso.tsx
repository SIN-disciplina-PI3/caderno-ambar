"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requisicao } from "../../lib/back4app";
import { campos, revisoes, situacoes, limitePdf, type Campo, type Documento, type Evento } from "./modelo";
import s from "./processos.module.css";

type Valores = Record<Campo, string>;
type Ficha = { valores: Valores; atualizado: string; historico: Evento[]; documentos: Documento[];
  providencias: {id:string; titulo:string; prazo?:string; status:string}[] };
const data = (value?: string) => value ? new Date(value.length === 10 ? value + "T12:00:00" : value).toLocaleString("pt-BR", value.length === 10 ? {dateStyle:"short"} : {dateStyle:"short",timeStyle:"short"}) : "Sem prazo";
const grupos: {titulo:string; campos:Campo[]}[] = [
  { titulo:"Dados do processo", campos:["numero","titulo","descricao","categoria","partes","numeroJudicial","orgao"] },
  { titulo:"Acompanhamento", campos:["status","responsavel","providenciaId","proximaAcao","prazo"] },
  { titulo:"Revisão interna", campos:["revisao","revisor","notaRevisao"] },
];
function Timeline({eventos}: {eventos: Evento[]}) {
  return <ol className={s.timeline}>{eventos.map(e => <li key={e.id}>
    <small>{data(e.data)}{e.autor && " · " + e.autor}</small>
    <strong>{e.titulo}</strong>{e.descricao && <p>{e.descricao}</p>}
    {e.mudancas?.length ? <ul>{e.mudancas.map(m => <li key={m.campo}>{m.campo}: {m.anterior || "Em branco"} → {m.novo || "Em branco"}</li>)}</ul> : null}
  </li>)}</ol>;
}

export default function FichaProcesso({id, editar = false}: {id:string; editar?:boolean}) {
  const path = "/classes/Processo/" + id + "/ficha";
  const query = useQuery({queryKey:["processos",id],queryFn:()=>requisicao<Ficha>(path),retry:false});
  if (query.isPending) return <p role="status">Carregando processo…</p>;
  if (query.error) return <p role="alert">{query.error.message}</p>;
  return <Conteudo ficha={query.data} id={id} path={path} editar={editar} />;
}

function Conteudo({ficha,id,path,editar}: {ficha:Ficha;id:string;path:string;editar:boolean}) {
  const [rascunho,setRascunho] = useState<Partial<Valores>>({});
  const [base,setBase] = useState(ficha.atualizado);
  const [mensagem,setMensagem] = useState("");
  const [documentoAberto,setDocumentoAberto] = useState<string | null>(null);
  const qc = useQueryClient();
  const valores = {...ficha.valores,...rascunho};
  const mudancas = (Object.keys(campos) as Campo[]).filter(c=>valores[c] !== ficha.valores[c]);
  const pendente = Object.keys(rascunho).length > 0;
  const salvar = useMutation({
    mutationFn:(payload:object)=>requisicao<{status:string}>(path,"PUT",payload),
    onSuccess:async ({status}, payload)=>{
      if ("valores" in payload) setRascunho({});
      await qc.invalidateQueries({queryKey:["processos"]});
      setMensagem(status);
    },
  });
  useEffect(()=>{
    if (!pendente) return;
    function sair(e:BeforeUnloadEvent){e.preventDefault();e.returnValue="";}
    window.addEventListener("beforeunload",sair);
    return ()=>window.removeEventListener("beforeunload",sair);
  },[pendente]);
  const confirmar = (e:React.MouseEvent) => {
    if (pendente && !window.confirm("Sair sem salvar as alterações?")) e.preventDefault();
  };
  const alterar = (campo:Campo,valor:string)=>{
    if (!pendente) setBase(ficha.atualizado);
    setRascunho(anterior=>{
      const proximo = {...anterior};
      if (valor === ficha.valores[campo]) delete proximo[campo];
      else proximo[campo]=valor;
      return proximo;
    });
  };
  const vinculada = ficha.providencias.find(p=>p.id===valores.providenciaId);
  const detalhe = "/processos/" + id;
  const ultimo = ficha.historico[0];
  return <>
    <nav className={s.trilha} aria-label="Localização"><Link onClick={confirmar} href="/processos">Processos</Link><span aria-hidden="true">/</span><span>{ficha.valores.numero}</span></nav>
    <section className={s.masthead}>
      <p className="eyebrow">{editar ? "Edição do processo" : "Ficha do processo"}</p>
      <h1>{ficha.valores.titulo}</h1>
      <div className={s.resumo}>
        <div><small>Status do processo</small><strong>{ficha.valores.status}</strong></div>
        <div><small>Revisão interna</small><strong>{ficha.valores.revisao}</strong></div>
        <div><small>Responsável</small><strong>{ficha.valores.responsavel || "A definir"}</strong></div>
        <div><small>Próximo prazo</small><strong>{data(ficha.providencias.find(p=>p.id===ficha.valores.providenciaId)?.prazo ?? ficha.valores.prazo)}</strong></div>
      </div>
    </section>
    <div className={s.acoesFicha}>
      <small>Atualizado em {data(ficha.atualizado)}</small>
      <Link className={s.botaoSecundario} onClick={confirmar} href={editar ? detalhe : detalhe+"/editar"}>{editar ? "Ver processo" : "Editar processo"}</Link>
    </div>
    {mensagem && <p role="status" className={s.sucesso}>{mensagem}</p>}
    {salvar.error && <p role="alert" className={s.erro}>{salvar.error.message}</p>}
    {editar ? <div className={s.workspace}>
      <form onSubmit={e=>{e.preventDefault();setMensagem("");salvar.mutate({valores:rascunho,atualizado:base});}}>
        {grupos.map(g=><fieldset className={s.bloco} key={g.titulo}><legend>{g.titulo}</legend><div className={s.campos}>
          {g.campos.map(c=>{
            const options = c==="status" ? situacoes : c==="revisao" ? revisoes : null;
            const multi = c==="descricao" || c==="notaRevisao";
            return <label key={c} className={s.campo} data-modificado={mudancas.includes(c)} data-largo={multi}>
              {campos[c]}{mudancas.includes(c) && <small>Alterado</small>}
              {options ? <select value={valores[c]} onChange={e=>alterar(c,e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select>
                : c==="providenciaId" ? <select value={valores[c]} onChange={e=>alterar(c,e.target.value)}><option value="">Sem vínculo</option>{ficha.providencias.map(p=><option key={p.id} value={p.id}>{p.titulo}</option>)}</select>
                : vinculada && (c==="proximaAcao" || c==="prazo") ? <output>{c==="proximaAcao" ? vinculada.titulo : data(vinculada.prazo)}</output>
                : multi ? <textarea rows={3} maxLength={3000} value={valores[c]} onChange={e=>alterar(c,e.target.value)} />
                : <input type={c==="prazo"?"date":"text"} required={c==="numero" || c==="titulo"} maxLength={160} value={valores[c]} onChange={e=>alterar(c,e.target.value)} />}
            </label>;
          })}
        </div></fieldset>)}
        <div className={s.acoes}><button className={s.botao} disabled={!mudancas.length || salvar.isPending}>{salvar.isPending ? "Salvando…" : "Salvar alterações"}</button><Link className={s.botaoSecundario} href={detalhe} onClick={confirmar}>Cancelar</Link></div>
      </form>
      <aside className={s.lateral}>
        <section><h2>Alterações pendentes</h2>{mudancas.length ? <ul>{mudancas.map(c=><li key={c}><strong>{campos[c]}</strong><div>{c==="providenciaId" ? ficha.providencias.find(p=>p.id===ficha.valores[c])?.titulo || "Sem vínculo" : ficha.valores[c] || "Em branco"} → {c==="providenciaId" ? vinculada?.titulo || "Sem vínculo" : valores[c] || "Em branco"}</div></li>)}</ul> : <p>Nenhuma alteração no formulário.</p>}</section>
        <section><h2>Atividade recente</h2><Timeline eventos={ficha.historico.slice(0,3)} /><Link className={s.linkAcao} onClick={confirmar} href={detalhe+"#historico"}>Ver histórico completo</Link></section>
      </aside>
    </div> : <>
      <nav className={s.guias} aria-label="Seções do processo"><a href="#visao">Visão geral</a><a href="#documentos">Documentos ({ficha.documentos.length})</a><a href="#historico">Histórico</a></nav>
      <section id="visao" className={s.painelFicha}>
        <h2>Visão geral</h2><p>{ficha.valores.descricao || "Sem descrição."}</p>
        <dl className={s.fatos}>{(["categoria","partes","numeroJudicial","orgao","proximaAcao","revisor","notaRevisao"] as Campo[]).map(c=> {
          const valor = c==="proximaAcao" && vinculada ? vinculada.titulo : ficha.valores[c];
          return valor && <div key={c}><dt>{campos[c]}</dt><dd>{valor}</dd></div>;
        })}</dl>
        <h3>Providências vinculadas</h3>
        {ficha.providencias.length ? <ul>{ficha.providencias.map(p=><li key={p.id}>{p.titulo} · {p.status.replaceAll("_"," ")} · {data(p.prazo)}</li>)}</ul> : <p>Nenhuma providência vinculada.</p>}
      </section>
    </>}
    <section id="documentos" className={s.painelFicha}>
      <h2>Documentos</h2>
      {!ficha.documentos.length && <p>Nenhum documento anexado.</p>}
      {ficha.documentos.map(doc=><details key={doc.id} className={s.documento}>
        <summary><strong>{doc.titulo}</strong><span>{doc.tipo || "PDF"} · v{doc.versoes.length} · {doc.revisao}</span></summary>
        <div className={s.documentoCorpo}>
          {doc.descricao && <p>{doc.descricao}</p>}{doc.nota && <p><strong>Nota de revisão:</strong> {doc.nota}</p>}
          <ol>{doc.versoes.map((v,i)=><li key={v.id}><strong>Versão {i+1} · {v.nome}</strong><small>{data(v.data)} · {v.autor} · {(v.tamanho/1024).toFixed(1)} KB</small><div className={s.acoes}>
            <a className={s.linkAcao} href={"/api/back4app"+path+"/"+doc.id+"/"+v.id} target="_blank" rel="noreferrer">Visualizar</a>
            <a className={s.linkAcao} href={"/api/back4app"+path+"/"+doc.id+"/"+v.id+"?baixar"}>Baixar</a>
          </div></li>)}</ol>
          <h3>Histórico do documento</h3><Timeline eventos={ficha.historico.filter(e=>e.documentoId===doc.id)} />
          {editar && <button className={s.botaoSecundario} onClick={()=>setDocumentoAberto(doc.id)}>Editar documento ou enviar versão</button>}
        </div>
      </details>)}
      {editar && <button className={s.botaoSecundario} onClick={()=>setDocumentoAberto("novo")}>Anexar documento</button>}
      {documentoAberto && <EditorDocumento key={documentoAberto} doc={ficha.documentos.find(d=>d.id===documentoAberto)}
        ocupado={salvar.isPending} cancelar={()=>setDocumentoAberto(null)} enviar={async doc=>{
          setMensagem("");
          await salvar.mutateAsync({documento:doc,atualizado:ficha.atualizado});
          setDocumentoAberto(null);
        }}/>}
    </section>
    {!editar && <section id="historico" className={s.painelFicha}><h2>Histórico</h2>{ultimo && <Timeline eventos={ficha.historico} />}</section>}
  </>;
}

function EditorDocumento({doc,ocupado,cancelar,enviar}: {
  doc?:Documento;ocupado:boolean;cancelar:()=>void;enviar:(doc:object)=>Promise<void>;
}) {
  const [arquivo,setArquivo] = useState<File>();
  const [erro,setErro] = useState("");
  const [enviando,setEnviando] = useState(false);
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(e.currentTarget));
    if (arquivo && (arquivo.size > limitePdf || !arquivo.name.toLowerCase().endsWith(".pdf"))) {
      setErro("Selecione um PDF de até 48 KB.");
      return;
    }
    setErro("");
    setEnviando(true);
    try {
      const anexo = arquivo ? {nome:arquivo.name,base64:btoa(String.fromCharCode(...new Uint8Array(await arquivo.arrayBuffer())))} : undefined;
      await enviar({...dados,id:doc?.id,arquivo:anexo});
    } catch (error) { setErro(error instanceof Error ? error.message : "Falha ao enviar. Tente novamente."); }
    finally { setEnviando(false); }
  }
  return <form className={s.bloco+" "+s.editorDocumento} onSubmit={submit}>
    <h3>{doc ? "Editar documento" : "Anexar documento"}</h3>
    <div className={s.campos}>
      <label className={s.campo}>Título do documento<input name="titulo" required maxLength={160} defaultValue={doc?.titulo} /></label>
      <label className={s.campo}>Tipo<input name="tipo" maxLength={160} placeholder="Ex.: contrato" defaultValue={doc?.tipo} /></label>
      <label className={s.campo}>Status da revisão<select name="revisao" defaultValue={doc?.revisao ?? revisoes[1]}>{revisoes.map(x=><option key={x}>{x}</option>)}</select></label>
      <label className={s.campo}>{doc ? "PDF da nova versão (opcional)" : "Arquivo PDF"}<input type="file" accept=".pdf,application/pdf" required={!doc} onChange={e=>setArquivo(e.target.files?.[0])} /><small>Até 48 KB por versão. Um novo PDF entra na fila de revisão.</small></label>
      <label className={s.campo}>Descrição<textarea name="descricao" maxLength={1000} defaultValue={doc?.descricao} /></label>
      <label className={s.campo}>Nota de revisão<textarea name="nota" maxLength={1000} defaultValue={doc?.nota} /></label>
    </div>
    {arquivo && <p role="status">Pendente de envio · {arquivo.name}</p>}
    {erro && <p role="alert" className={s.erro}>{erro}</p>}
    <div className={s.acoes}><button className={s.botao} disabled={ocupado || enviando}>{enviando ? "Salvando documento…" : "Salvar documento"}</button><button type="button" className={s.botaoSecundario} disabled={enviando} onClick={cancelar}>Cancelar</button></div>
  </form>;
}

