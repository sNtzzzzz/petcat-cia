# Painel administrativo local — protótipo

Branch: `feature/admin-local-prototype`

## Acesso

Executar `npm install` e `npm run dev`. Abrir `/#/admin-demo`.

⚠️ **Não há controle de acesso real nesta versão**. A caixa de ciência é apenas aviso, não autenticação. Não publicar este painel para operação real. Não há credenciais, banco remoto, sincronização entre máquinas nem servidor para proteger operações.

## O que faz

- Visualizar, pesquisar, criar, editar, ocultar, excluir e restaurar produtos fictícios.
- Editar nome, marca, categoria, espécies, preço, tamanho, descrição, imagem e estoque demonstrativo.
- Guardar os dados em `localStorage`, apenas no navegador usado para testar.
- Catálogo e carrinho consultam os produtos locais quando acessados no mesmo navegador.
- Imagens aceitam URL HTTPS ou arquivo JPG/PNG/WebP até 500 KB. Arquivos locais viram data URLs e podem esgotar o limite de espaço do navegador.
- Limpar os dados do navegador apaga as alterações.

## Segurança — etapa obrigatória antes de publicar

1. Autenticação em backend confiável (identidade verificada e sessões seguras).
2. Autorização por papéis (admin/funcionário), verificada **em todas as rotas da API**, não apenas no React.
3. Senhas com hash seguro, MFA para administradores, rate limiting e revogação de sessão.
4. Banco de dados com validação no servidor e backups.
5. Uploads com validação server-side, limites de tamanho/tipo e armazenamento apropriado.
6. Proteções contra CSRF conforme arquitetura de sessão, XSS, injeções e abuso; logs de auditoria.
7. Somente após esses passos, substituir o localStorage por chamadas de API autenticadas.
8. Não armazenar dados sensíveis de clientes ou pagamentos no frontend.

O workflow da branch `main` publica o site existente; **não mesclar essa branch** antes da revisão de segurança e aprovação.
