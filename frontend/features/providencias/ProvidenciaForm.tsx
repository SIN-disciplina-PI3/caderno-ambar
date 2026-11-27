'use client';

import { FormEvent, useState } from 'react';
import { useProcessosOpcoes, useSalvarProvidencia } from './hooks';
import { STATUS_LABEL, type Providencia, type ProvidenciaEntrada, type StatusProvidencia } from './tipos';
import estilos from './providencias.module.css';

interface Props {
  inicial?: Providencia | null;
  aoConcluir: () => void;
}

function valoresIniciais(p?: Providencia | null): ProvidenciaEntrada {
  return {
    titulo: p?.titulo ?? '',
    descricao: p?.descricao ?? '',
    prazo: p?.prazo?.iso ? p.prazo.iso.slice(0, 10) : '',
    status: p?.status ?? 'pendente',
    processoId: p?.processo?.objectId ?? '',
  };
}

export default function ProvidenciaForm({ inicial, aoConcluir }: Props) {
  const [dados, setDados] = useState<ProvidenciaEntrada>(() => valoresIniciais(inicial));
  const [erro, setErro] = useState('');
  const salvar = useSalvarProvidencia();
  const processos = useProcessosOpcoes();

  const alterar = (campo: keyof ProvidenciaEntrada, valor: string) =>
    setDados((atual) => ({ ...atual, [campo]: valor }));

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (dados.titulo.trim().length < 3) {
      setErro('O título precisa ter pelo menos 3 caracteres.');
      return;
    }
    setErro('');
    salvar.mutate(
      { id: inicial?.objectId, dados },
      { onSuccess: aoConcluir, onError: (err) => setErro(err.message) },
    );
  }

  return (
    <form className={estilos.formulario} onSubmit={enviar}>
      <h2>{inicial ? 'Editar providência' : 'Nova providência'}</h2>

      <label>
        Título *
        <input value={dados.titulo} onChange={(e) => alterar('titulo', e.target.value)} />
      </label>

      <label>
        Descrição
        <textarea rows={3} value={dados.descricao} onChange={(e) => alterar('descricao', e.target.value)} />
      </label>

      <div className={estilos.linha}>
        <label>
          Prazo
          <input type="date" value={dados.prazo} onChange={(e) => alterar('prazo', e.target.value)} />
        </label>

        <label>
          Status
          <select value={dados.status} onChange={(e) => alterar('status', e.target.value as StatusProvidencia)}>
            {Object.entries(STATUS_LABEL).map(([valor, texto]) => (
              <option key={valor} value={valor}>{texto}</option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Processo
        <select value={dados.processoId} onChange={(e) => alterar('processoId', e.target.value)}>
          <option value="">Sem processo</option>
          {processos.data?.map((p) => (
            <option key={p.objectId} value={p.objectId}>{p.titulo ?? p.numero ?? p.objectId}</option>
          ))}
        </select>
      </label>

      {erro && <p className={estilos.erro}>{erro}</p>}

      <div className={estilos.acoes}>
        <button type="button" className={estilos.secundario} onClick={aoConcluir}>Cancelar</button>
        <button type="submit" disabled={salvar.isPending}>
          {salvar.isPending ? 'Salvando…' : 'Salvar'}
        </button>
      </div>
    </form>
  );
}
