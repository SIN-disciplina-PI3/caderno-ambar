'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePanelStore } from '../providers';
import { casesQuery } from '../../lib/cases';
import type { CaseFilter } from '../../stores/panel-store';

const filters: CaseFilter[] = ['Todos', 'A conferir', 'Conferido'];

export default function Panel() {
  const [empty, setEmpty] = useState(false);
  const filter = usePanelStore((state) => state.filter);
  const search = usePanelStore((state) => state.search);
  const setFilter = usePanelStore((state) => state.setFilter);
  const setSearch = usePanelStore((state) => state.setSearch);
  const reset = usePanelStore((state) => state.reset);
  const query = useQuery(casesQuery(empty));
  const rows = query.data ?? [];
  const shown = rows.filter((row) =>
    (filter === 'Todos' || row.status === filter) &&
    `${row.id} ${row.title}`.toLocaleLowerCase('pt-BR').includes(search.trim().toLocaleLowerCase('pt-BR')),
  );

  return <>
    <section className="stats" aria-label="Resumo">
      <article><span>Casos no caderno</span><strong>{query.isPending ? '—' : rows.length.toString().padStart(2, '0')}</strong><small>exemplos desta interface</small></article>
      <article><span>A conferir</span><strong>{query.isPending ? '—' : rows.filter((row) => row.status === 'A conferir').length.toString().padStart(2, '0')}</strong><small>mudanças para leitura</small></article>
      <article><span>Próximo passo</span><strong className="word">Conectar</strong><small>Back4App e persistência pendentes</small></article>
    </section>
    <section className="list" aria-busy={query.isFetching}>
      <div className="list-head">
        <div><p className="eyebrow">CONSULTAR / COMPARAR / CONFERIR</p><h2>Seus acompanhamentos</h2></div>
        <div className="panel-actions">
          <button className="secondary" disabled={query.isFetching} onClick={() => { void query.refetch(); }}>Atualizar exemplos</button>
          <button className="secondary" onClick={() => setEmpty(!empty)}>{empty ? 'Carregar exemplos' : 'Ver estado vazio'}</button>
        </div>
      </div>
      <div className="toolbar">
        <div className="filters" aria-label="Filtrar casos">{filters.map((value) => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value}</button>)}</div>
        <label>Buscar caso<input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Código ou assunto" /></label>
      </div>
      {query.isPending ? <p className="empty" role="status">Carregando exemplos…</p> : query.isError ?
        <div className="empty" role="alert"><h3>Não foi possível atualizar.</h3><p>{query.error.message}</p><button className="secondary" onClick={() => { void query.refetch(); }}>Tentar novamente</button></div> :
        <div aria-live="polite">
          <div className="table-wrap"><table>
            <caption className="sr">Casos fictícios para demonstrar o painel</caption>
            <thead><tr><th>Caso</th><th>Última informação</th><th>Responsável</th><th>Conferência</th></tr></thead>
            <tbody>{shown.map((row) => <tr key={row.id}><td><strong>{row.id}</strong><small>{row.title}</small></td><td>{row.movement}</td><td>{row.owner}</td><td><span className={row.status === 'Conferido' ? 'badge done' : 'badge'}>{row.status}</span></td></tr>)}</tbody>
          </table></div>
          {shown.length === 0 && <div className="empty"><h3>{rows.length ? 'Nenhum caso encontrado' : 'Seu caderno começa aqui.'}</h3><p>{rows.length ? 'Tente outro termo ou filtro.' : 'Os cadastros serão conectados ao banco em uma próxima entrega.'}</p>{rows.length > 0 && <button className="secondary" onClick={reset}>Limpar filtros</button>}</div>}
          <p className="count">{shown.length} de {rows.length} exemplos visíveis{query.isFetching ? ' · Atualizando…' : ''}</p>
        </div>}
    </section>
  </>;
}