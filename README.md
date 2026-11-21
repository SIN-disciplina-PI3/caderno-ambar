# Caderno Âmbar — Projeto Final

Equipe: **Luiz, Suellen, Victor e Esther**.

Aplicação para organizar casos, comparar movimentações e encaminhar providências com responsáveis. A versão acadêmica em Next.js está em frontend/. O painel consulta uma API de demonstração; Back4App e CRUD persistente ainda não foram concluídos.

## Estado real
- Implementado: planejamento, base Next.js e segunda entrega de Victor: painel com TanStack Query, API fictícia de leitura, atualização manual, estados de carregamento/erro/vazio e busca/filtros globais com Zustand. Build e testes manuais validados em 18/11/2026.
- Pendente: integrar as contribuições dos demais integrantes (PR #1 de Suellen aberto com erro de tipo identificado), autenticação Back4App, banco, CRUD de processos e providências, entidades adicionais, testes de integração e publicação.
- Evidências da entrega 2 e revisão: [VICTOR_ENTREGA_2.md](VICTOR_ENTREGA_2.md).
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
Na pasta frontend/, executar npm install, npm run dev e abrir http://localhost:3000. Validar com npm run build e npm run check. Na futura publicação Vercel, usar frontend como Root Directory.

## Entrega
Cada integrante envia no Teams até 29/11/2026 às 23:59: GitHub, URL Vercel, vídeo YouTube com áudio até 3 minutos e PDF de apresentação com requisitos implementados/pendentes e contribuição individual. Apresentação em 30/11 ou 03/12 conforme sorteio.
