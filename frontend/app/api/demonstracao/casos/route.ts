import { NextResponse } from 'next/server';
import type { CaseSummary } from '../../../../lib/cases';

// Fonte fictícia de leitura. Não representa consulta a tribunal nem banco Back4App.
const examples: CaseSummary[] = [
  { id: 'CIV-001', title: 'Acompanhamento cível', movement: 'Audiência agendada', owner: 'Equipe de demonstração', status: 'A conferir' },
  { id: 'CON-002', title: 'Revisão contratual', movement: 'Nova versão disponível', owner: 'Equipe de demonstração', status: 'Conferido' },
];

export function GET() {
  return NextResponse.json(examples);
}
