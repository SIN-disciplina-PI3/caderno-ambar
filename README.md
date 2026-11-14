# Caderno Âmbar — Projeto Final

Equipe: **Luiz, Suellen, Victor e Esther**.

Aplicação para organizar casos, comparar movimentações e encaminhar providências com responsáveis. Esta é a organização inicial da versão acadêmica, preparada por Victor com apoio de IA. A primeira entrega de interface em Next.js está em frontend/. As integrações ainda não foram concluídas.

## Estado real
- Implementado: planejamento da equipe e primeira entrega de Victor, com Next.js App Router, apresentação, painel, layout, navegação, busca, filtros e estado vazio com dados fictícios.
- Pendente: telas dos demais integrantes, TanStack Query, Zustand, autenticação Back4App, banco, CRUD de processos e providências, entidades de exibição, testes e publicação.
- Base anterior de estudo: https://github.com/atlasaqui/caderno-ambar — HTML/CSS/JavaScript e Python/FastAPI/SQLite. Não confundir com esta versão acadêmica.

Os documentos deste primeiro envio estão na raiz. A árvore abaixo é a estrutura planejada para a implementação.

## Estrutura
```text
frontend/                 base Next.js e painel de demonstração
  app/                    rotas; leia o README de cada pasta
  components/             componentes compartilhados
  features/               regras de apresentação por funcionalidade
  lib/                    cliente Back4App e TanStack Query
  stores/                 estado global Zustand
backend/                  esquema, permissões e código de servidor
  schema/                 classes e campos Back4App
  cloud/                  validações/regras Cloud Code, se necessárias
  seeds/                  dois registros fictícios por entidade
  tests/                  verificações de regras e acesso
 docs/                    divisão, cronograma, requisitos e evidências
```

Leia [divisão](DIVISAO.md), [cronograma](CRONOGRAMA.md), [fluxo Git](CONTRIBUTING.md) e [requisitos](REQUISITOS.md).

## Execução
Na pasta frontend/, executar npm install, npm run dev e abrir http://localhost:3000. Validar com npm run build e npm run check. Na futura publicação Vercel, usar frontend como Root Directory. TanStack Query, Zustand e Back4App seguem pendentes. A base foi implementada com apoio de IA.

## Entrega
Cada integrante envia no Teams até 29/11/2026 às 23:59: GitHub, URL Vercel, vídeo YouTube com áudio até 3 minutos e PDF de apresentação com requisitos implementados/pendentes e contribuição individual. Apresentação em 30/11 ou 03/12 conforme sorteio.
