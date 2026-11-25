"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { office, OfficeError } from "../../lib/office";

type Workspace = { id: number; nome: string };
type Case = { id: number; numero: string; apelido: string; tribunal: string; responsavel_email: string; ultima_ok: number | null; conferido: number; fonte: string; erro: string | null };
type Event = { id: number; instante: number; estado: string; anterior: string | null; atual: string | null; erro: string | null };
type Audit = { id: number; instante: number; email: string | null; acao: string };
type Review = { id: number; instante: number; email: string; observacao: string };
const date = (value: number) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Fortaleza" }).format(new Date(value * 1000));

function changes(before: string | null, after: string | null) {
  if (!after || before === after) return [];
  const left = before ? JSON.parse(before) as Record<string, unknown> : {};
  const right = JSON.parse(after) as Record<string, unknown>;
  const display = (value: unknown): string => value == null ? "—" : typeof value === "string" ? value : Array.isArray(value) ? value.map(display).join("; ") : typeof value === "object" ? Object.values(value).map(display).join(" · ") : String(value);
  return [...new Set([...Object.keys(left), ...Object.keys(right)])]
    .filter(key => JSON.stringify(left[key]) !== JSON.stringify(right[key]))
    .map(key => ({ key, before: display(left[key]), after: display(right[key]) }));
}

export default function OfficePage() {
  const client = useQueryClient();
  const [selectedOrg, setOrg] = useState<number>();
  const [selectedCase, setCase] = useState<number>();
  const [since, setSince] = useState("");
  const context = useQuery({ queryKey: ["office", "context"], queryFn: () => office<Workspace[]>("contexto"), retry: false });
  const org = context.data?.find(entry => entry.id === selectedOrg) ?? context.data?.[0];
  const cases = useQuery({ queryKey: ["office", "cases", org?.id], queryFn: () => office<Case[]>("casos?org=" + org!.id), enabled: !!org });
  const current = cases.data?.find(entry => entry.id === selectedCase) ?? cases.data?.[0];
  const history = useQuery({
    queryKey: ["office", "history", current?.id],
    queryFn: async () => {
      const [events, details] = await Promise.all([office<Event[]>("casos/" + current!.id + "/historico"), office<{ conferencias: Review[]; acoes?: Audit[] }>("casos/" + current!.id + "/detalhe")]);
      const audits = details.acoes ?? [];
      return [...events.map(item => ({ ...item, key: "consulta-" + item.id, author: audits.find(event => event.acao === "consulta: " + item.estado && Math.abs(event.instante - item.instante) < 5)?.email ?? null })),
        ...audits.filter(item => !item.acao.startsWith("consulta:") && !item.acao.includes("conferência")).map(item => ({ key: "acao-" + item.id, instante: item.instante, estado: item.acao, anterior: null, atual: null, erro: null, author: item.email })),
        ...details.conferencias.map(item => ({ key: "revisao-" + item.id, instante: item.instante, estado: "Conferência", anterior: null, atual: null, erro: item.observacao, author: item.email }))].sort((a, b) => b.instante - a.instante);
    },
    enabled: !!current,
  });
  const action = useMutation({
    mutationFn: async (operation: "demo" | "consultar" | "simular" | "sair") => {
      if (operation === "sair") { await office("conta/sair", {}); client.clear(); window.location.assign("/entrar"); return; }
      if (operation === "demo") {
        const result = await office<{ id: number }>("demonstracao", { org: org!.id });
        setCase(result.id);
      } else {
        const base = "casos/" + current!.id + "/";
        if (operation === "simular") await office(base + "avancar-demo", {});
        await office(base + "consultar", {});
      }
    },
    onSettled: () => client.invalidateQueries({ queryKey: ["office"] }),
  });
  if (context.isPending) return <main id="conteudo" className="office-page"><p role="status">Carregando escritório…</p></main>;
  if (context.error instanceof OfficeError && context.error.status === 401) return <main id="conteudo" className="office-page">
    <h1>Meu escritório</h1><p>Entre para acompanhar a carteira e as atualizações dos casos da sua equipe.</p>
    <Link className="primary" href="/entrar">Entrar</Link> <Link className="secondary" href="/cadastrar">Criar conta</Link>
  </main>;
  if (context.error || !org) return <main id="conteudo" className="office-page"><p role="alert">{context.error?.message ?? "Nenhum escritório disponível."}</p><button onClick={() => void context.refetch()}>Tentar novamente</button></main>;

  const events = history.data?.filter(item => !since || item.instante * 1000 >= Date.parse(since + "T00:00:00-03:00"));
  return <main id="conteudo" className="office-page">
    <div className="office-controls office-masthead"><div><p className="eyebrow">CARTEIRA DO ESCRITÓRIO</p><h1>{org.nome}</h1></div>
      <button className="secondary" disabled={action.isPending} onClick={() => action.mutate("sair")}>Sair</button></div>
    {context.data && context.data.length > 1 && <label>Escritório <select value={org.id} onChange={e => { setOrg(Number(e.target.value)); setCase(undefined); setSince(""); action.reset(); }}>{context.data.map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></label>}
    {action.error && <p role="alert">{action.error.message}</p>}
    {cases.isPending && <p role="status">Carregando casos…</p>}
    {cases.error && <p role="alert">{cases.error.message}</p>}
    {cases.data?.length === 0 && <p>A carteira está vazia. Cadastre um processo ou experimente com um caso fictício.</p>}
    <div className="office-controls office-actions">
      <Link className="secondary" href={"/processos/novo?org=" + org.id}>Novo processo</Link>
      {process.env.NEXT_PUBLIC_AMBAR_DEMO === "1" && <button className="secondary" disabled={action.isPending} onClick={() => action.mutate("demo")}>Criar caso fictício</button>}
    </div>
    {current && <div className="office-workspace">
    <aside className="office-casebook">
      <h2>Casos <span>{cases.data?.length}</span></h2>
      <ul>{cases.data?.map(item => <li key={item.id}>
        <button type="button" aria-current={item.id === current.id ? "true" : undefined} onClick={() => { setCase(item.id); setSince(""); action.reset(); }}>
          <small>{item.tribunal} · {item.numero}</small>
          <strong>{item.apelido || item.numero}</strong>
        </button>
      </li>)}</ul>
    </aside>
    <section className="office-report" aria-label="Relatório do caso">
      <p className="eyebrow">{org.nome} · RELATÓRIO DO CASO</p>
      <h2>{current.apelido || current.numero}</h2>
      <p>{current.numero} · {current.tribunal}</p>
      <dl className="office-summary">
        <div><dt>Situação de acompanhamento</dt><dd>{current.erro ? "Falha na última consulta" : !current.ultima_ok ? "Aguardando consulta" : current.conferido ? "Conferido" : "A conferir"}</dd></div>
        <div><dt>Responsável</dt><dd>{current.responsavel_email || "Não atribuído"}</dd></div>
        <div><dt>Última consulta com sucesso</dt><dd>{current.ultima_ok ? date(current.ultima_ok) : "Ainda não consultado"}</dd></div>
      </dl>
      <div className="office-controls office-actions">
        <button className="secondary" disabled={action.isPending} onClick={() => action.mutate("consultar")}>Consultar agora</button>
        {current.fonte === "demo" && process.env.NEXT_PUBLIC_AMBAR_DEMO === "1" && <button className="secondary" disabled={action.isPending} onClick={() => action.mutate("simular")}>Simular atualização</button>}
        <label>Histórico a partir de <input type="date" value={since} onChange={e => setSince(e.target.value)} /></label>
        <button className="secondary" disabled={!history.data || history.isFetching} onClick={() => window.print()}>Imprimir ou salvar PDF</button>
      </div>
      {since && <p>Período a partir de {since.split("-").reverse().join("/")}</p>}
      <div className="office-timeline-heading"><h3>Linha do tempo</h3>{events && <span>{events.length} {events.length === 1 ? "registro" : "registros"}</span>}</div>
      {history.isPending && <p role="status">Carregando histórico…</p>}
      {history.error && <p role="alert">{history.error.message}</p>}
      {events?.length === 0 && <p>Nenhum registro no período.</p>}
      <ol className="office-timeline">{events?.map(item => <li key={item.key}>
        <time dateTime={new Date(item.instante * 1000).toISOString()}>{date(item.instante)}</time>
        <h4>{item.estado === "sem diferença" ? "Sem alteração" : item.estado}</h4>
        {item.author && <p>Registrado por {item.author}</p>}
        {item.erro && <p>{item.erro}</p>}
        {changes(item.anterior, item.atual).map(field => <div className="office-change" key={field.key}><strong>{field.key}</strong><div><span>Antes: {field.before}</span><span>Depois: {field.after}</span></div></div>)}
      </li>)}</ol>
    </section></div>}
  </main>;
}
