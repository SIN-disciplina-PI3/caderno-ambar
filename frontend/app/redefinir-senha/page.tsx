'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { office } from '../../lib/office';
import { AccessAside } from "../entrar/AccessAside";
import Link from 'next/link';
import styles from '../entrar/entrar.module.css';

export default function RedefinirSenhaPage() {
  const [token, setToken] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAviso('');

    if (novaSenha.length < 10) {
      setErro('A senha precisa ter pelo menos 10 caracteres.');
      return;
    }
    if (novaSenha !== confirmacao) {
      setErro('As senhas não são iguais.');
      return;
    }

    setErro('');
    try {
      const result = await office<{ status: string }>('conta/redefinir', { senha: novaSenha, token: new URLSearchParams(window.location.search).get('token') || token });
      setAviso(result.status);
    } catch (error) {
      setAviso(error instanceof Error ? error.message : 'Não foi possível completar a operação.');
    }
  }

  return (
    <main id="conteudo" className={styles.page}>
      <AccessAside />
      <section className={styles.card}>
        <p className="eyebrow">RECUPERAÇÃO DE ACESSO</p>
        <h1>Nova senha</h1>
        <p className={styles.intro}>
          Escolha uma nova senha para a sua conta.
        </p>

        <form className={styles.form} onSubmit={aoEnviar}>
          <div className={styles.field}><label htmlFor="token">Código de recuperação</label><input id="token" value={token} onChange={e => setToken(e.target.value)} /></div>
          <div className={styles.field}>
            <label htmlFor="nova-senha">Nova senha</label>
            <input
              id="nova-senha"
              type="password"
              autoComplete="new-password"
              required
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="confirmacao">Confirmar nova senha</label>
            <input
              id="confirmacao"
              type="password"
              autoComplete="new-password"
              required
              value={confirmacao}
              onChange={(e) => setConfirmacao(e.target.value)}
            />
          </div>

          <button className={styles.submit} type="submit">
            Salvar nova senha <span aria-hidden="true">↗</span>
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
          <Link href="/entrar">Voltar para entrar</Link>
        </p>
      </section>
    </main>
  );
}