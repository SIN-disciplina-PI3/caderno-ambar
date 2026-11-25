# Integração local do escritório

Esta versão Next.js usa o backend Python/FastAPI da cópia irmã caderno-ambar-github e SQLite persistente. O painel /painel continua disponível para treino. A carteira autenticada está em /escritorio.

## Iniciar

1. No projeto Python, configure AMBAR_PORT=8095, AMBAR_ORIGIN=http://127.0.0.1:8095 e AMBAR_DB com o caminho absoluto do arquivo SQLite desejado. Inicie backend/aplicacao.py com o Python do ambiente virtual.
2. No diretório frontend deste clone, execute npm ci, configure AMBAR_BACKEND_URL=http://127.0.0.1:8095, e execute npm run dev. Para habilitar os casos fictícios localmente, configure NEXT_PUBLIC_AMBAR_DEMO=1 antes de iniciar ou compilar.
3. Abra /escritorio e crie uma conta para o escritório. Use somente informações fictícias no ambiente de teste.

## O que testar

Crie um caso fictício, consulte, simule uma atualização e consulte de novo. A linha do tempo reúne consultas e registros do escritório. O relatório pode ser filtrado por data e salvo como PDF pelo navegador. O campo de responsável na carteira indica a pessoa atribuída ao caso. Eventos antigos sem autor registrado podem aparecer sem atribuição.

A recuperação usa a caixa de e-mail local durante desenvolvimento. Em produção, configure SMTP, HTTPS, banco persistente e o endereço público do backend. O Next.js deve acessar o backend pelo endereço configurado no servidor. Não use contas ou casos reais na base de auditoria.

## Preparar o backend para a linha do tempo

Use como referência o repositório [atlasaqui/caderno-ambar](https://github.com/atlasaqui/caderno-ambar), revisão 9f6bf4c624109f0ed226d51faddc0f3f560e0950. No checkout Python, execute git apply --ignore-space-change CAMINHO/backend-historico.patch para incluir as ações por caso no endpoint de detalhe. O patch valida o acesso ao caso antes de consultar seu histórico. A aplicação também exibe versões e conferências quando o backend não inclui o campo adicional de ações.

Esta branch reúne as contribuições da equipe para revisão. A implantação depende de um backend acessível pelo Next.js com banco persistente.
