import { useState } from "react";
import { Link } from "react-router-dom";
import { categoryConfig, speciesConfig } from "../config/catalog";
import { getDemoProducts, resetDemoProducts, saveDemoProducts } from "../services/adminProducts";
import type { EditableProduct } from "../services/adminProducts";
import type { Category, Species } from "../types";
import { money } from "../utils/format";
import "./admin-demo.css";

const empty = (): EditableProduct => ({
  id: "", slug: "", name: "", brand: "Marca demonstrativa",
  category: "Ração", species: ["cachorros"], attributes: {},
  priceCents: 0, salesRank: 999, description: "Produto de demonstração.",
  image: { src: import.meta.env.BASE_URL + "images/products.png", width: 1536, height: 1024 },
  size: "1 unidade", weightKg: null, isDemo: true,
  available: true, stock: 1,
});
const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
type Form = {
  name: string; brand: string; category: Category; species: Species[];
  price: string; size: string; description: string; imageSrc: string;
  available: boolean; stock: string;
};
function toForm(p: EditableProduct): Form {
  return {
    name: p.name, brand: p.brand, category: p.category, species: p.species,
    price: (p.priceCents / 100).toFixed(2).replace(".", ","),
    size: p.size, description: p.description, imageSrc: p.image.src,
    available: p.available !== false, stock: String(p.stock ?? 1),
  };
}
export function AdminDemo() {
  const [accepted, setAccepted] = useState(false);
  const [items, setItems] = useState<EditableProduct[]>(getDemoProducts);
  const [selected, setSelected] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(() => toForm(empty()));
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todos");
  const chosen = selected ? items.find(p => p.id === selected) : undefined;
  const filtered = items.filter(p => p.name.toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")) &&
    (filter === "todos" || (filter === "ativos" ? p.available !== false : p.available === false)));
  const active = items.filter(p => p.available !== false).length;
  function persist(next: EditableProduct[], success: string) {
    if (!saveDemoProducts(next)) {
      setNotice("Não foi possível gravar. O navegador pode ter atingido o limite de armazenamento.");
      return;
    }
    setItems(next);
    setNotice(success);
  }
  function choose(p?: EditableProduct) {
    setSelected(p?.id ?? null);
    setForm(toForm(p ?? empty()));
    setNotice("");
  }
  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cents = Math.round(Number(form.price.trim().replace(",", ".")) * 100);
    const stock = Number(form.stock);
    if (!form.name.trim() || !Number.isFinite(cents) || cents < 0 ||
      !Number.isInteger(stock) || stock < 0 || form.species.length === 0) {
      setNotice("Confira nome, preço, estoque e selecione ao menos uma espécie.");
      return;
    }
    const imageUrl = form.imageSrc.trim();
    if (!imageUrl || !(imageUrl.startsWith(import.meta.env.BASE_URL) ||
      /^https:\/\//i.test(imageUrl) || /^data:image\/(png|jpeg|webp);base64,/i.test(imageUrl))) {
      setNotice("Imagem inválida. Use uma URL HTTPS ou escolha um arquivo de imagem.");
      return;
    }
    const id = chosen?.id ?? ("demo-" + slugify(form.name) + "-" + Date.now().toString(36));
    const result: EditableProduct = {
      ...(chosen ?? empty()), id, slug: id,
      name: form.name.trim(), brand: form.brand.trim() || "Marca demonstrativa",
      category: form.category, species: form.species, priceCents: cents,
      size: form.size.trim() || "1 unidade", description: form.description.trim() || "Descrição demonstrativa.",
      image: { src: imageUrl, width: 800, height: 800 },
      available: form.available, stock, isDemo: true,
    };
    persist(chosen ? items.map(p => p.id === id ? result : p) : [...items, result], "Produto salvo neste navegador.");
    setSelected(id);
  }
  async function upload(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 500_000) {
      setNotice("Escolha uma imagem JPG, PNG ou WebP de até 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm(s => ({ ...s, imageSrc: String(reader.result) }));
    reader.onerror = () => setNotice("Erro ao carregar a imagem.");
    reader.readAsDataURL(file);
  }
  function toggleSpecies(species: Species) {
    setForm(s => ({ ...s, species: s.species.includes(species) ?
      s.species.filter(v => v !== species) : [...s.species, species] }));
  }
  if (!accepted) return (
    <main className="admin-demo admin-gate">
      <div className="admin-gate-card">
        <span className="admin-eyebrow">SANTS · Experiência interna</span>
        <h1>Painel administrativo — protótipo</h1>
        <p>Este painel não tem autenticação real. Qualquer pessoa com acesso à página consegue abrir a demonstração. Os dados são salvos somente no navegador atual, não nos servidores nem no GitHub.</p>
        <p><strong>Não utilize informações reais, senhas, dados de clientes nem imagens confidenciais.</strong></p>
        <label className="admin-check"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} /> Entendi que este painel não é seguro para produção.</label>
        <div className="admin-actions"><Link to="/" className="admin-secondary">Voltar à loja</Link><button onClick={() => setAccepted(true)}>Explorar demonstração</button></div>
      </div>
    </main>
  );
  return (
    <main className="admin-demo">
      <header className="admin-topbar"><div><span className="admin-eyebrow">Pet Cat & Cia · SANTS</span><h1>Gestão de produtos <small>DEMO</small></h1></div><Link className="admin-secondary" to="/">Ver loja</Link></header>
      <div className="admin-warning"><strong>Ambiente de demonstração.</strong> Sem login seguro, banco de dados ou sincronização entre dispositivos. Alterações locais não afetam o site publicado.</div>
      <section className="admin-stats" aria-label="Resumo"><article><span>Produtos cadastrados</span><strong>{items.length}</strong></article><article><span>Disponíveis</span><strong>{active}</strong></article><article><span>Ocultos</span><strong>{items.length - active}</strong></article></section>
      <div className="admin-workspace">
        <section className="admin-list" aria-label="Produtos"><div className="admin-section-title"><h2>Catálogo</h2><button onClick={() => choose()}>+ Novo produto</button></div>
          <div className="admin-filters"><label>Buscar produto<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar pelo nome" /></label><label>Exibir<select value={filter} onChange={e => setFilter(e.target.value)}><option value="todos">Todos</option><option value="ativos">Disponíveis</option><option value="ocultos">Ocultos</option></select></label></div>
          <div className="admin-products">{filtered.map(p => <button key={p.id} className={"admin-product " + (selected === p.id ? "selected" : "")} onClick={() => choose(p)}><span className="admin-product-thumb">{p.image?.src && <img src={p.image.src} alt="" />}</span><span><strong>{p.name}</strong><small>{p.category} · {money(p.priceCents)}</small></span><em className={p.available === false ? "is-hidden" : ""}>{p.available === false ? "Oculto" : "Visível"}</em></button>)}{filtered.length === 0 && <p className="admin-empty">Nenhum produto encontrado.</p>}</div>
          <button className="admin-reset" onClick={() => { if (window.confirm("Descartar TODAS as mudanças locais e restaurar os produtos fictícios?")) {resetDemoProducts(); setItems(getDemoProducts()); choose(); setNotice("Catálogo demonstrativo restaurado.");} }}>Restaurar catálogo de exemplo</button>
        </section>
        <section className="admin-editor" aria-label="Editor de produto"><div className="admin-section-title"><h2>{chosen ? "Editar produto" : "Novo produto"}</h2><span>{chosen ? "ID: " + chosen.id : "Novo cadastro"}</span></div>
          <form onSubmit={save}>
            <div className="admin-fields">
              <label className="wide">Nome do produto<input required maxLength={120} value={form.name} onChange={e => setForm(s => ({...s,name:e.target.value}))} /></label>
              <label>Marca<input maxLength={80} value={form.brand} onChange={e => setForm(s => ({...s,brand:e.target.value}))} /></label>
              <label>Categoria<select value={form.category} onChange={e => setForm(s => ({...s,category:e.target.value as Category}))}>{categoryConfig.map(c => <option key={c.slug} value={c.name}>{c.name}</option>)}</select></label>
              <label>Preço (R$)<input required inputMode="decimal" placeholder="24,90" value={form.price} onChange={e => setForm(s => ({...s,price:e.target.value}))} /></label>
              <label>Estoque fictício<input required type="number" min="0" step="1" value={form.stock} onChange={e => setForm(s => ({...s,stock:e.target.value}))} /></label>
              <label className="wide">Tamanho / apresentação<input value={form.size} onChange={e => setForm(s => ({...s,size:e.target.value}))} /></label>
              <fieldset className="wide"><legend>Espécies</legend><div className="admin-species">{speciesConfig.map(s => <label key={s.id}><input type="checkbox" checked={form.species.includes(s.id)} onChange={() => toggleSpecies(s.id)} />{s.name}</label>)}</div></fieldset>
              <label className="wide">Descrição<textarea rows={4} value={form.description} onChange={e => setForm(s => ({...s,description:e.target.value}))} /></label>
              <label className="wide">Imagem (URL HTTPS ou arquivo local)<input value={form.imageSrc.startsWith("data:") ? "Imagem local selecionada" : form.imageSrc} onChange={e => setForm(s => ({...s,imageSrc:e.target.value}))} readOnly={form.imageSrc.startsWith("data:")} /></label>
              <label className="wide">Enviar imagem de até 500 KB<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => void upload(e.target.files?.[0])} /></label>
              <label className="wide admin-check"><input type="checkbox" checked={form.available} onChange={e => setForm(s => ({...s,available:e.target.checked}))} />Produto visível no catálogo demonstrativo</label>
            </div>
            <div className="admin-actions"><button type="submit">Salvar alterações</button><button type="button" className="admin-secondary" onClick={() => choose()}>Limpar formulário</button>{chosen && <button type="button" className="admin-danger" onClick={() => {if (window.confirm("Excluir este produto somente do catálogo local?")) {persist(items.filter(p => p.id !== chosen.id), "Produto excluído da demonstração."); choose();}}}>Excluir</button>}</div>
            {notice && <p role="status" className="admin-notice">{notice}</p>}
          </form>
        </section>
      </div>
      <footer className="admin-footer">Protótipo local · Não usar como painel de produção · Próxima etapa: API autenticada, autorização no servidor, banco de dados e armazenamento seguro de imagens.</footer>
    </main>
  );
}
