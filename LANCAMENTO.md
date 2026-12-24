# Antes de abrir a loja virtual

Esta revisão descreve a demonstração. Não autoriza vendas nem certifica conformidade. Vieira e a assessoria jurídica devem revisar os textos e aprovar os fluxos antes de qualquer operação.

## Implementado no protótipo

- [x] O rodapé reúne termos, privacidade, cookies, devoluções, entrega e atendimento. Não há pedidos, reservas, autenticação ou pagamentos. Contatos provisórios não são acionados pela interface. Os campos de conta são exemplos fixos.
- [x] O código da aplicação não configura cookies, analytics ou publicidade. A permissão para imagens externas começa desligada, é reversível e só dura na memória da página. A hospedagem e terceiros podem registrar dados técnicos. [Guia de cookies da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais)
- [x] Textos de produtos são renderizados pelo React sem injeção de HTML. A aplicação verifica URLs, bloqueia credenciais embutidas e só permite imagens locais, uploads rasterizados em formatos aceitos ou HTTPS com permissão. O seletor verifica tipo declarado, assinatura de arquivo, limite de 500 KB, decodificação e dimensões. Não há sanitização de metadados. Não use imagens privadas.
- [x] O HTML do build solicita ausência de referência e usa CSP por meta. Scripts e conexões de aplicação ficam na origem, sem execução de scripts inline. Formulários não podem enviar dados por navegação. Imagens HTTPS são permitidas pela CSP, com escolha controlada pelo React. A política não equivale a cabeçalhos do servidor nem impede enquadramento por terceiros. [MDN sobre CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy)

### Inventário verificável

| Chave | Finalidade e duração | Como remover |
| --- | --- | --- |
| `pet-cat-cia:cart:v1` | IDs e quantidades em localStorage, sem expiração programada | Limpar carrinho |
| `petcat.theme` e `petcat.admin-theme` | Tema em localStorage, segunda chave antiga somente lida, sem expiração programada | Restaurar preferências |
| `pet-cat-cia:intro:v2` | Marca de apresentação em sessionStorage durante a sessão da aba | Restaurar preferências ou encerrar a sessão |
| `petcat.admin-demo.products.v1` | Produtos, disponibilidade, URLs e fotos locais em localStorage, sem expiração programada | Restaurar catálogo no painel com confirmação |

Os dados persistentes ficam acessíveis a scripts da mesma origem, inclusive outros projetos hospedados na mesma origem. A limpeza pelo navegador pode afetar todos eles. Buscas e filtros podem permanecer no histórico. Não guardar segredos, credenciais ou dados de clientes nesses mecanismos.

## Pendências de Vieira e da assessoria

- [ ] **Identificação e atendimento.** Confirmar nome empresarial, CPF ou CNPJ aplicável, endereços físico e eletrônico, telefone, horários e canais oficiais. Implementar atendimento eletrônico, confirmação imediata das demandas e resposta no prazo regulamentar. [Decreto 7.962, arts. 2º e 4º](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm)
- [ ] **Oferta e contratação.** Aprovar imagens e licenças, descrições, riscos, disponibilidade, preços, descontos, formas de pagamento, taxas e restrições. Informar antes da contratação região, frete, total, prazo, retirada e eventuais limites. Permitir revisão, correção, confirmação imediata e acesso ao contrato. [CDC, arts. 6º, 30 e 31](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) e [Decreto 7.962, arts. 2º, 4º e 6º](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm)
- [ ] **Direitos do consumidor.** Definir atendimento para vícios e trocas comerciais separadamente. Quando aplicável, garantir arrependimento em 7 dias da assinatura ou recebimento do produto ou serviço. Implementar solicitação pelo mesmo meio da contratação, protocolo imediato, logística sem ônus, devolução dos valores com atualização e comunicação à instituição financeira. [CDC, arts. 18, 26 e 49](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) e [Decreto 7.962, art. 5º](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm)
- [ ] **Dados pessoais.** Identificar controlador, operadores, encarregado quando aplicável e canal de direitos. Mapear cada finalidade, base legal, dado mínimo, compartilhamento, transferência internacional, retenção e descarte, incluindo logs da hospedagem. Documentar procedimentos de identificação, acesso, correção, oposição, portabilidade, revogação e eliminação quando cabíveis. [LGPD, arts. 6º a 10, 15 a 19, 33, 37 e 41](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) e [ANPD sobre direitos](https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares)
- [ ] **Serviços opcionais.** Antes de integrar pixels ou métricas, auditar terceiros e cookies, definir base legal e atualizar avisos. Para consentimento, bloquear antes da escolha, oferecer recusa equivalente, registrar a decisão e permitir revogação. [ANPD sobre cookies](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais)

## Pendências de engenharia

- [ ] **Infraestrutura.** Isolar origens de teste e produção, exigir TLS e configurar no servidor HSTS, CSP com frame-ancestors, nosniff, política de referência e Permissions-Policy mínima. Verificar respostas reais. Não supor suporte a cabeçalhos personalizados no Pages. [OWASP ASVS V3, V12 e V13](https://cheatsheetseries.owasp.org/IndexASVS.html)
- [ ] **Entrada e acesso.** Inventariar rotas públicas e administrativas, APIs, webhooks e uploads. Autenticar no servidor, exigir MFA administrativo, RBAC com privilégio mínimo, negar por padrão e autorizar cada objeto e operação. Revalidar preços, estoque e limites no servidor. Aplicar validação por esquema, consultas parametrizadas, codificação de saída e limites de requisições. [OWASP ASVS V1, V2, V4, V6 e V8](https://cheatsheetseries.owasp.org/IndexASVS.html)
- [ ] **Sessão.** Cookies de sessão HttpOnly, Secure e SameSite adequado, rotação, expiração, invalidação no logout e defesa CSRF. Não armazenar tokens no navegador em localStorage. [OWASP ASVS V3 e V7](https://cheatsheetseries.owasp.org/IndexASVS.html)
- [ ] **Arquivos.** Validar assinatura, tamanho e dimensões antes do processamento no servidor. Reprocessar imagens, remover metadados, controlar acesso e armazenar fora de diretórios executáveis. Evitar busca arbitrária de URLs pelo servidor. [OWASP ASVS V5](https://cheatsheetseries.owasp.org/IndexASVS.html)
- [ ] **Operação.** Monitorar dependências e corrigir alertas, revisar segredos, registrar eventos sem dados sensíveis, testar backups e recuperação, definir responsáveis e simular resposta a incidentes. Avaliar comunicações à ANPD e aos titulares conforme risco e regulamentação vigente. [LGPD, arts. 46 a 49](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm), [guia de segurança da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-sobre-seguranca-da-informacao-para-agentes-de-tratamento-de-pequeno-porte) e [OWASP ASVS V13 e V16](https://cheatsheetseries.owasp.org/IndexASVS.html)

## Material educativo

Vídeos selecionados por título e descrição, sem revisão integral. As referências normativas acima orientam a validação.

- [TV Procon-SP — arrependimento e informação](https://www.youtube.com/watch?v=apCvJQrQJio)
- [Guia da ANPD sobre cookies — Laís Rodrigues](https://www.youtube.com/watch?v=Qo0CQOA-zV4)
- [OWASP Foundation — Application Security Verification Standard](https://www.youtube.com/watch?v=BnP2vls88fw)
