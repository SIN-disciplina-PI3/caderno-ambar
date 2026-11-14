# Caderno Âmbar — Projeto Final

Equipe: **Luiz, Suellen, Victor e Esther**.

Aplicação para organizar casos, comparar movimentações e encaminhar providências com responsáveis. Esta é a organização inicial da versão acadêmica, preparada por Victor com apoio de IA. Não contém uma aplicação React pronta nem integrações concluídas.

## Estado real
- Implementado neste commit: estrutura de diretórios, divisão de responsabilidades, cronograma e critérios de entrega.
- Pendente: React/Next com CSS e Next Router, TanStack Query, Zustand, autenticação Back4App, banco, CRUD de processos e providências, entidades de exibição, testes e publicação.
- Base anterior de estudo: https://github.com/atlasaqui/caderno-ambar — HTML/CSS/JavaScript e Python/FastAPI/SQLite. Não confundir com esta versão acadêmica.

Os documentos deste primeiro envio estão na raiz. A árvore abaixo é a estrutura planejada para a implementação.

## Estrutura
```text
frontend/                 aplicação Next.js a implementar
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
Ainda não há package.json nem aplicação executável neste repositório. O próximo trabalho de Victor é criar a base Next.js e seus providers. Não marcar esse requisito como concluído com este commit organizacional.

## Entrega
Cada integrante envia no Teams até 29/11/2026 às 23:59: GitHub, URL Vercel, vídeo YouTube com áudio até 3 minutos e PDF de apresentação com requisitos implementados/pendentes e contribuição individual. Apresentação em 30/11 ou 03/12 conforme sorteio.
