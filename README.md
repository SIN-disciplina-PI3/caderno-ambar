# Caderno Âmbar

Aplicação acadêmica para cadastrar processos, organizar providências e registrar comentários. Os registros ficam no **Back4App**, com acesso privado por conta.

**Equipe: Luiz, Suellen, Victor e Ester.**

**Site publicado:** https://caderno-ambar-pi3.vercel.app

**Integração para revisão:** https://github.com/SIN-disciplina-PI3/caderno-ambar/pull/5

![Escritório com dados fictícios persistidos no Back4App](docs/imagens/escritorio.jpg)

## Funcionalidades

- Cadastro, login, logout e solicitação de recuperação de senha pelo Parse/Back4App.
- CRUD completo de **Processo** e **Providencia**, com gravação real no banco.
- Exibição de **Categoria**, **Responsavel**, **Movimentacao** e **Comentario**.
- Dois objetos fictícios de cada classe na conta de demonstração.
- TanStack Query para consultas, mutations e invalidação após alterações.
- Zustand para busca e filtros globais. Navegação com Next Link e Next Router.
- Sessão em cookie HttpOnly, ACL por dono, permissões de classe e Cloud Code.

O painel /painel é um treino independente. O escritório /escritorio usa dados persistidos. Esta versão acadêmica **não consulta tribunais, não calcula prazos legais e não compartilha carteiras entre contas**. O projeto Python anterior é uma implementação separada.

## Tecnologias

Next.js 15, React 18, TypeScript, CSS, TanStack Query 5, Zustand 5 e Parse/Back4App com Cloud Code JavaScript. O navegador chama as rotas /api do Next, que validam a sessão e acessam o Back4App.

## Executar no VS Code

1. Abra a raiz deste repositório.
2. Copie frontend/.env.example para frontend/.env.local e preencha as variáveis privadas do seu aplicativo Back4App.
3. No terminal:

~~~powershell
cd frontend
npm ci
npm run dev
~~~

Abra http://localhost:3000. Crie sua conta em /cadastrar. Contas novas começam vazias. Os exemplos iniciais pertencem à conta de demonstração.

~~~powershell
npm run check
npm run build
~~~

## Preparar o banco

O aplicativo da entrega já foi provisionado. Para preparar **outro** Back4App:

1. Crie um backend gratuito e preencha frontend/.env.local.
2. Na raiz, execute `node backend/preparar-back4app.mjs`. Esse comando administrativo cria classes, permissões e dois registros por entidade. As credenciais fictícias ficam em output/acesso-demonstracao.json, ignorado pelo Git.
3. Publique backend/cloud/main.js como cloud/main.js no Cloud Code. Salve no editor antes de clicar em Deploy.
4. Execute `node backend/testar-regras-cloud.mjs` para confirmar versão e regras pela API.
5. A Master Key serve somente à preparação administrativa. Não a envie ao GitHub, navegador ou Vercel.

Os exemplos têm ACL privada. Um usuário não lê nem altera registros de outro. Use somente dados fictícios.

## Estrutura para estudar

| Caminho | Responsabilidade |
|---|---|
| frontend/app/ | Páginas Next e endpoints |
| frontend/app/api/escritorio/[...path]/route.ts | Cadastro, login, sessão, logout e recuperação |
| frontend/app/api/back4app/[...path]/route.ts | Operações permitidas sobre as seis classes |
| frontend/lib/back4app-server.ts | Conexão privada ao Parse, cookie e erros |
| frontend/lib/back4app.ts | Cliente do navegador para a API local |
| frontend/features/processos/ | Formulários, lista e mutations de processos |
| frontend/features/providencias/ | Providências e comentários |
| frontend/components/ | Proteção visual de acesso e listas de referência |
| frontend/stores/ | Busca/filtros globais com Zustand |
| backend/preparar-back4app.mjs | Schema, permissões e dados iniciais |
| backend/cloud/main.js | Validação, propriedade e ACL no próprio Back4App |
| backend/testar-*.mjs | Testes contra a integração real |
| docs/ | Guia da entrega, responsabilidades e evidências |

## Participação da equipe

| Integrante | Contribuições reunidas nesta versão |
|---|---|
| **Victor** | Identidade, layout, apresentação, painel, TanStack Query/Zustand, integração geral, categorias e preparação do Back4App |
| **Luiz** | Telas de acesso, cadastro e recuperação e integração das telas de autenticação |
| **Suellen** | Telas, formulários, lista e hooks do CRUD de processos, edição/exclusão, movimentações e seeds |
| **Ester** | Telas, formulários, hooks e cliente de providências e comentários |

A integração substitui armazenamento em memória e proxy Python pelos endpoints Back4App, preservando commits das contribuições. Consulte Git e docs/evidencias/.

## Testes

Com site em http://127.0.0.1:3015 e contas de demonstração preparadas:

~~~powershell
node backend/testar-integracao.mjs
node backend/testar-regras-cloud.mjs
~~~

Para outra URL configure AMBAR_TEST_URL antes do primeiro teste. Eles apagam apenas seus próprios registros temporários. Relatórios ficam em output/, fora do Git. Em 27/11/2026 passaram 24 verificações de API e 6 de regras diretas.

O pedido de recuperação foi aceito pelo Back4App. **A chegada do e-mail e a redefinição completa ainda precisam de teste com uma caixa real.**

## Publicação e entrega

Vercel: Root Directory **frontend**, preset Next.js e variáveis privadas BACK4APP_SERVER_URL, BACK4APP_APP_ID e BACK4APP_REST_KEY. **Não publique BACK4APP_MASTER_KEY.** Faça redeploy após alterar variáveis.

A publicação atual usa envio direto pela CLI, porque a importação do repositório da organização privada exige Pro no painel. Nenhuma cópia pessoal do repositório foi criada. Nesse modo, execute dentro de frontend:

~~~powershell
npx vercel deploy --prod --yes --project caderno-ambar-pi3 --scope atlasaquis-projects
~~~

O projeto Vercel recebe frontend como raiz do envio (Root Directory ponto). Push no GitHub não publica automaticamente nesse modo. O arquivo frontend/vercel.json fixa o preset Next.js. A configuração privada .env.local é excluída do envio e os três valores necessários já estão cadastrados como segredos de servidor no Vercel.

Veja [requisitos](REQUISITOS.md), [guia da entrega](docs/ENTREGA-FINAL.md) e [roteiro do vídeo](docs/ROTEIRO-VIDEO.md). Documentos antigos registram seu estado na data e podem citar pendências já resolvidas.

[Baixar apresentação em PDF](docs/entrega/Caderno-Ambar-Apresentacao-Final.pdf), com requisitos, contribuições e pendências da versão.

Todos devem enviar no Teams: repositório, site Vercel, YouTube com áudio até três minutos e PDF com requisitos e contribuições. Código não substitui o vídeo nem o envio individual.

### Ficha de processos e PDF de demonstração

Antes de publicar esta versão em um banco existente, execute
`node backend/preparar-back4app.mjs --somente-schema` a partir da raiz, com
`frontend/.env.local` configurado localmente com as chaves administrativas.
O comando aplica a configuração das classes do projeto e adiciona os campos da
ficha, dos documentos e do histórico ao esquema de Processo, sem executar as
rotinas de contas e registros de demonstração.

Os PDFs ficam dentro do registro protegido pela sessão e pela ACL do processo.
Esta implementação acadêmica aceita até 48 KB por versão e limita o conjunto
serializado de anexos a 96 KB por processo. Use somente PDFs fictícios pequenos.
