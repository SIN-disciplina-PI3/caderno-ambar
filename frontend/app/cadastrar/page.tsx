'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { office } from '../../lib/office';
import { AccessAside } from "../entrar/AccessAside";
import Link from 'next/link';
import styles from '../entrar/entrar.module.css';

export default function CadastrarPage() {
  const [nome, setNome] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (ocupado) return;
    setAviso('');

    if (!empresa.trim()) { setErro('Informe o nome do escritório.'); return; }
    if (senha.length < 10) {
      setErro('A senha precisa ter pelo menos 10 caracteres.');
      return;
    }
    if (senha !== confirmacao) {
      setErro('As senhas não são iguais.');
      return;
    }

    setErro('');
    setOcupado(true);
    try {
      await office<{ status: string }>('conta/cadastro', { email, senha, nome, empresa });
      window.location.assign('/escritorio');
    } catch (error) {
      setAviso(error instanceof Error ? error.message : 'Não foi possível completar a operação.');
      setOcupado(false);
    }
  }

  return (
    <main id="conteudo" className={styles.page}>
      <AccessAside />
      <section className={styles.card}>
        <p className="eyebrow">ACESSO AO CADERNO</p>
        <h1>Criar conta</h1>
        <p className={styles.intro}>
          Preencha os dados abaixo para criar o seu acesso ao caderno.
        </p>

        <form className={styles.form} onSubmit={aoEnviar}>
          <div className={styles.field}><label htmlFor="empresa">Nome do escritório</label><input id="empresa" autoComplete="organization" required maxLength={120} value={empresa} onChange={e => setEmpresa(e.target.value)} /></div>
          <div className={styles.field}>
            <label htmlFor="nome">Nome</label>
            <input
              id="nome"
              type="text"
              autoComplete="name"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              autoComplete="new-password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="confirmacao">Confirmar senha</label>
            <input
              id="confirmacao"
              type="password"
              autoComplete="new-password"
              required
              value={confirmacao}
              onChange={(e) => setConfirmacao(e.target.value)}
            />
          </div>

          <button className={styles.submit} type="submit" disabled={ocupado}>
            {ocupado ? 'Criando conta…' : 'Criar conta'} <span aria-hidden="true">↗</span>
          </button>
        </form>

        {erro && (
          <p className="notice" role="alert">
            {erro}
          </p>
        )}
        {aviso && (
          <p className="notice" role="status">
            {aviso}
          </p>
        )}

        <p className={styles.links}>
          Já tem conta? <Link href="/entrar">Entrar</Link>
        </p>
      </section>
    </main>
  );
}
