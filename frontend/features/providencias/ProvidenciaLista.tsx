'use client';

import Link from 'next/link';
import { STATUS_LABEL, type Providencia } from './tipos';
import estilos from './providencias.module.css';

interface Props {
  itens: Providencia[];
  aoEditar: (p: Providencia) => void;
  aoExcluir: (p: Providencia) => void;
  excluindoId?: string;
}

const formatarData = (iso: string) => new Date(iso).toLocaleDateString('pt-BR');

export default function ProvidenciaLista({ itens, aoEditar, aoExcluir, excluindoId }: Props) {
  return (
    <ul className={estilos.lista}>
      {itens.map((p) => (
        <li key={p.objectId} className={estilos.cartao}>
          <div className={estilos.cabecalho}>
            <h3>{p.titulo}</h3>
            <span className={`${estilos.selo} ${estilos[p.status]}`}>{STATUS_LABEL[p.status]}</span>
          </div>
          {p.descricao && <p>{p.descricao}</p>}
          <p className={estilos.meta}>
            {p.prazo?.iso ? `Prazo: ${formatarData(p.prazo.iso)}` : 'Sem prazo'}
            {p.processo && ` · Processo: ${p.processo.titulo ?? p.processo.numero ?? p.processo.objectId}`}
          </p>
          <div className={estilos.acoes}>
            <Link href={`/comentarios?providencia=${p.objectId}`}>Comentários</Link>
            <button type="button" className={estilos.secundario} onClick={() => aoEditar(p)}>Editar</button>
            <button
              type="button"
              className={estilos.perigo}
              disabled={excluindoId === p.objectId}
              onClick={() => aoExcluir(p)}
            >
              {excluindoId === p.objectId ? 'Excluindo…' : 'Excluir'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
