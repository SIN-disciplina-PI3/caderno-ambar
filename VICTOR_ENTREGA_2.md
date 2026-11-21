# Victor — entrega 2 — 18/11/2026

## Implementação

TanStack Query no painel para consulta HTTP, cache, atualização manual, cancelamento e estados de carregamento/erro/vazio. API Next de demonstração somente leitura com dois casos fictícios. Zustand para busca/filtro globais, com instância isolada por árvore React e sem persistir dados sensíveis. Layout integra os providers.

Next.js 14.2.35 apresentava alertas críticos na auditoria npm. Atualizado para 15.5.29; override PostCSS 8.5.33 elimina o alerta transitivo. npm install concluiu com zero vulnerabilidades reportadas em 18/11/2026. Isso não substitui uma revisão de segurança de produção.

Implementação e revisão realizadas com apoio de IA. Esta entrega não implementa o Back4App nem assume autoria dos arquivos dos colegas.

## Revisão do GitHub

main tinha 5 commits e PR #1 de Suellen estava aberto, sem conflitos com main e sem checks automatizados.

Bloqueio confirmado em cópia isolada do PR: frontend/features/processos/FormularioProcesso.tsx:14 usa RecordingState.FormEvent. tsc reporta TS2702. Correção indicada: importar type FormEvent de react e usar FormEvent<HTMLFormElement>. O PR não foi mesclado; preservar seus commits/autoria.

A lista /processos também ainda não oferece link para /processos/novo. O formulário apenas valida e escreve no console; não persiste no banco. Esses limites já constam nas evidências de Suellen. As próximas integrações devem tratar isso antes da entrega final.

## Pendências da equipe

Back4App, login/logout/recuperação, autorização, CRUD de processos/providências e entidades adicionais; integrar e validar as contribuições dos demais integrantes. A API desta entrega usa apenas dados fictícios. Vídeo, PDF e publicação da versão acadêmica permanecem pendentes.
## Validação concluída
- Build de produção Next.js 15.5.29 e verificação de tipos passaram.
- Navegação início/painel preservou busca CIV-001 e filtro A conferir.
- Busca inexistente, Limpar filtros, alternância vazio/exemplos e Atualizar exemplos funcionaram no navegador.
- npm install/auditoria: zero vulnerabilidades reportadas após as atualizações.

