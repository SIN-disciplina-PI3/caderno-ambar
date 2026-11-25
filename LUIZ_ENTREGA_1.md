# Luiz — primeira entrega de front-end

Implementação em 18/11/2026 com apoio de IA. Branch feat/luiz, commit 6608869, PR #3. Arquivos: frontend/app/entrar/page.tsx e entrar.module.css, app/cadastrar/page.tsx, app/recuperar-senha/page.tsx e app/redefinir-senha/page.tsx.

Implementado: quatro telas de acesso com formulários controlados por useState, navegação via next/link entre elas e estilo reaproveitando as classes globais do projeto, com CSS Module próprio para o que faltava. Validação de senha (mínimo de 8 caracteres e confirmação igual) em cadastro e redefinição. A tela de cadastro é um extra, fora de DIVISAO.md e REQUISITOS.md.

Verificado: npm run build e npm run check passaram. Testes manuais no navegador: formulário vazio ou e-mail inválido é bloqueado pelo navegador; senha curta e senhas diferentes mostram erro; dados válidos mostram aviso de que a integração virá depois; links entre entrar, cadastrar e recuperar senha funcionam.

Não implementado nesta entrega: integração com Back4App (login, logout, recuperação e redefinição reais, nenhum e-mail é enviado), tela de responsáveis, pasta features/auth, botão de logout, proteção de rotas e página de redefinição configurada no Back4App. Decidir com o grupo como o cadastro aberto se relaciona com equipes e permissões.

Revisão: pendente (aguardando colega no PR #3).