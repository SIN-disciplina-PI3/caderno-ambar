'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import styles from '../entrar/entrar.module.css';

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState('');
  const [aviso, setAviso] = useState('');

  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAviso(
      'Se este e-mail estiver cadastrado, enviaremos as instruções para redefinir a senha. O envio real será ligado ao Back4App na próxima etapa.'
    );
  }

  return (
    <main id="conteudo" className={styles.page}>
      <section className={styles.card}>
        <p className="eyebrow">RECUPERAÇÃO DE ACESSO</p>
        <h1>Recuperar senha</h1>
        <p className={styles.intro}>
          Informe o e-mail da sua conta para receber o link de redefinição.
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

          <button className={styles.submit} type="submit">
            Enviar instruções <span aria-hidden="true">↗</span>
          </button>
        </form>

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