'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { office } from '../../lib/office';
import { AccessAside } from "../entrar/AccessAside";
import Link from 'next/link';
import styles from '../entrar/entrar.module.css';

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (ocupado) return;
    setOcupado(true);
    setAviso('');
    try {
      const result = await office<{ status: string }>('conta/recuperar', { email });
      setAviso(result.status);
    } catch (error) {
      setAviso(error instanceof Error ? error.message : 'Não foi possível completar a operação.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main id="conteudo" className={styles.page}>
      <AccessAside />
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

          <button className={styles.submit} type="submit" disabled={ocupado}>
            {ocupado ? 'Enviando…' : 'Enviar instruções'} <span aria-hidden="true">↗</span>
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
