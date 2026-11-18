'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import styles from '../entrar/entrar.module.css';

export default function RedefinirSenhaPage() {
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAviso('');

    if (novaSenha.length < 8) {
      setErro('A senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    if (novaSenha !== confirmacao) {
      setErro('As senhas não são iguais.');
      return;
    }

    setErro('');
    setAviso(
      'Senha válida. A troca real será ligada ao Back4App na próxima etapa.'
    );
  }

  return (
    <main id="conteudo" className={styles.page}>
      <section className={styles.card}>
        <p className="eyebrow">RECUPERAÇÃO DE ACESSO</p>
        <h1>Nova senha</h1>
        <p className={styles.intro}>
          Escolha uma nova senha para a sua conta.
        </p>

        <form className={styles.form} onSubmit={aoEnviar}>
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