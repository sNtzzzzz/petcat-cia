import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LegalLinks, topics } from "../components/LegalLinks";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";
import "./legal.css";

function Preferences() {
  const { clearCart, count } = useCart();
  const { resetPreferences, remoteImages, setRemoteImages } = useTheme();
  const [feedback, setFeedback] = useState("");
  function clear(cart: boolean) {
    if (
      !window.confirm(
        cart
          ? "Apagar todos os itens do carrinho neste navegador?"
          : "Restaurar o tema claro, reativar a apresentação nesta aba e bloquear imagens externas nesta página?",
      )
    )
      return;
    const ok = cart ? clearCart() : resetPreferences();
    setFeedback(
      ok
        ? cart
          ? "Carrinho apagado."
          : "Preferências restauradas."
        : "Não foi possível concluir. Confira as permissões de armazenamento do navegador.",
    );
  }
  return (
    <>
      <h2>Cookies e armazenamento</h2>
      <p>
        O código da demonstração não define cookies nem integra publicidade,
        analytics ou outros rastreadores opcionais. A hospedagem, o navegador e
        sites externos podem ter práticas próprias. Você pode conferir os
        cookies nas configurações do navegador.
      </p>
      <p>
        Os controles abaixo afetam apenas esta demonstração. O catálogo do
        painel e as imagens salvas nele serão mantidos. Apagar todos os dados do
        site pelo navegador também pode remover o catálogo.
      </p>
      <div className="privacy-controls">
        <h2>Imagens de outros sites</h2>
        <p>
          Por padrão, só mostramos imagens locais. Se permitir, o navegador
          poderá consultar os endereços HTTPS cadastrados no painel, revelar seu
          IP e usar cookies conforme as regras de cada servidor e do navegador.
          A permissão vale nesta aba até recarregar. Bloquear impede novas
          consultas, sem desfazer as anteriores.
        </p>
        <div role="group" aria-label="Imagens externas">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={remoteImages === value}
              onClick={() => {
                setRemoteImages(value);
                setFeedback(
                  value
                    ? "Imagens externas permitidas nesta aba."
                    : "Imagens externas bloqueadas.",
                );
              }}
            >
              {value ? "Permitir" : "Bloquear"}
            </button>
          ))}
        </div>
        <h2>Carrinho e preferências</h2>
        <p>
          {count} {count === 1 ? "item" : "itens"} no carrinho. A limpeza do
          carrinho e do tema vale para as abas desta origem. A apresentação e as
          imagens externas são controladas nesta aba.
        </p>
        <div>
          <button onClick={() => clear(true)}>Limpar carrinho</button>
          <button onClick={() => clear(false)}>Restaurar preferências</button>
        </div>
        <p role="status">{feedback}</p>
      </div>
    </>
  );
}

const pages = {
  ajuda: (
    <>
      <h2>Posso comprar ou marcar um horário?</h2>
      <p>
        Você pode testar o carrinho e comparar entrega e retirada. Nenhuma
        escolha gera pedido, cobrança ou reserva. A área de conta usa exemplos
        fixos.
      </p>
      <h2>Onde fica a loja?</h2>
      <p>
        O projeto indica São Bernardo do Campo, SP. Endereço completo, horários
        e pontos de retirada aguardam confirmação.
      </p>
      <h2>Como falar com a equipe?</h2>
      <p>
        A loja ainda precisa confirmar os canais de atendimento e privacidade.
        Não envie documentos, senhas ou pagamentos a contatos provisórios. Esta
        prévia não recebe solicitações.
      </p>
      <h2>Por que uma imagem está bloqueada?</h2>
      <p>
        Fotos de outros sites ficam desligadas por padrão. Você pode mudar isso
        em <Link to="/legal?tipo=cookies">Cookies e preferências</Link>.
      </p>
    </>
  ),
  termos: (
    <>
      <h2>O que você pode experimentar</h2>
      <p>
        Explore o catálogo, simule quantidades e conheça os serviços. Produtos,
        preços, disponibilidade e condições são exemplos. Não há contratação,
        conta real, pagamento ou confirmação de agenda.
      </p>
      <h2>Cuidados ao testar</h2>
      <p>
        Use apenas conteúdo fictício. Não informe dados pessoais nas buscas ou
        no painel. Não envie imagens de terceiros sem autorização. O painel é
        local e não exige autenticação. Outras pessoas com acesso ao mesmo
        perfil do navegador podem consultar ou alterar seu conteúdo.
      </p>
      <h2>Imagens, marcas e textos</h2>
      <p>
        A exibição nesta prévia não concede licença para copiar ou redistribuir
        materiais. As permissões de uso precisam ser verificadas antes da
        publicação.
      </p>
    </>
  ),
  privacidade: (
    <>
      <h2>O que permanece no navegador</h2>
      <p>
        O armazenamento local (localStorage) guarda identificadores e
        quantidades do carrinho, o tema escolhido e, quando editado, o catálogo
        demonstrativo com dados de produtos, URLs e fotos. Uma preferência
        antiga de tema também pode ser lida. Não há vencimento programado. Os
        registros podem ser substituídos, removidos ou descartados pelo
        navegador.
      </p>
      <p>
        O armazenamento da sessão (sessionStorage) marca a apresentação inicial
        como vista na aba. A permissão para imagens externas fica apenas na
        memória da página.{" "}
        <Link to="/legal?tipo=cookies">
          Gerencie suas preferências e o carrinho
        </Link>
        . Para descartar edições do catálogo, use a restauração com confirmação
        no painel.
      </p>
      <h2>Navegação e serviços externos</h2>
      <p>
        Buscas e filtros aparecem no endereço e podem ficar no histórico ou em
        links compartilhados. Não inclua dados pessoais. A hospedagem pode
        registrar IP, horário e dados técnicos. As imagens originais e fontes
        vêm do próprio projeto. Links de referência levam a outros sites quando
        abertos. Imagens HTTPS adicionadas ao catálogo dependem da sua escolha.
      </p>
      <h2>Seus direitos</h2>
      <p>
        Conforme a LGPD, você pode solicitar confirmação de tratamento, acesso,
        correção e informações sobre compartilhamento. Quando aplicável, pode
        pedir eliminação, anonimização, bloqueio ou portabilidade e revogar o
        consentimento. Há hipóteses legais de conservação.
      </p>
      <p>
        Antes da operação, a loja deve identificar o controlador e divulgar o
        canal de solicitações, finalidades, bases legais, destinatários e prazos
        de conservação.{" "}
        <a
          href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares"
          rel="noreferrer"
        >
          Consulte os direitos dos titulares na ANPD
        </a>
        .
      </p>
    </>
  ),
  trocas: (
    <>
      <h2>Arrependimento em compras a distância</h2>
      <p>
        Nas contratações fora do estabelecimento em que se aplica o art. 49 do
        Código de Defesa do Consumidor, o consumidor pode desistir em até{" "}
        <strong>7 dias</strong> a contar da assinatura ou do recebimento do
        produto ou serviço, conforme o caso. Os valores pagos devem ser
        devolvidos de imediato, com atualização monetária.
      </p>
      <p>
        No comércio eletrônico, o fornecedor deve permitir o pedido pelo mesmo
        meio da contratação, sem prejuízo de outros canais, e confirmar seu
        recebimento imediatamente. Guarde o comprovante. Esta demonstração não
        registra compras ou pedidos de devolução.
      </p>
      <h2>Produto com problema ou troca por preferência?</h2>
      <p>
        Os direitos legais em caso de vício são distintos do arrependimento.
        Trocas por preferência fora dessas hipóteses dependem das condições
        oferecidas pela loja. Canais, logística de retorno e procedimentos de
        reembolso aguardam validação.
      </p>
      <p>
        <a
          href="https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm#art49"
          rel="noreferrer"
        >
          Código de Defesa do Consumidor
        </a>{" "}
        ·{" "}
        <a
          href="https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm"
          rel="noreferrer"
        >
          Decreto do comércio eletrônico
        </a>
      </p>
    </>
  ),
  entrega: (
    <>
      <h2>Entrega no endereço</h2>
      <p>
        A escolha na finalização apenas muda o resumo da simulação. Não
        solicitamos endereço. Região atendida, frete, prazos, pedido mínimo e
        eventuais limites de peso aguardam definição.
      </p>
      <h2>Retirada na loja</h2>
      <p>
        A simulação não separa mercadoria. Local, horários, documentos
        necessários e aviso de disponibilidade precisam ser confirmados. Não se
        desloque com base nesta tela.
      </p>
      <h2>Antes de concluir uma compra real</h2>
      <p>
        A oferta deverá informar disponibilidade, custos adicionais, restrições
        e prazo de entrega ou retirada. O consumidor deverá poder revisar o
        total e corrigir erros antes de confirmar.
      </p>
    </>
  ),
  cookies: <Preferences />,
};
export function Legal() {
  const [params] = useSearchParams();
  const [key, title] =
    topics.find(([id]) => id === params.get("tipo")) ?? topics[0];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = title + " | Pet Cat & Cia";
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [key]);
  return (
    <div className="container page policies">
      <nav aria-label="Ajuda e políticas">
        <LegalLinks active={key} />
      </nav>
      <article>
        <span className="eyebrow">Pet Cat & Cia · Demonstração</span>
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        <p className="draft">
          Informações da prévia, sujeitas à validação da loja e à revisão
          jurídica. Ainda não há vendas.
        </p>
        {pages[key]}
        <Link className="text-link" to="/catalogo">
          Voltar ao catálogo
        </Link>
      </article>
    </div>
  );
}
