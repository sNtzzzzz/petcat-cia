import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { IconSwitch } from "../components/IconSwitch";
import { ThemeToggle } from "../components/ThemeToggle";
import { useTheme } from "../context/ThemeContext";
import { CatalogImage } from "../components/ProductImage";
import { Link } from "react-router-dom";
import { categoryConfig, speciesConfig } from "../config/catalog";
import {
  getDemoProducts,
  resetDemoProducts,
  saveDemoProducts,
} from "../services/adminProducts";
import type { EditableProduct } from "../services/adminProducts";
import type { Category, Species } from "../types";
import { money } from "../utils/format";
import "./admin-demo.css";

const empty = (): EditableProduct => ({
  id: "",
  slug: "",
  name: "",
  brand: "Marca demonstrativa",
  category: "Ração",
  species: ["cachorros"],
  attributes: {},
  priceCents: 0,
  salesRank: 999,
  description: "Produto de demonstração.",
  image: {
    src: import.meta.env.BASE_URL + "images/products-alpha.png",
    width: 1536,
    height: 1024,
  },
  size: "1 unidade",
  weightKg: null,
  isDemo: true,
  available: true,
  stock: 1,
});
const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
type Form = {
  name: string;
  brand: string;
  category: Category;
  species: Species[];
  price: string;
  size: string;
  description: string;
  imageSrc: string;
  available: boolean;
  stock: string;
};
function toForm(p: EditableProduct): Form {
  return {
    name: p.name,
    brand: p.brand,
    category: p.category,
    species: p.species,
    price: (p.priceCents / 100).toFixed(2).replace(".", ","),
    size: p.size,
    description: p.description,
    imageSrc: p.image.src,
    available: p.available !== false,
    stock: String(p.stock ?? 99),
  };
}
export function AdminDemo() {
  const [accepted, setAccepted] = useState(false);
  const [items, setItems] = useState<EditableProduct[]>(getDemoProducts);
  const [selected, setSelected] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(() => toForm(empty()));
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState<"hidden" | "visible" | "leaving">(
    "hidden",
  );
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastExitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editor = useRef<HTMLElement>(null);
  const editorTitle = useRef<HTMLHeadingElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const { dark } = useTheme();
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (toastExitTimer.current) clearTimeout(toastExitTimer.current);
    },
    [],
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todos");
  const chosen = selected ? items.find((p) => p.id === selected) : undefined;
  const filtered = items.filter(
    (p) =>
      p.name
        .toLocaleLowerCase("pt-BR")
        .includes(search.toLocaleLowerCase("pt-BR")) &&
      (filter === "todos" ||
        (filter === "ativos"
          ? p.available !== false && p.stock !== 0
          : filter === "ocultos"
            ? p.available === false
            : p.stock === 0)),
  );
  const active = items.filter(
    (p) => p.available !== false && p.stock !== 0,
  ).length;
  const hidden = items.filter((p) => p.available === false).length;
  const outOfStock = items.filter((p) => p.stock === 0).length;
  function persist(next: EditableProduct[], success: string) {
    if (!saveDemoProducts(next)) {
      setNotice(
        "Não foi possível gravar. O navegador pode ter atingido o limite de armazenamento.",
      );
      return false;
    }
    setItems(next);
    setNotice(success);
    return true;
  }
  function choose(p?: EditableProduct) {
    if (fileInput.current) fileInput.current.value = "";
    setSelected(p?.id ?? null);
    setForm(toForm(p ?? empty()));
    setNotice("");
    if (window.matchMedia("(max-width: 900px)").matches) {
      requestAnimationFrame(() => {
        editor.current?.scrollIntoView({ block: "start", behavior: "instant" });
        editorTitle.current?.focus({ preventScroll: true });
      });
    }
  }
  function hideSaved() {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    if (toastExitTimer.current) clearTimeout(toastExitTimer.current);
    setSaved("hidden");
  }
  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    hideSaved();
    const price = form.price.trim();
    const cents = Math.round(Number(price.replace(",", ".")) * 100);
    const stock = Number(form.stock);
    if (
      !form.name.trim() ||
      !/^\d+(?:[,.]\d{1,2})?$/.test(price) ||
      !Number.isSafeInteger(cents) ||
      cents < 0 ||
      !form.stock.trim() ||
      !Number.isSafeInteger(stock) ||
      stock < 0 ||
      form.species.length === 0
    ) {
      setNotice(
        "Confira nome, preço, estoque e selecione ao menos uma espécie.",
      );
      return;
    }
    const imageUrl = form.imageSrc.trim();
    if (
      !imageUrl ||
      !(
        imageUrl.startsWith(import.meta.env.BASE_URL) ||
        /^https:\/\//i.test(imageUrl) ||
        /^data:image\/(png|jpeg|webp);base64,/i.test(imageUrl)
      )
    ) {
      setNotice(
        "Imagem inválida. Use uma URL HTTPS ou escolha um arquivo de imagem.",
      );
      return;
    }
    const id =
      chosen?.id ??
      "demo-" + slugify(form.name) + "-" + Date.now().toString(36);
    const result: EditableProduct = {
      ...(chosen ?? empty()),
      id,
      slug: id,
      name: form.name.trim(),
      brand: form.brand.trim() || "Marca demonstrativa",
      category: form.category,
      species: form.species,
      priceCents: cents,
      size: form.size.trim() || "1 unidade",
      description: form.description.trim() || "Descrição demonstrativa.",
      image:
        chosen?.image.src === imageUrl
          ? chosen.image
          : { src: imageUrl, width: 800, height: 800 },
      available: form.available,
      stock,
      isDemo: true,
    };
    if (
      persist(
        chosen
          ? items.map((p) => (p.id === id ? result : p))
          : [...items, result],
        "",
      )
    ) {
      setSelected(id);
      setSaved("visible");
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setSaved("hidden");
        } else {
          setSaved("leaving");
          toastExitTimer.current = setTimeout(() => setSaved("hidden"), 200);
        }
      }, 3500);
    }
  }
  async function upload(file?: File) {
    if (!file) return;
    hideSaved();
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 500_000
    ) {
      setNotice("Escolha uma imagem JPG, PNG ou WebP de até 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      setForm((s) => ({ ...s, imageSrc: String(reader.result) }));
    reader.onerror = () => setNotice("Erro ao carregar a imagem.");
    reader.readAsDataURL(file);
  }
  function toggleSpecies(species: Species) {
    setForm((s) => ({
      ...s,
      species: s.species.includes(species)
        ? s.species.filter((v) => v !== species)
        : [...s.species, species],
    }));
  }
  if (!accepted)
    return (
      <main
        className="admin-demo admin-gate"
        data-theme={dark ? "dark" : "light"}
      >
        <div className="admin-gate-card">
          <div className="admin-gate-theme">
            <ThemeToggle />
          </div>
          <span className="admin-eyebrow">SANTS · Experiência interna</span>
          <h1>Painel administrativo — protótipo</h1>
          <p>
            Este painel não tem autenticação real. Qualquer pessoa com acesso à
            página consegue abrir a demonstração. Os dados são salvos somente no
            navegador atual, não nos servidores nem no GitHub.
          </p>
          <p>
            <strong>
              Não utilize informações reais, senhas, dados de clientes nem
              imagens confidenciais.
            </strong>
          </p>
          <label className="admin-check">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
            />{" "}
            Entendi que este painel não é seguro para produção.
          </label>
          <div className="admin-actions">
            <Link to="/" className="admin-secondary">
              Voltar à loja
            </Link>
            <button onClick={() => setAccepted(true)}>
              Explorar demonstração
            </button>
          </div>
        </div>
      </main>
    );
  return (
    <main className="admin-demo" data-theme={dark ? "dark" : "light"}>
      <div
        className={
          "admin-save-toast " + (saved === "visible" ? "is-visible" : "")
        }
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {saved !== "hidden" && (
          <span>
            <Check size={19} aria-hidden="true" />
            Produto salvo no catálogo
          </span>
        )}
      </div>
      <header className="admin-topbar">
        <div>
          <span className="admin-eyebrow">Pet Cat & Cia · SANTS</span>
          <h1>
            Gestão de produtos <small>DEMO</small>
          </h1>
        </div>
        <div className="admin-top-actions">
          <ThemeToggle />
          <Link className="admin-secondary" to="/">
            Ver loja
          </Link>
        </div>
      </header>
      <div className="admin-warning">
        <strong>Ambiente de demonstração.</strong> Sem login seguro, banco de
        dados ou sincronização entre dispositivos. Alterações locais não afetam
        o site publicado.
      </div>
      <section className="admin-stats" aria-label="Resumo">
        <article>
          <span>Produtos cadastrados</span>
          <strong>{items.length}</strong>
        </article>
        <article>
          <span>Disponíveis</span>
          <strong>{active}</strong>
        </article>
        <article>
          <span>Ocultos</span>
          <strong>{hidden}</strong>
        </article>
        <article>
          <span>Sem estoque (inclui ocultos)</span>
          <strong>{outOfStock}</strong>
        </article>
      </section>
      <div className="admin-workspace">
        <section className="admin-list" aria-label="Produtos">
          <div className="admin-section-title">
            <h2>Catálogo</h2>
            <button onClick={() => choose()}>+ Novo produto</button>
          </div>
          <div className="admin-filters">
            <label>
              Buscar produto
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar pelo nome"
              />
            </label>
            <label>
              Exibir
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="todos">Todos</option>
                <option value="ativos">Disponíveis</option>
                <option value="ocultos">Ocultos</option>
                <option value="sem-estoque">Sem estoque</option>
              </select>
            </label>
          </div>
          <div className="admin-products">
            {filtered.map((p) => (
              <button
                key={p.id}
                className={
                  "admin-product " + (selected === p.id ? "selected" : "")
                }
                onClick={() => choose(p)}
              >
                <span className="admin-product-thumb" aria-hidden="true">
                  <CatalogImage image={p.image} label="" />
                </span>
                <span>
                  <strong>{p.name}</strong>
                  <small>
                    {p.category} · {money(p.priceCents)}
                  </small>
                </span>
                <span className="admin-badges">
                  <em className={p.available === false ? "is-hidden" : ""}>
                    {p.available === false ? "Oculto" : "Visível"}
                  </em>
                  {p.stock === 0 && <em className="is-empty">Sem estoque</em>}
                </span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="admin-empty">Nenhum produto encontrado.</p>
            )}
          </div>
          <button
            className="admin-reset"
            onClick={() => {
              if (
                window.confirm(
                  "Descartar TODAS as mudanças locais e restaurar os produtos fictícios?",
                )
              ) {
                resetDemoProducts();
                setItems(getDemoProducts());
                choose();
                setNotice("Catálogo demonstrativo restaurado.");
              }
            }}
          >
            Restaurar catálogo de exemplo
          </button>
        </section>
        <section
          className="admin-editor"
          aria-label="Editor de produto"
          ref={editor}
        >
          <div className="admin-section-title admin-editor-heading">
            <h2 ref={editorTitle} tabIndex={-1}>
              {chosen ? "Editar produto" : "Novo produto"}
            </h2>
            <IconSwitch
              checked={form.available}
              onChange={() =>
                setForm((s) => ({ ...s, available: !s.available }))
              }
              label="Visibilidade do produto"
            />
            <span>{chosen ? "ID: " + chosen.id : "Novo cadastro"}</span>
          </div>
          <form onSubmit={save}>
            <div className="admin-fields">
              <label className="wide">
                Nome do produto
                <input
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, name: e.target.value }))
                  }
                />
              </label>
              <label>
                Marca
                <input
                  maxLength={80}
                  value={form.brand}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, brand: e.target.value }))
                  }
                />
              </label>
              <label>
                Categoria
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      category: e.target.value as Category,
                    }))
                  }
                >
                  {categoryConfig.map((c) => (
                    <option key={c.slug} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Preço (R$)
                <input
                  required
                  inputMode="decimal"
                  placeholder="24,90"
                  value={form.price}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, price: e.target.value }))
                  }
                />
              </label>
              <label>
                Estoque fictício
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, stock: e.target.value }))
                  }
                />
              </label>
              <label className="wide">
                Tamanho / apresentação
                <input
                  value={form.size}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, size: e.target.value }))
                  }
                />
              </label>
              <fieldset className="wide">
                <legend>Espécies</legend>
                <div className="admin-species">
                  {speciesConfig.map((s) => (
                    <label key={s.id}>
                      <input
                        type="checkbox"
                        checked={form.species.includes(s.id)}
                        onChange={() => toggleSpecies(s.id)}
                      />
                      {s.name}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="wide">
                Descrição
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, description: e.target.value }))
                  }
                />
              </label>
              <label className="wide">
                Imagem (URL HTTPS ou arquivo local)
                <input
                  placeholder={
                    form.imageSrc.startsWith("data:")
                      ? "Imagem local selecionada. Digite uma URL para substituir."
                      : "https://…"
                  }
                  value={form.imageSrc.startsWith("data:") ? "" : form.imageSrc}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, imageSrc: e.target.value }))
                  }
                />
              </label>
              <label className="wide">
                Enviar imagem de até 500 KB
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void upload(e.target.files?.[0])}
                />
              </label>
              {form.imageSrc && (
                <div className="admin-image-preview wide">
                  <CatalogImage
                    image={
                      chosen?.image.src === form.imageSrc
                        ? chosen.image
                        : { src: form.imageSrc, width: 800, height: 800 }
                    }
                    label="Prévia da imagem do produto"
                  />
                </div>
              )}
            </div>
            <div className="admin-actions admin-editor-actions">
              <button type="submit" className="admin-save">
                Salvar alterações
              </button>
              {chosen && (
                <button
                  type="button"
                  className="admin-danger"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Excluir este produto somente do catálogo local?",
                      )
                    ) {
                      if (
                        persist(
                          items.filter((p) => p.id !== chosen.id),
                          "",
                        )
                      ) {
                        choose();
                        setNotice("Produto excluído da demonstração.");
                      }
                    }
                  }}
                >
                  Excluir produto
                </button>
              )}
            </div>
            {notice && (
              <p role="alert" className="admin-notice">
                {notice}
              </p>
            )}
          </form>
        </section>
      </div>
      <footer className="admin-footer">
        Protótipo local · Não usar como painel de produção · Próxima etapa: API
        autenticada, autorização no servidor, banco de dados e armazenamento
        seguro de imagens.
      </footer>
    </main>
  );
}
