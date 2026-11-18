'use client';

import { useState } from 'react';
import ProvidenciaForm from '../../features/providencias/ProvidenciaForm';
import ProvidenciaLista from '../../features/providencias/ProvidenciaLista';
import { useExcluirProvidencia, useProvidencias } from '../../features/providencias/hooks';
import { STATUS_LABEL, type Providencia, type StatusProvidencia } from '../../features/providencias/tipos';
import estilos from '../../features/providencias/providencias.module.css';

export default function ProvidenciasPage() {
  const [status, setStatus] = useState<StatusProvidencia | ''>('');
  const [formAberto, setFormAberto] = useState(false);
  const [editando, setEditando] = useState<Providencia | null>(null);

  const consulta = useProvidencias(status || undefined);
  const excluir = useExcluirProvidencia();

  function abrirNova() {
    setEditando(null);
    setFormAberto(true);
  }

  function abrirEdicao(p: Providencia) {
    setEditando(p);
    setFormAberto(true);
  }

  function fecharForm() {
    setEditando(null);
    setFormAberto(false);
  }

  function confirmarExclusao(p: Providencia) {
    if (window.confirm(`Excluir "${p.titulo}" e os comentários dela? Isso não pode ser desfeito.`)) {
      excluir.mutate(p.objectId);
    }
  }

  return (
    <main className={estilos.pagina}>
      <div className={estilos.topo}>
        <h1>Providências</h1>
        <div className={estilos.filtros}>
          <select
            aria-label="Filtrar por status"
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusProvidencia | '')}
          >
            <option value="">Todos os status</option>
            {Object.entries(STATUS_LABEL).map(([valor, texto]) => (
              <option key={valor} value={valor}>{texto}</option>
            ))}
          </select>
          <button type="button" onClick={abrirNova}>Nova providência</button>
        </div>
      </div>

      {formAberto && (
        <ProvidenciaForm key={editando?.objectId ?? 'nova'} inicial={editando} aoConcluir={fecharForm} />
      )}

      {excluir.isError && <p className={estilos.erro}>Não foi possível excluir: {excluir.error.message}</p>}

      {consulta.isLoading && <p className={estilos.aviso}>Carregando providências…</p>}

      {consulta.isError && (
        <div className={estilos.aviso}>
          <p className={estilos.erro}>Erro ao carregar: {consulta.error.message}</p>
          <button type="button" onClick={() => consulta.refetch()}>Tentar de novo</button>
        </div>
      )}

      {consulta.isSuccess && consulta.data.length === 0 && (
        <p className={estilos.aviso}>Nenhuma providência encontrada. Clique em “Nova providência” para começar.</p>
      )}

      {consulta.isSuccess && consulta.data.length > 0 && (
        <ProvidenciaLista
          itens={consulta.data}
          aoEditar={abrirEdicao}
          aoExcluir={confirmarExclusao}
          excluindoId={excluir.isPending ? excluir.variables : undefined}
        />
      )}
    </main>
  );
}
