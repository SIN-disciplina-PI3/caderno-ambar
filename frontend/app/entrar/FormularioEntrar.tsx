'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { office } from '../../lib/office';
import { AccessAside } from "./AccessAside";
import Link from 'next/link';
import styles from './entrar.module.css';

export default function EntrarPage() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (ocupado) return;
    setOcupado(true);
    setAviso('');
    try {
      await office<{ status: string }>('conta/login', { email, senha });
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
        <h1>Entrar</h1>
        <p className={styles.intro}>
          Use seu e-mail e senha para acessar o caderno.
        </p>

        <form className={styles.form} onSubmit={aoEnviar}>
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
              autoComplete="current-password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          <button className={styles.submit} type="submit" disabled={ocupado}>
            {ocupado ? 'Entrando…' : 'Entrar'} <span aria-hidden="true">↗</span>
          </button>
        </form>

        {aviso && (
          <p className="notice" role="status">
            {aviso}
          </p>
        )}

       <p className={styles.links}>
        <Link href="/recuperar-senha">Esqueci minha senha</Link>
       </p>
       <p className={styles.links}>
        Ainda não tem conta? <Link href="/cadastrar">Criar conta</Link>
       </p>
      </section>
    </main>
  );
}
