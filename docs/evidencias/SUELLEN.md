# Evidências — Suellen

## 15/11/2026
- Commit/PR: feat: cria página de lista de processos (branch feat/suellen)
- Arquivos: frontend/app/processos/page.tsx
- Implementação: página com lista de processos fictícios fixos
- Passos de teste: npm run dev em frontend/, abrir /processos
- Resultado: PENDENTE. O navegador mostrou "Application error", causa ainda não identificada
- Pendências: descobrir o erro no navegador, criar um formulário de criar/editar e fazer integração com Back4App.
- Revisão: pendente (PR não aberto)

## 17/11/2026
- Commit/PR: 
  - fix: move arquivos de processos para dentro de frontend
  - fix: declara estado de sucesso no formulário de processos
  - PR aberto para a main (feat/suellen), aguardando revisão
- Arquivos:
  - frontend/features/processos/FormularioProcesso.tsx
  - frontend/features/processos/processos.module.css
  - frontend/app/processos/novo/page.tsx
- Implementação:
  - Formulário de criação de processo (número, título, status e descrição) com validação simples: número e título obrigatórios, mensagem de erro em vermelho e mensagem de sucesso em verde. Por enquanto só valida e mostra no console.
  - CSS próprio em processos.module.css, para não alterar o globals.css de Victor.
  - Página /processos/novo que exibe o formulário e um link para voltar à lista.
- Problemas encontrados e como foram resolvidos:
  1. Arquivos no lugar errado: Acabei criando a pasta app/ e features/ na raiz do repositório, e não dentro de frontend/ que é onde fica os pontos principais. Nisso o import do formulário não eestava conseguindo encontrar o arquivo. Depois que notei o erro movi os arquivos para frontend/app/processos/novo/ e frontend/features/processos/.
  2. "Application error" (registrado em 15/11): Consegui dá uma olhada e notei que um estava `FrontEnd` com letra maiuscula enquanto o outro criado era com `frontend` letra minúscula. O Windows permitiu a diferença na escrita, mas o webpack tratou como caminhos diferentes, pelo que entendi estava lendo como duplicado, tendo coque entre esses dois aquivos provável. Após reabrir o terminal pelo caminho correto (C:\Users\Suellen\caderno-ambar-trabalho\frontend) e limpar a pasta .next, a página /processos abriu normalmente com o layout dE Victor.
  3. `ReferenceError: sucesso is not defined` em /processos/novo: o componente usava a variável `sucesso` sem declarar o estado. Foi corrigido adicionando `const [sucesso, setSucesso] = useState("")` em FormularioProcesso.tsx.
- Passos de teste:
  1. npm run dev dentro de frontend/
  2. Abrir http://localhost:3000/processos
  3. Abrir http://localhost:3000/processos/novo, enviar vazio e depois preenchido

 ## 21/11/2026
- Commit/PR: PREENCHER hash (git log --oneline -3). PR da feat/suellen aberto, aguardando revisão.
- Arquivos: frontend/app/movimentacoes/page.tsx
- O que fiz:
  - Tela /movimentacoes com 2 movimentações fictícias fixas e link de volta para processos.
  - Atualizei a branch com a main (merge), que trouxe a base de Query e Zustand de Victor. Rodei npm install para pegar as dependências novas.
- Como testei: npm run dev dentro de frontend/, abri /movimentacoes.
- Resultado: PASSOU. A página abriu com o layout do Victor e mostrou as duas movimentações.
- Observação: título e link ficam colados na borda esquerda, falta margem. Fica para ajustar com CSS próprio.
- Falta fazer: editar e excluir processo, schema/permissões/seeds no Back4App, usar TanStack Query e Zustand na parte de processos, ligar movimentações ao banco, CSS.
- Revisão: pendente

## 24/11/2026
- Commit/PR: PREENCHER hash (pega com `git log --oneline -3`). PR da feat/suellen continua aberto, esperando revisão.
- Arquivos mexidos:
  - frontend/app/processos/page.tsx
  - frontend/app/movimentacoes/page.tsx
  - frontend/features/processos/processos.module.css
- O que fiz:
  - Estilizei a lista de processos: cada processo virou um card, com o status numa etiqueta.
  - Estilizei a tela de movimentações com os mesmos cards.
  - Reaproveitei o CSS module do formulário e só acrescentei classes novas (.pagina, .linkAcao, .lista, .item, .itemTitulo, .itemInfo, .status). Não mexi no globals.css do Victor.
  - Resolvi o título e o link colados na borda esquerda, que apareciam nas duas telas.
- Perrengues do dia e como resolvi:
  1. O estilo não aparecia. O `Select-String` mostrou que só metade do bloco de CSS tinha funcionado (.pagina e .linkAcao, sem .lista, .item e .status). Tive que prucrar onde foi o erro para ajustar.
  2. O `Select-String` deu "caminho não existe" porque eu estava na raiz e usei o caminho sem `frontend\`. vou passar a usar o caminho completo quando estiver na raiz.
- Como testei:
  1. npm run dev dentro de frontend/
  2. Abri /processos, /movimentacoes e /processos/novo
- Resultado:
  - /processos: PREENCHER (passou / não passou)
  - /movimentacoes: PREENCHER (passou / não passou)
  - /processos/novo (o formulário usa o mesmo CSS, só conferi se não mudou): PREENCHER

## 26/11/2026
- **Commits/PR:** 30e5e4e, abc5c40, 18e460b, 154c582, b905cf8 e b752224, na branch `feat/suellen`. Pull request aberto para a `main`, aguardando revisão.

- **Arquivos alterados ou criados:**
  - `backend/seeds/processos.json` e `backend/seeds/movimentacoes.json`
  - `frontend/features/processos/api.ts` e `frontend/features/processos/hooks.ts`
  - `frontend/features/processos/ListaProcessos.tsx`
  - `frontend/features/processos/EditarProcesso.tsx`
  - `frontend/features/processos/FormularioProcesso.tsx`
  - `frontend/app/processos/page.tsx`
  - `frontend/app/processos/[id]/editar/page.tsx`

- **Implementação:**
  - Elaboração de seeds com dois registros fictícios de processos e dois de movimentações.
  - Criação da camada de dados com TanStack Query, contemplando listagem, criação, edição e exclusão de processos, com invalidação de cache após cada mutação, utilizando o provider configurado pelo integrante Victor.
  - Adaptação da listagem de processos para consumir os dados por meio do Query, com ações de edição e exclusão.
  - Integração do formulário de criação à mutation correspondente, com redirecionamento à listagem após o salvamento.
  - Criação da página de edição em `/processos/[id]/editar`, com formulário previamente preenchido e validação dos campos obrigatórios.

- **Ocorrências e soluções adotadas:**
  1. Alterações realizadas no editor sem o devido salvamento, o que impediu sua detecção pelo Git e a exibição do botão de exclusão. A conferência do indicador de arquivo não salvo na aba passou a ser feita antes de cada verificação.
  2. Criação dos arquivos de seeds a partir de diretório incorreto, com digitação do caminho no terminal em vez do comando de abertura do arquivo. O procedimento foi refeito a partir da raiz do repositório.
  3. Registro de um commit com mensagem não descritiva (154c582, "atualizando"). O histórico não foi reescrito, uma vez que a branch já havia sido enviada ao repositório remoto. Nos commits seguintes, adotaram-se mensagens descritivas.

- **Procedimento de teste:** navegação exclusivamente por meio dos links da aplicação em `/processos`, com execução das seguintes operações: criação de processo, verificação na listagem, edição, exclusão e tentativa de salvamento com número em branco.

- **Resultado:**
  - Listagem, criação, edição e exclusão funcionando na interface: **APROVADO**.
  - Validação de campos obrigatórios com exibição de mensagem de erro: **APROVADO**.
  - Persistência dos dados: **NÃO IMPLEMENTADA**. Os dados são mantidos apenas em memória (`api.ts`) e retornam ao estado inicial após o recarregamento da página. O requisito de CRUD persistente permanece **pendente** até a integração com o Back4App.

- **Pendências:**
  - Criação do aplicativo no Back4App em conjunto com o integrante Victor e substituição das funções de `api.ts` por chamadas ao banco de dados.
  - Definição do esquema das classes e das permissões (ACL/CLP).
  - Inserção dos seeds no banco de dados.
  - Integração das movimentações ao banco.
  - Implementação do filtro por status com Zustand.
  - Testes de acesso indevido.

- **Revisão:** pendente, aguardando análise do pull request por outro integrante da equipe.