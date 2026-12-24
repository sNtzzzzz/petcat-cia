import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { IconSwitch } from "../components/IconSwitch";
import { ThemeToggle } from "../components/ThemeToggle";
import { useTheme } from "../context/ThemeContext";
import { imageKind } from "../services/bundledImages";
import { CatalogImage } from "../components/ProductImage";
import { Link } from "react-router-dom";
import { categoryConfig, speciesConfig } from "../config/catalog";
import {
  catalogReadFailed,
  DEMO_PRODUCTS_KEY,
  getDemoProducts,
  resetDemoProducts,
  saveDemoProducts,
} from "../services/adminProducts";
import type { EditableProduct } from "../services/adminProducts";
import type { Category, Species } from "../types";
import { normalize, money } from "../utils/format";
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
  const [chosen, setChosen] = useState<EditableProduct>();
  const selected = chosen?.id;
  const [loading, setLoading] = useState(false);
  const uploadVersion = useRef(0);
  const [conflict, setConflict] = useState(false);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== DEMO_PRODUCTS_KEY && event.key !== null) return;
      const current = getDemoProducts();
      setItems(current);
      if (
        chosen &&
        JSON.stringify(current.find((p) => p.id === chosen.id)) !==
          JSON.stringify(chosen)
      ) {
        setConflict(true);
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [chosen]);
  const [form, setForm] = useState<Form>(() => toForm(empty()));
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (notice) noticeRef.current?.scrollIntoView({ block: "nearest" });
  }, [notice]);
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
  const filtered = items.filter(
    (p) =>
      normalize(p.name + " " + p.brand).includes(normalize(search)) &&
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
    if (conflict || items !== getDemoProducts()) {
      setNotice(
        "Catálogo alterado ou ilegível. Reabra o painel antes de salvar.",
      );
      return false;
    }
    if (!saveDemoProducts(next)) {
      setNotice(
        "Não foi possível gravar. O navegador pode ter atingido o limite de armazenamento.",
      );
      return false;
    }
    setItems(getDemoProducts());
    setNotice(success);
    return true;
  }
  function choose(p?: EditableProduct, confirmed = false) {
    if (
      !confirmed &&
      (loading ||
        JSON.stringify(form) !== JSON.stringify(toForm(chosen ?? empty()))) &&
      !window.confirm("Descartar as alterações não salvas?")
    )
      return;
    setConflict(false);
    hideSaved();
    uploadVersion.current++;
    setLoading(false);
    if (fileInput.current) fileInput.current.value = "";
    setChosen(p);
    setForm(toForm(p ?? empty()));
    setNotice("");
    requestAnimationFrame(() => {
      editor.current?.scrollIntoView({ block: "start", behavior: "instant" });
      editorTitle.current?.focus({ preventScroll: true });
    });
  }
  function hideSaved() {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    if (toastExitTimer.current) clearTimeout(toastExitTimer.current);
    setSaved("hidden");
  }
  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading || conflict) return;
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
    if (!imageKind(imageUrl)) {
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
      slug: chosen?.slug ?? id,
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
      setChosen(result);
      setForm(toForm(result));
      if (fileInput.current) fileInput.current.value = "";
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
    const version = ++uploadVersion.current;
    setLoading(false);
    setNotice("");
    if (fileInput.current) fileInput.current.value = "";
    hideSaved();
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 500_000
    ) {
      setNotice("Escolha uma imagem JPG, PNG ou WebP de até 500 KB.");
      return;
    }
    const reader = new FileReader();
    setLoading(true);
    const fail = () => {
      if (uploadVersion.current !== version) return;
      setLoading(false);
      setNotice("Imagem inválida. A imagem anterior foi mantida.");
    };
    reader.onload = async () => {
      const src = String(reader.result);
      if (!imageKind(src)) {
        fail();
        return;
      }
      const img = new Image();
      img.src = src;
      try {
        await img.decode();
      } catch {
        fail();
        return;
      }
      if (uploadVersion.current !== version) return;
      if (img.naturalWidth * img.naturalHeight > 16000000) {
        fail();
        return;
      }
      setForm((s) => ({ ...s, imageSrc: src }));
      setLoading(false);
      setNotice("");
    };
    reader.onerror = fail;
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
      {catalogReadFailed() && (
        <p role="alert" className="admin-warning">
          Não foi possível ler o catálogo local. Exibindo exemplos sem permitir
          gravação. Confira o armazenamento antes de restaurar o catálogo.
        </p>
      )}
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
                type="search"
                placeholder="Nome ou marca"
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
                aria-pressed={selected === p.id}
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
                    {p.available === false
                      ? "Oculto"
                      : p.stock === 0
                        ? "Fora da loja"
                        : "Visível"}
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
                if (!resetDemoProducts()) {
                  setNotice("Não foi possível restaurar o catálogo.");
                  return;
                }
                setItems(getDemoProducts());
                choose(undefined, true);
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
          {conflict && (
            <p role="alert" className="admin-warning">
              Este produto mudou em outra aba. O rascunho foi preservado.
              Selecione o produto novamente ou abra um novo cadastro para
              continuar.
            </p>
          )}
          <form onSubmit={save}>
            {form.available &&
              form.stock.trim() &&
              Number(form.stock) === 0 && (
                <p role="status">
                  Com estoque zero, o produto fica fora da loja mesmo com a
                  visibilidade ativada.
                </p>
              )}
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
                  disabled={loading}
                  value={form.imageSrc.startsWith("data:") ? "" : form.imageSrc}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      imageSrc: /^data:/i.test(e.target.value.trim())
                        ? ""
                        : e.target.value,
                    }))
                  }
                />
              </label>
              <p className="wide">
                Use fotos autorizadas, sem dados pessoais ou localização. URLs
                externas podem revelar seu IP e ficam bloqueadas até você
                permitir em{" "}
                <Link to="/legal?tipo=cookies">Cookies e preferências</Link>.
                Salve antes de sair.
              </p>
              <label className="wide">
                Enviar imagem de até 500 KB
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void upload(e.target.files?.[0])}
                />
              </label>
              {imageKind(form.imageSrc) && (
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
              <button
                disabled={loading || conflict || catalogReadFailed()}
                type="submit"
                className="admin-save"
              >
                {loading ? "Verificando imagem…" : "Salvar alterações"}
              </button>
              {chosen && (
                <button
                  type="button"
                  disabled={conflict || catalogReadFailed()}
                  className="admin-danger"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Excluir “" +
                          chosen.name +
                          "” do catálogo local e do carrinho?",
                      )
                    ) {
                      if (
                        persist(
                          items.filter((p) => p.id !== chosen.id),
                          "",
                        )
                      ) {
                        choose(undefined, true);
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
              <p ref={noticeRef} role="alert" className="admin-notice">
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
