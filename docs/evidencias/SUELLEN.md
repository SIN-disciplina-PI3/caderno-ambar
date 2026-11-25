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