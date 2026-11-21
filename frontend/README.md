# Front-end — segunda entrega de Victor

Next.js App Router com apresentação, layout compartilhado e painel responsivo. Implementação com apoio de IA.

## Executar

Na pasta frontend: npm ci, npm run dev. Validar com npm run build e npm run check. No Vercel, usar frontend como Root Directory.

## Consulta e estado

- app/providers.tsx oferece um QueryClient estável e uma instância Zustand por árvore React.
- app/api/demonstracao/casos/route.ts responde GET com dois exemplos fictícios. É uma API de demonstração, sem banco ou consulta externa.
- lib/cases.ts define o contrato CaseSummary e a chave de cache do TanStack Query. Trata erro HTTP e cancelamento.
- app/painel/panel.tsx usa useQuery, refetch e estados de carregamento, erro, lista vazia e resultado.
- stores/panel-store.ts guarda busca e filtro globalmente. Eles permanecem na navegação interna entre início e painel, mas são reiniciados ao recarregar a página. Não armazena senhas nem dados de servidor.
- A lista e os totais vêm do cache Query; não são duplicados no Zustand.

## Verificação manual

Abrir /painel, filtrar A conferir, buscar CIV-001, ir ao início e voltar: busca e filtro permanecem. Buscar algo inexistente e usar Limpar filtros. Alternar Ver estado vazio/Carregar exemplos. Atualizar exemplos consulta novamente a API. O botão de atualização fica desabilitado durante a consulta.

## Limites

Back4App, autenticação, autorização e CRUD persistente ainda pendentes. Não inserir dados jurídicos reais. A rota de demonstração é somente leitura. Integrar a futura API preservando o contrato documentado em lib/cases.ts.

Next.js atualizado para 15.5.29 e PostCSS sobrescrito para 8.5.33 após auditoria das dependências em 18/11/2026. A sobrescrita deve ser reavaliada em futuras atualizações do Next.