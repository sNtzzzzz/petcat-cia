# Revisão local — 07/12/2026

Base `fe33cfe` (`origin/feature/admin-local-prototype`). Checkout isolado na branch `fix/admin-usability-cart-review`. Nenhuma publicação, push ou merge na main.

## Executado

Playwright CLI com Edge real em modo headless, servidor Vite em `http://127.0.0.1:5179`, dados fictícios e sessões de navegador isoladas. Desktop 1440×900 e celular simulado 375×812.

| Fluxo | Resultado |
| --- | --- |
| Criar, editar preço e recarregar cadastro | Passou |
| PNG local, prévia e imagem após reload | Passou |
| Tipo de upload inválido e preço com mais de duas casas | Erros apresentados; dados válidos preservados |
| Falha simulada de localStorage | Erro apresentado; nenhum falso sucesso nem seleção de ID inexistente |
| Salvar e toast | Texto solicitado, check, topo centralizado, sem deslocar editor; desaparece automaticamente |
| Interruptores de tema/visibilidade com rascunho | Preservam os campos; visibilidade só persiste após salvar |
| Tema claro/escuro após reload | Passou nos dois temas em desktop e celular simulado |
| Dois itens, ocultar um | Mantém outro, corrige subtotal e explica ajuste |
| Dois itens, zerar um | Carrinho e checkout funcionam com o restante |
| Dois itens, excluir um | Cancelar mantém produto; confirmar mantém outro no carrinho/checkout |
| Aumentar quantidade/adicionar repetidamente | Respeita estoque no detalhe e no carrinho |
| Estoque cai de 4 para 2 | Quantidade e subtotal corrigidos; persistem após reload |
| Último item indisponível | Checkout mostra estado vazio sem tela branca |
| Estoque/visibilidade em outra aba | Carrinho, catálogo, detalhe e checkout abertos atualizados |
| Filtro Sem estoque | Distingue da visibilidade, inclusive produto visível com estoque zero |
| Loja: espécie, categoria, ordenação e busca | Gatos → Ração, preços crescentes e estado sem resultados passaram |
| Editar imagem existente | Recorte original preservado após salvar |
| Novo produto/seleção em 375px | Rola e move foco ao título do editor |
| Overflow horizontal | Ausente no painel em 375/768/1440px e checkout em 375px |
| Teclado e movimento reduzido | Interruptor via Espaço; transições desativadas sob preferência reduzida |
| Console na sessão principal | Zero erros e avisos; apenas mensagens informativas do React/Edge |
| Typecheck e build | Passaram |

Revisão visual por screenshots dos dois temas em desktop/mobile, carrinho e checkout. Pares medidos no navegador: texto/superfície, secundário/superfície, destaque/superfície, aviso, sucesso, erro e Salvar. Menor contraste claro: 6,13:1; escuro: 7,58:1. Estados de foco e controles revisados visualmente; isso não constitui auditoria integral de acessibilidade.

## Reprodução

1. `npm ci` e `npm run dev -- --port 5179`.
2. Abrir uma sessão exclusiva: `playwright-cli -s=petcat-review open http://127.0.0.1:5179/#/admin-demo --browser msedge`.
3. Em uma sessão exclusiva de teste, começar com armazenamento limpo e recarregar; os roteiros criam QA Pet A e QA Pet B fictícios.
4. PowerShell: `playwright-cli -s=petcat-review run-code ((Get-Content -Raw scripts/review-browser.pw.js).Trim().TrimEnd(';'))`.
5. Na sequência, executar da mesma forma `scripts/review-extended.pw.js`.
6. Exclusão foi testada separadamente pela UI, cancelando e confirmando o diálogo nativo com `dialog-dismiss` e `dialog-accept`.

Screenshots e logs ficam em `.playwright-cli/` (ignorada pelo Git), incluindo `admin-dark-final.png`, `admin-light-final.png`, versões mobile, `cart-reviewed.png` e `checkout-mobile.png`.

## Problemas corrigidos

- Referências não nulas a produtos removidos do catálogo causavam falhas de renderização em carrinho/checkout.
- Quantidades ignoravam estoque; a reconciliação cobre carregamento, edição, adição e desfazer.
- Cadastro selecionava novo ID mesmo após falha de gravação.
- Preço vazio e casas decimais extras podiam passar pela conversão numérica.
- Editar um produto substituía o recorte original por uma imagem inteira.
- Estilos genéricos de botão sobrepunham Salvar, Excluir e interruptores; o seletor foi corrigido.
- URL da imagem não podia substituir arquivo local selecionado; agora pode.

## Limites e pendências de produção

- Não testado em aparelho físico, Safari/Firefox, leitor de tela real ou backend: esta demo não tem backend.
- Chrome não estava instalado no caminho esperado do CLI; verificações executadas no Edge.
- Não foi possível comparar a posição com o print original mencionado na solicitação, ausente neste chat; o interruptor está imediatamente antes do ID em desktop e quebra a linha do ID no celular.
- Autenticação, autorização no servidor, banco, uploads seguros, estoque concorrente e sincronização entre dispositivos permanecem pendentes. A caixa de ciência não é login.
- Sem pagamentos, pedidos ou dados reais. Nenhuma validação de produção/publicação foi feita; não publicar esta rota como painel operacional.

## Complemento: tema em toda a loja

Implementação sobre o commit local `0576c47`, na mesma branch isolada. `ThemeProvider` compartilha estado entre loja e painel. A preferência `petcat.theme` é aplicada antes da primeira pintura e migra o antigo `petcat.admin-theme`; padrão claro. O interruptor fica visível no header mobile sem abrir o menu e também no aviso inicial do painel. Tema entre abas sincronizado. Fotos mantêm os mesmos recursos e não recebem filtros de inversão.

Playwright CLI/Edge pelo Vite: `scripts/review-theme.pw.js` concluiu **102 verificações**, sem erro JavaScript na rodada final:

- Home, catálogo, detalhe, carrinho com item, checkout e painel: claro/escuro, 1440/375 px, controle visível, estado compartilhado e ausência de overflow.
- Preferência após recarregar nos dois temas e larguras; acesso direto e migração da preferência antiga testados separadamente.
- Menu mobile, Espaço/Enter no interruptor, sincronização entre abas e preservação dos rascunhos.
- Conta/formulários, serviços/calendário, sobre, contato, informações legais e rota inexistente revisados em tema escuro no celular.
- Cabeçalho, rodapé, cards, resumo, seleções, filtros, campos, avisos, estados vazios e foco adaptados por tokens. Sem substituição de fotografias.

Contraste medido nos tokens públicos no navegador: texto/superfície, texto secundário/fundos, ação/botão. Menor relação de texto: **5,03:1 no claro**, **6,74:1 no escuro**. Bordas dos campos: **3,51:1 / 4,14:1**. Estas medições não substituem uma auditoria integral de acessibilidade.

Capturas em `.playwright-cli/theme-*.png` para as seis rotas principais nos dois temas/larguras. Uma tentativa de captura expirou; a rodada final com animações desativadas apenas para screenshots concluiu. A interface foi testada também com movimento normal.

## Complemento: movimento do painel

- Visibilidade sem transição no contêiner, bolinha ou olho; `transform: none` durante active e hover, sem pulinho. Estado horizontal final confirmado imediatamente.
- Seletor de tema conserva a transição da bolinha; preferência por movimento reduzido desativa suas transições.
- Toast de sucesso entra e sai por opacidade/deslocamento de 180 ms. Amostras de frames confirmaram saída gradual antes de remover o texto.
- Uma única mensagem em `role=status`, sem bloquear cliques ou alterar a posição do editor no documento. Remoção final após a animação.
- Com movimento reduzido: exibição e remoção efetivas sem transição.
- Falha de gravação continua impedindo sucesso e preservando o formulário; regressão coberta pelo roteiro estendido.

Os 23 checks do roteiro principal e os 16 do estendido foram repetidos após estas alterações e passaram. Verificação adicional: interruptor de visibilidade por teclado mantém foco visível, muda estado e não se desloca durante Espaço pressionado; amostras da entrada do toast também registraram opacidade intermediária. Typecheck e build passaram novamente.

Reprodução adicional: na sessão isolada, `playwright-cli -s=petcat-review run-code ((Get-Content -Raw scripts/review-theme.pw.js).Trim().TrimEnd(';'))`. Executar com servidor em 5179. Limitações anteriores de aparelho físico, leitores de tela e outros navegadores permanecem. Nada foi publicado.

## Complemento: fundos transparentes dos assets

Base local `08db6c2`, mesma branch. Inventário completo em `DESIGN.md`. Originais preservados no Git e em disco, sem alterar imagens de usuário.

### Produção e fidelidade

1. Inventário das referências reais; as 30 variantes usam duas pranchas. Logo mais recente e hero já possuíam alfa. A placa da logo era CSS.
2. Tentativa de removedor dedicado do Canva: dois originais importados na biblioteca; remoção indisponível por exigir plano pago. Nenhum design criado ou publicado.
3. Editor integrado `image_gen`, modo transparente, em cada prancha. Instruções: remover só o fundo externo, manter canvas 1536×1024, posições, rótulos e detalhes claros; não redesenhar, recolorir ou rearranjar. O editor alterou texturas RGB, por isso **seu primeiro plano não foi utilizado**.
4. `scripts/extract-original-alpha.ps1` usa somente o alfa do editor como apoio ao recorte. Copia RGB exclusivamente do original e refina áreas neutras externas por conectividade. Protege superfícies claras apoiadas na máscara; nenhuma remoção global de branco. Script de preparação Windows, sem dependência extra no site.
5. Saídas locais: `public/images/products-alpha.png` e `public/images/catalogo-extra-alpha.png`. Mesmos enquadramentos e dimensões. A logo mantém o raster original: a apresentação escura reaproveita exatamente seu alfa em dourado, sem placa clara, filtro ou traçado novo.

Máscaras do editor preservadas fora do site, sem referência em runtime.Prompt aplicado às duas máscaras (com a lista dos cinco produtos ou seis grupos de cada prancha): “Background-extraction; remove only external white studio background and floor shadow to actual alpha; retain exact original 1536×1024 canvas, positions, sizes, typography, foreground RGB, white/cream packaging, feather fibers and bristles; no crop, redraw, relighting, recoloring or rearrangement.” O processamento local é necessário justamente para não consumir as alterações RGB produzidas pelo editor.

### Testes de imagem e interface

`scripts/review-assets.pw.js`: **46 verificações passaram** com Edge real/Playwright CLI pelo Vite, temas claro/escuro e 1440/375 px:

- Prancha principal: 940.148 pixels de fundo transparentes, 626.495 opacos; **zero pixels RGB opacos diferentes do original**.
- Prancha extra: 1.134.341 transparentes, 434.114 opacos; **zero pixels RGB opacos diferentes do original**.
- Pontos brancos/claros do shampoo, rótulos, cerâmica, cama e lata mantêm alfa 255. Detalhes foram conferidos também visualmente sobre fundo escuro.
- 30 produtos/variantes apontam para os recursos com alfa; detalhe, home, categorias, marcas e preview/miniaturas do painel revisados.
- Header/footer, Sobre e carregamento compartilham a logo transparente atual. Hero recortado existente preservado.
- Registros antigos locais usam alfa sem serem regravados; upload data URL continua intacto, sem filtro.
- Capturas `.playwright-cli/assets-*.png`; sem overflow nas larguras testadas e sem erro JavaScript.
- Adição do shampoo pelo detalhe, imagem no carrinho e resumo do checkout testados após a troca. Typecheck e build passaram. `git diff` confirmou que todos os rasters originais e o favicon permanecem sem alteração.

Limites: a identidade RGB opaca foi verificada integralmente por comparação automática; os microcontornos semitransparentes foram inspecionados visualmente, sem conferência manual de cada pixel. Fotos oficiais ainda devem substituir os produtos ilustrativos. Aparelho físico e navegadores além do Edge não testados. Nada enviado ao GitHub ou hospedagem.

## Regressão do catálogo e do painel local

Para repetir em um checkout de teste com Node e Edge instalados, execute `npm ci`, `npm install --no-save --package-lock=false playwright-core@1.66.1`, `npm run typecheck`, `npm run build` e `npm run preview`. Em outro terminal, execute `node scripts/review.mjs`. O argumento opcional é a URL local do preview com o caminho da aplicação e a barra final. Para Chrome instalado, use a variável de ambiente `BROWSER_CHANNEL=chrome`.

O teste cria um contexto isolado e usa dados fictícios. Cobre cadastro, edição, exclusão, imagens, conflito de rascunho, armazenamento ilegível ou cheio, busca, filtros, salto por teclado, estoque, sincronização entre abas, desfazer, entrega e retirada. A finalização deve permanecer bloqueada.

O catálogo e o carrinho continuam locais por navegador e origem. A sincronização entre abas não garante gravações simultâneas atômicas. A restauração descarta as alterações locais. Não use dados pessoais. Antes de operar, são necessários autenticação, autorização e validação no servidor, persistência de catálogo e imagens, estoque transacional e regras aprovadas para entrega, retirada e pagamento.

## Privacidade e ajuda

O roteiro de regressão também testa acesso pelo rodapé, cancelamento da limpeza, remoção separada do carrinho e das preferências, preservação do catálogo, bloqueio inicial de imagens externas, permissão, revogação e ausência de referência na requisição simulada. O navegador intercepta a imagem de teste sem consultar servidor externo. O build deve incluir a CSP e o fluxo não deve disparar eventos de violação.

Na revisão manual, percorra as seis opções de ajuda e políticas nos dois temas. Confira quebra de linhas, foco de teclado, controles de conta somente para leitura e ausência de atalhos para contatos não confirmados. Veja também o [checklist de lançamento](LANCAMENTO.md).
