import { queryOptions } from '@tanstack/react-query';

export type CaseSummary = {
  id: string;
  title: string;
  movement: string;
  owner: string;
  status: 'A conferir' | 'Conferido';
};

export const casesQuery = (empty: boolean) => queryOptions({
  queryKey: ['cases', 'demo', { empty }],
  queryFn: async ({ signal }): Promise<CaseSummary[]> => {
    const response = await fetch('/api/demonstracao/casos', { signal });
    if (!response.ok) throw new Error('Não foi possível carregar os exemplos. Tente novamente.');
    const cases: CaseSummary[] = await response.json();
    return empty ? [] : cases;
  },
});
