import { Link } from "react-router-dom";
import { MapPin, MessageCircle, PawPrint } from "lucide-react";
import { BrandImage } from "../components/Brand";

export function About() {
  return (
    <div className="container page">
      <div className="about-layout">
        <div>
          <span className="eyebrow">Pet Cat & Cia</span>
          <h1>
            Uma loja para quem
            <br />
            tem companhia em casa.
          </h1>
          <p>
            A Pet Cat & Cia é um pet shop em São Bernardo do Campo, SP. Esta é a
            primeira versão da sua experiência de compra online.
          </p>
          <p>
            O projeto desenvolvido pela SANTS Web Development reúne um catálogo
            de exemplo, carrinho e agenda demonstrativa para avaliação do
            cliente.
          </p>
          <div className="notice">
            <PawPrint aria-hidden="true" />
            <p>
              A história da loja, a equipe e os diferenciais oficiais serão
              adicionados após confirmação.
            </p>
          </div>
          <Link className="button" to="/catalogo">
            Conhecer os produtos
          </Link>
        </div>
        <BrandImage className="about-logo" />
      </div>
    </div>
  );
}
export function Contact() {
  return (
    <div className="container page">
      <div className="page-heading">
        <span className="eyebrow">Vamos conversar</span>
        <h1>Perto de você</h1>
        <p>
          Os canais oficiais da Pet Cat & Cia serão disponibilizados após
          confirmação.
        </p>
      </div>
      <div className="contact-grid">
        <section>
          <MessageCircle size={32} aria-hidden="true" />
          <h2>Atendimento</h2>
          <p>
            WhatsApp e Instagram aguardam confirmação. Não envie documentos,
            senhas ou pagamentos.
          </p>
          <Link className="text-link" to="/legal?tipo=ajuda">
            Dúvidas frequentes
          </Link>
        </section>
        <section>
          <MapPin size={32} aria-hidden="true" />
          <h2>Nossa localização</h2>
          <p>São Bernardo do Campo, SP.</p>
          <p>
            Endereço completo, horário de funcionamento e orientações de
            retirada a confirmar.
          </p>
        </section>
      </div>
      <Link className="text-link" to="/">
        Voltar ao início
      </Link>
    </div>
  );
}
export function NotFound() {
  return (
    <div className="container page empty-state">
      <PawPrint size={44} aria-hidden="true" />
      <h1>Essa página saiu para passear</h1>
      <p>Use o menu para voltar aos produtos e serviços.</p>
      <Link className="button" to="/">
        Voltar ao início
      </Link>
    </div>
  );
}
