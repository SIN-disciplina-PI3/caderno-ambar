'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';
import {
  useComentarios,
  useCriarComentario,
  useExcluirComentario,
  useProvidencias,
} from '../../features/providencias/hooks';
import estilos from '../../features/providencias/providencias.module.css';

function Comentarios() {
  const router = useRouter();
  const params = useSearchParams();
  const providenciaId = params.get('providencia') ?? '';

  const providencias = useProvidencias();
  const comentarios = useComentarios(providenciaId);
  const criar = useCriarComentario(providenciaId);
  const excluir = useExcluirComentario(providenciaId);
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState('');

  function escolher(id: string) {
    router.push(id ? `/comentarios?providencia=${id}` : '/comentarios');
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (texto.trim().length < 2) {
      setErro('Escreva um comentário antes de enviar.');
      return;
    }
    setErro('');
    criar.mutate(texto, {
      onSuccess: () => setTexto(''),
      onError: (err) => setErro(err.message),
    });
  }

  return (
    <main className={estilos.pagina}>
      <div className={estilos.topo}>
        <h1>Comentários</h1>
        <Link href="/providencias">Voltar para providências</Link>
      </div>

      <div className={estilos.filtros} style={{ marginBottom: 20 }}>
        <select
          aria-label="Escolher providência"
          value={providenciaId}
          onChange={(e) => escolher(e.target.value)}
        >
          <option value="">Escolha uma providência</option>
          {providencias.data?.map((p) => (
            <option key={p.objectId} value={p.objectId}>{p.titulo}</option>
          ))}
        </select>
      </div>

      {!providenciaId && <p className={estilos.aviso}>Escolha uma providência para ver os comentários.</p>}

      {providenciaId && (
        <>
          <form className={estilos.formulario} onSubmit={enviar}>
            <label>
              Novo comentário
              <textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} />
            </label>
            {erro && <p className={estilos.erro}>{erro}</p>}
            <div className={estilos.acoes}>
              <button type="submit" disabled={criar.isPending}>
                {criar.isPending ? 'Enviando…' : 'Comentar'}
              </button>
            </div>
          </form>

          {comentarios.isLoading && <p className={estilos.aviso}>Carregando comentários…</p>}

          {comentarios.isError && (
            <div className={estilos.aviso}>
              <p className={estilos.erro}>Erro ao carregar: {comentarios.error.message}</p>
              <button type="button" onClick={() => comentarios.refetch()}>Tentar de novo</button>
            </div>
          )}

          {comentarios.isSuccess && comentarios.data.length === 0 && (
            <p className={estilos.aviso}>Ainda não há comentários nesta providência.</p>
          )}

          {comentarios.isSuccess && comentarios.data.length > 0 && (
            <ul className={estilos.lista}>
              {comentarios.data.map((c) => (
                <li key={c.objectId} className={estilos.cartao}>
                  <p>{c.texto}</p>
                  <p className={estilos.meta}>
                    {c.autor?.username ?? 'Você'} · {new Date(c.createdAt).toLocaleString('pt-BR')}
                  </p>
                  <div className={estilos.acoes}>
                    <button
                      type="button"
                      className={estilos.perigo}
                      disabled={excluir.isPending && excluir.variables === c.objectId}
                      onClick={() => excluir.mutate(c.objectId)}
                    >
                      Excluir
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}

export default function ComentariosPage() {
  return (
    <Suspense fallback={<p className={estilos.aviso}>Carregando…</p>}>
      <Comentarios />
    </Suspense>
  );
}
