# Divisão de arquivos e responsabilidades

| Pessoa | Front-end (obrigatório para todos) | Back-end/banco a realizar |
|---|---|---|
| Victor | frontend/app/layout.tsx, frontend/app/page.tsx, frontend/app/painel/, frontend/app/categorias/, frontend/components/layout/, frontend/lib/, frontend/stores/ | Configuração compartilhada, schema de categorias/etiquetas, revisão de permissões e integração geral |
| Luiz | frontend/app/entrar/, frontend/app/recuperar-senha/, frontend/app/redefinir-senha/, frontend/app/responsaveis/, frontend/features/auth/ | Autenticação Back4App, recuperação de senha e membros/responsáveis; validação de sessão e acesso |
| Suellen | frontend/app/processos/, frontend/app/movimentacoes/, frontend/features/processos/ | Schema, permissões, seeds e CRUD completo de processos; movimentações |
| Esther | frontend/app/providencias/, frontend/app/comentarios/, frontend/features/providencias/ | Schema, permissões, seeds e CRUD completo de providências; comentários |

Arquivos compartilhados: combinar mudanças de package.json, layout, providers, schema e permissões via PR; Victor integra sem assumir autoria do trabalho dos colegas.

## Contrato a alinhar antes da integração
Classes candidatas: Processo, Providencia, Categoria, Movimentacao, Comentario e membros baseados em _User. Nomes/campos finais precisam de revisão da equipe. Usar relações por IDs/pointers, responsáveis existentes e dados fictícios. Isolar dados por usuário/equipe com ACL/CLP; testar acesso indevido. Clientes nunca recebem master key.

CRUDs exigidos: processos e providências, incluindo exclusão real de dados de treino; arquivamento não é automaticamente exclusão. Exibição adicional por pessoa: categorias (Victor), responsáveis (Luiz), movimentações (Suellen), comentários (Esther). Confirmar essa interpretação com o professor.

TanStack Query: consultas e mutations com invalidação. Zustand: filtros/preferências globais, sem duplicar o cache de servidor. Não persistir senhas no navegador.
