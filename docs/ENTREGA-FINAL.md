# Guia da entrega final

## Mudanças de integração

1. **Processos em memória:** lista e formulários agora gravam no Back4App. Recarregar mantém os dados.
2. **Sessão incompatível:** telas usam sessão Parse em cookie HttpOnly. O navegador não recebe Master Key nem sessionToken em JSON.
3. **Dependência Python local:** endpoints acadêmicos executam no Next.js, sem servidor Python no computador de Victor.
4. **Providências e comentários:** cliente de Esther usa endpoints autenticados do mesmo site e vínculos da conta atual.
5. **Referências:** categorias, responsáveis e movimentações consultam classes reais, com dois exemplos por classe.
6. **Permissões:** API verifica dono. Back4App força ACL privada e valida campos via Cloud Code, inclusive em chamadas diretas.
7. **Experiência:** formulários mostram erro, carregamento e estado de envio. Apresentação distingue treino e escritório persistente.

## Demonstração

Entre na conta de demonstração. Credenciais locais: output/acesso-demonstracao.json, fora do Git. Não mostre esse arquivo no vídeo.

Abra Processos, crie um registro fictício, recarregue e edite o título. No Database do Back4App, abra Processo e mostre a linha criada/alterada. Exclua o registro temporário. Mostre Providências, formulário e as quatro entidades de apoio.

Para excluir um processo, primeiro desvincule ou exclua suas providências. A aplicação pede confirmação. Use registros novos para a demonstração e preserve os dois exemplos iniciais.

## Como as partes se conectam

React executa no navegador. TanStack Query pede dados à API Next e invalida cache após mutations. Zustand guarda busca/filtros da interface. O servidor valida o cookie e usa a REST API do Back4App. Parse armazena registros e executa backend/cloud/main.js.

Processo: número, título, descrição e situação. Providencia: título, descrição, situação, prazo opcional e ponteiro opcional para Processo. Comentario: texto, Providencia e autor. As seis classes possuem dono e ACL. Categoria, Responsavel e Movimentacao são somente leitura na interface.

## Vercel

Publicado: https://caderno-ambar-pi3.vercel.app. A versão pública passou nos 24 testes de integração. PR da integração: https://github.com/SIN-disciplina-PI3/caderno-ambar/pull/5.

A publicação ocorreu pela CLI, sem conectar a organização privada ao Vercel e sem criar cópia pessoal. Nesse modo, a raiz enviada é a própria pasta frontend. Para atualizar, execute o comando abaixo dentro dela. O GitHub continua recebendo os commits, mas não dispara publicação automática.

~~~powershell
npx vercel deploy --prod --yes --project caderno-ambar-pi3 --scope atlasaquis-projects
~~~

Para uma futura importação Git, a configuração seria:

- Repositório: SIN-disciplina-PI3/caderno-ambar.
- Root Directory: frontend. Preset: Next.js.
- Instalação: npm ci. Build: npm run build.
- Variáveis: BACK4APP_SERVER_URL, BACK4APP_APP_ID, BACK4APP_REST_KEY.
- Master Key fora do Vercel e do Git, reservada ao script administrativo.
- Teste URL publicada em janela anônima. O professor precisa abrir o site sem login no Vercel.

## Pendências externas

Teste recebimento do e-mail e redefinição com uma conta que você controla. Grave vídeo com áudio, até três minutos, e publique no YouTube como público/não listado. Revise o PDF com a equipe. Todos enviam quatro itens no Teams até 29/11/2026 às 23:59 e apresentam em 30/11 ou 03/12, conforme sorteio.

## Evidências

backend/testar-integracao.mjs: 24 verificações de sessão, CRUDs, persistência, campos e acesso cruzado.

backend/testar-regras-cloud.mjs: 6 verificações de versão, propriedade/ACL forçada, outra conta, situação inválida, referência de leitura e aceitação de recuperação.

Relatórios em output/ são locais e não representam monitoramento contínuo ou certificação para produção.
