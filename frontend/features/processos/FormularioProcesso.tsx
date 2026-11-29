"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useCriarProcesso } from "./hooks";
import { campos, grupos, limitePdf, revisoes, situacoes } from "./modelo";
import type { DadosProcesso } from "./api";
import s from "./processos.module.css";

export default function FormularioProcesso() {
  const router = useRouter();
  const criar = useCriarProcesso();
  const [alterado, setAlterado] = useState(false);
  const [anexar, setAnexar] = useState(false);
  const [arquivo, setArquivo] = useState<File>();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  useEffect(() => {
    if (!alterado || ocupado) return;
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [alterado, ocupado]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (ocupado) return;
    const form = new FormData(evento.currentTarget);
    const dados: DadosProcesso = {
      ...Object.fromEntries(Object.keys(campos).filter(campo => form.has(campo)).map(campo => [campo, String(form.get(campo))])),
      numero: String(form.get("numero") ?? ""),
      titulo: String(form.get("titulo") ?? ""),
      status: String(form.get("status") ?? ""),
      descricao: String(form.get("descricao") ?? ""),
    };
    if (anexar && (!arquivo || arquivo.size > limitePdf || !arquivo.name.toLowerCase().endsWith(".pdf"))) {
      setErro("Selecione um PDF de até 48 KB.");
      return;
    }
    setErro("");
    setOcupado(true);
    try {
      if (anexar && arquivo) {
        dados.documento = {
          titulo: String(form.get("documentoTitulo") ?? ""),
          tipo: String(form.get("documentoTipo") ?? ""),
          descricao: String(form.get("documentoDescricao") ?? ""),
          arquivo: { nome: arquivo.name, base64: btoa(String.fromCharCode(...new Uint8Array(await arquivo.arrayBuffer()))) },
        };
      }
      const { id } = await criar.mutateAsync(dados);
      setAlterado(false);
      router.replace("/processos/" + id);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível cadastrar o processo.");
      setOcupado(false);
    }
  }

  return <div className={s.workspace}>
    <form onSubmit={enviar} onChange={() => setAlterado(true)}>
      {grupos.map(grupo => <fieldset className={s.bloco} key={grupo.titulo} disabled={ocupado}>
        <legend>{grupo.titulo}</legend>
        <div className={s.campos}>
          {grupo.campos.filter(campo => campo !== "providenciaId").map(campo => {
            const opcoes = campo === "status" ? situacoes : campo === "revisao" ? revisoes : null;
            const longo = campo === "descricao" || campo === "notaRevisao";
            return <label key={campo} className={s.campo} data-largo={longo}>
              {campos[campo]}
              {opcoes ? <select name={campo}>{opcoes.map(opcao => <option key={opcao}>{opcao}</option>)}</select>
                : longo ? <textarea name={campo} rows={3} maxLength={3000} />
                : <input name={campo} type={campo === "prazo" ? "date" : "text"} maxLength={160}
                    required={campo === "numero" || campo === "titulo"} placeholder={campo === "numero" ? "Ex.: DEMO-003" : undefined} />}
            </label>;
          })}
        </div>
      </fieldset>)}
      <fieldset className={s.bloco} disabled={ocupado}>
        <legend>Documentos</legend>
        {anexar ? <>
          <div className={s.campos}>
            <label className={s.campo}>Título do documento<input name="documentoTitulo" required maxLength={160} /></label>
            <label className={s.campo}>Tipo<input name="documentoTipo" maxLength={160} placeholder="Ex.: contrato" /></label>
            <label className={s.campo}>Arquivo PDF<input type="file" accept=".pdf,application/pdf" required onChange={evento => setArquivo(evento.target.files?.[0])} /><small>Até 48 KB. O documento entra como Aguardando revisão.</small></label>
            <label className={s.campo}>Descrição<textarea name="documentoDescricao" maxLength={1000} /></label>
          </div>
          <button className={s.botaoSecundario} type="button" onClick={() => { setArquivo(undefined); setAnexar(false); }}>Remover anexo pendente</button>
        </> : <button className={s.botaoSecundario} type="button" onClick={() => setAnexar(true)}>Anexar documento</button>}
      </fieldset>
      {erro && <p className={s.erro} role="alert">{erro}</p>}
      <div className={s.acoes}>
        <button className={s.botao} disabled={ocupado}>{ocupado ? "Salvando…" : "Salvar processo"}</button>
        <Link className={s.botaoSecundario} href="/processos" onClick={evento => {
          if (ocupado || alterado && !window.confirm("Sair sem salvar o processo?")) evento.preventDefault();
        }}>Cancelar</Link>
      </div>
    </form>
    <aside className={s.lateral}>
      <section><h2>Antes de salvar</h2><p>Número e título são obrigatórios. Use dados fictícios para a demonstração.</p>{arquivo && <p role="status"><strong>PDF pendente</strong><br />{arquivo.name}</p>}</section>
      <section><h2>Histórico do processo</h2><p>O cadastro é a primeira atividade da timeline. Depois de salvar, a ficha mostra a criação e o registro do primeiro anexo, se houver.</p></section>
    </aside>
  </div>;
}
