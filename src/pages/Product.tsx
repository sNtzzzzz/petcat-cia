import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ShoppingBag, Info } from "lucide-react";
import { catalog } from "../services/catalog";
import { productLimit } from "../services/adminProducts";
import { money } from "../utils/format";
import { useCart } from "../context/CartContext";
import { ProductImage } from "../components/ProductImage";
import { Quantity } from "../components/Quantity";
import { ProductCard } from "../components/ProductCard";
import { useCatalogUpdates } from "../hooks/useCatalogUpdates";
export function Product() {
  useCatalogUpdates();
  const { id } = useParams();
  const p = catalog.byId(id ?? "");
  const [quantity, setQuantity] = useState(1);
  const { add, items } = useCart();
  useEffect(() => setQuantity(1), [id]);
  if (!p)
    return (
      <div className="container page empty-state">
        <h1>Produto não encontrado</h1>
        <p>Este item não faz parte do catálogo demonstrativo.</p>
        <Link className="button" to="/catalogo">
          Ver produtos
        </Link>
      </div>
    );
  const related = catalog
    .all()
    .filter((item) => item.id !== p.id)
    .slice(0, 4);
  const remaining =
    productLimit(p) - (items.find((i) => i.productId === p.id)?.quantity ?? 0);
  const amount = Math.min(quantity, Math.max(1, remaining));
  return (
    <div className="container page">
      <div className="breadcrumb">
        <Link to="/">Início</Link>
        <span>/</span>
        <Link to="/catalogo">Produtos</Link>
        <span>/</span>
        <span>{p.name}</span>
      </div>
      <div className="product-detail">
        <div className="detail-image">
          <span className="label">Imagem ilustrativa</span>
          <ProductImage product={p} />
        </div>
        <div className="detail-info">
          <span className="product-brand">{p.brand} · marca fictícia</span>
          <span className="eyebrow">{p.category}</span>
          <h1>{p.name}</h1>
          <span className="size-chip">{p.size}</span>
          <p>{p.description}</p>
          <dl className="product-attributes">
            {Object.entries(p.attributes).map(([key, value]) => (
              <div key={key}>
                <dt>
                  {
                    {
                      tipo: "Tipo",
                      idade: "Faixa etária",
                      porte: "Porte",
                      peso: "Peso da embalagem",
                    }[key]
                  }
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <strong className="detail-price">{money(p.priceCents)}</strong>
          <span className="muted">Preço demonstrativo · sem cobrança</span>
          <div className="detail-actions">
            {remaining > 0 ? (
              <>
                <Quantity
                  name={p.name}
                  value={amount}
                  max={remaining}
                  onChange={setQuantity}
                />
                <button className="button" onClick={() => add(p.id, amount)}>
                  <ShoppingBag size={19} aria-hidden="true" />
                  Adicionar ao carrinho
                </button>
              </>
            ) : (
              <p role="status">Quantidade máxima já no carrinho.</p>
            )}
          </div>
          <div className="notice">
            <Info size={20} aria-hidden="true" />
            <p>
              Estoque, entrega e informações técnicas ainda serão confirmados.
              Este produto não pode ser comprado nesta versão.
            </p>
          </div>
          <Link className="text-link" to="/carrinho">
            Ver meu carrinho
          </Link>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <h2>Mais itens para conhecer</h2>
            <Link to="/catalogo" className="text-link">
              Ver catálogo
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
