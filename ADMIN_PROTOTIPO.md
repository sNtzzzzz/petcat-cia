# Painel administrativo local — protótipo

Base: `feature/admin-local-prototype`. Revisão local: `fix/admin-usability-cart-review`.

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

## Revisão de usabilidade e carrinho

- Salvar exibe confirmação verde no topo durante 3,5 segundos; erros continuam no formulário. Excluir exige confirmação.
- Visibilidade é um interruptor no cabeçalho do editor, antes do ID. Só é aplicada ao salvar.
- Tema claro/escuro é compartilhado entre loja e painel, inclusive no aviso inicial do painel. O interruptor fica no cabeçalho público (fora do menu mobile) e no topo do painel. Preferência em `petcat.theme`; a preferência antiga do painel é migrada automaticamente. O padrão continua claro.
- Disponíveis = visíveis com estoque; Ocultos = visibilidade desligada; Sem estoque = estoque zero, inclusive ocultos. Os grupos podem se sobrepor.
- Produtos antigos sem estoque definido conservam o limite demonstrativo de 99 unidades; cadastros novos começam em 1. Não representam estoque real.
- O carrinho reconcilia indisponibilidade e queda de estoque antes de renderizar, preserva itens válidos e informa o ajuste. Quantidades têm limite de estoque e teto de 99.
- Alterações do catálogo propagam para abas abertas no mesmo navegador/origem. Não há sincronização entre dispositivos, contas ou navegadores.
- No celular, selecionar um produto ou iniciar cadastro rola e leva o foco ao editor.
- Imagens têm prévia; editar produtos existentes preserva o recorte da imagem original.
- Visibilidade muda imediatamente, sem transições ou deslocamento vertical. O seletor de tema conserva sua animação.
- O toast de sucesso entra e sai em 180 ms, fora do fluxo do layout. Com movimento reduzido, aparece e desaparece sem animação. Falhas continuam com aviso de erro.

Resultados, reprodução e limitações da revisão: `TESTES.md`.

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
