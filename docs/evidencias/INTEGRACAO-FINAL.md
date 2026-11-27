# Integração final de 27/11/2026

## Estado entregue

Site: https://caderno-ambar-pi3.vercel.app

PR: https://github.com/SIN-disciplina-PI3/caderno-ambar/pull/5

Branch: feat/entrega-final-back4app. Os merges preservam as contribuições recentes de Esther (67b1442) e Suellen (3441d9f), além da base já integrada de Luiz e Victor. A main não foi alterada por esta entrega.

Back4App: aplicativo Caderno Ambar - Projeto Final, plano gratuito. As seis classes possuem pelo menos dois exemplos fictícios na conta de demonstração. As credenciais dessa conta ficam somente no arquivo local output/acesso-demonstracao.json, ignorado pelo Git.

## Verificações realizadas

- npm run check aprovado.
- npm run build aprovado localmente e no Vercel com preset Next.js.
- 24 testes de API aprovados localmente e repetidos com sucesso no endereço público: sessão, campos obrigatórios, dois CRUDs, leitura após gravação, exclusão, origem externa e acesso cruzado por ID.
- 6 verificações diretas no Parse aprovadas: versão do Cloud Code, dono/ACL privada forçados, outra conta recusada, situação inválida recusada, referência protegida e pedido de recuperação aceito.
- Cadastro adicional com conta fictícia descartável aprovado, incluindo sessão automática. A conta temporária foi removida após a verificação.
- Navegador: login público, escritório, criação de processo, persistência ao recarregar e tela de providências conferidos. O processo criado no teste foi removido posteriormente por API, após o diálogo do navegador ficar indisponível para controle.
- PDF de oito páginas renderizado e revisado, com requisitos, responsáveis e pendências.

Os testes criam e removem seus próprios registros. Os dois registros iniciais por classe foram preservados. Relatórios JSON locais ficam em output/ e não são publicados por conter contexto de execução.

## Configuração de publicação

A importação Git da organização privada exigiu plano Pro no painel. A alternativa adotada foi envio direto pelo Vercel CLI na conta atlasaqui. Nenhuma cópia pessoal do repositório foi criada e nenhum plano pago foi contratado. O projeto publicado é caderno-ambar-pi3, independente do site Python antigo.

A primeira publicação usou o preset Other e retornou 404 nas rotas da API. O preset foi corrigido para Next.js, o Node para 22.x e frontend/vercel.json documenta a configuração. Após republicar, os 24 testes passaram no endereço público.

Somente BACK4APP_SERVER_URL, BACK4APP_APP_ID e BACK4APP_REST_KEY foram cadastrados como segredos de produção. A Master Key não foi enviada ao Vercel. .env.local está ignorado pelo Git e pelo envio do deploy.

## O que não foi comprovado ou concluído

- Recebimento da recuperação e redefinição completa com uma caixa de e-mail real.
- Gravação com áudio e publicação do vídeo no YouTube. O roteiro está em docs/ROTEIRO-VIDEO.md.
- Revisão/merge do PR pela equipe, envio individual no Teams e apresentação presencial.
- Uso profissional com processos reais: esta versão acadêmica não integra DataJud, carteira compartilhada, cálculo de prazos ou homologação jurídica.
