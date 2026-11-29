"use client";

import Link from "next/link";
import { useState } from "react";
import { office } from "../lib/office";

export default function PerfilConta({ nome, email, escritorio }: {
  nome: string; email: string; escritorio: string;
}) {
  const [saindo, setSaindo] = useState(false);
  const [erro, setErro] = useState("");
  const iniciais = nome.trim().split(/\s+/).slice(0, 2).map(parte => parte[0]).join("").toLocaleUpperCase("pt-BR") || "A";

  async function sair() {
    setSaindo(true);
    setErro("");
    try {
      await office("conta/sair", {});
      window.location.replace("/entrar");
    } catch {
      setErro("Não foi possível sair. Tente novamente.");
      setSaindo(false);
    }
  }

  return <details className="perfil-conta">
    <summary aria-label="Abrir perfil da conta"><span aria-hidden="true">{iniciais}</span></summary>
    <div className="perfil-conta-painel">
      <div className="perfil-conta-identidade">
        <strong>{nome}</strong>
        {email && <small>{email}</small>}
        <span>{escritorio}</span>
      </div>
      <Link href="/escritorio" onClick={e => { e.currentTarget.closest("details")?.removeAttribute("open"); }}>Meu escritório</Link>
      <button type="button" disabled={saindo} onClick={sair}>{saindo ? "Saindo…" : "Sair da conta"}</button>
      {erro && <p role="alert">{erro}</p>}
    </div>
  </details>;
}
