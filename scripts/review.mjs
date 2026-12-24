import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const url = process.argv[2] ?? "http://127.0.0.1:4173/petcat-cia/";
assert(["localhost", "127.0.0.1"].includes(new URL(url).hostname));
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  context.setDefaultTimeout(6000);
  const errors = [];
  context.on("page", (page) =>
    page.on("pageerror", (e) => errors.push(e.message)),
  );
  await context.addInitScript(() =>
    document.addEventListener("securitypolicyviolation", (event) =>
      console.error("CSP: " + event.violatedDirective),
    ),
  );
  context.on("page", (page) =>
    page.on("console", (entry) => {
      if (entry.text().startsWith("CSP:")) errors.push(entry.text());
    }),
  );
  const admin = await context.newPage();
  const shop = await context.newPage();
  await shop.setViewportSize({ width: 390, height: 844 });
  async function openAdmin(page) {
    await page.goto(url + "#/admin-demo");
    await page.getByText("Explorar demonstração").click();
  }
  await openAdmin(admin);
  if (new URL(url).pathname === "/petcat-cia/")
    assert(
      await admin.locator('meta[http-equiv="Content-Security-Policy"]').count(),
    );
  assert.equal(
    await admin.evaluate(
      () =>
        document.referrerPolicy ??
        document.querySelector("meta[name=referrer]").content,
    ),
    "no-referrer",
  );
  const name = admin.getByLabel("Nome do produto");
  const stock = admin.getByLabel("Estoque fictício");
  const save = admin.locator(".admin-save");
  const testName = "Produto fictício QA";
  await name.fill(testName);
  await stock.fill("2");
  await admin.getByLabel("Preço (R$)").fill("9,99");
  const upload = admin.locator("input[type=file]");
  await upload.setInputFiles({
    name: "teste.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await admin.getByText(/imagem anterior foi mantida/i).waitFor();
  const png = await admin.locator("h1").screenshot();
  await upload.setInputFiles({
    name: "teste.png",
    mimeType: "image/png",
    buffer: png,
  });
  await admin.locator('.admin-image-preview img[src^="data:"]').waitFor();
  await save.click();
  const row = admin.locator(".admin-product").filter({ hasText: testName });
  await row.waitFor();
  await admin.reload();
  await admin.getByText("Explorar demonstração").click();
  await row.click();
  assert.equal(await stock.inputValue(), "2");
  // Exercise the built site through the footer, without contacting a real image host.
  const external = "https://images.example.invalid/demo.png";
  let requests = 0;
  await context.route(external, (route) => {
    requests++;
    if (route.request().headers().referer)
      errors.push("Referência enviada à imagem");
    return route.fulfill({ contentType: "image/png", body: png });
  });
  const source = admin.getByLabel(/Imagem \(URL/);
  await source.fill("http://images.example.invalid/demo.png");
  await save.click();
  await admin.getByText(/Use uma URL HTTPS/).waitFor();
  await source.fill(external);
  await save.click();
  await admin.locator(".admin-save-toast.is-visible").waitFor();
  const readCatalog = () =>
    shop.evaluate(() => localStorage.getItem("petcat.admin-demo.products.v1"));
  const preferences = () => shop.locator('footer a[href$="cookies"]').click();
  const viewProduct = () => shop.goto(url + "#/catalogo?q=ficticio+qa");
  await viewProduct();
  await shop
    .locator(".product-card")
    .getByText("Imagem externa bloqueada")
    .waitFor();
  const before = await readCatalog();
  assert(before?.includes(external));
  assert.equal(requests, 0);
  await shop.locator(".add-button").click();
  await shop.locator(".ui-switch.theme").click();
  await preferences();
  await shop.getByRole("button", { name: "Permitir", exact: true }).click();
  await viewProduct();
  await shop.locator(".product-card img").scrollIntoViewIfNeeded();
  await shop.locator(".product-card img").evaluate((img) => img.decode());
  assert.equal(requests, 1);
  await preferences();
  await shop.getByRole("button", { name: "Bloquear", exact: true }).click();
  await viewProduct();
  await shop
    .locator(".product-card")
    .getByText("Imagem externa bloqueada")
    .waitFor();
  await preferences();
  const cart = () =>
    shop.evaluate(() => localStorage.getItem("pet-cat-cia:cart:v1"));
  shop.once("dialog", (d) => d.dismiss());
  await shop.getByText("Limpar carrinho").click();
  assert(await cart());
  shop.once("dialog", (d) => d.accept());
  await shop.getByText("Restaurar preferências").click();
  assert(await cart());
  assert(
    await shop.evaluate(
      () =>
        !localStorage.getItem("petcat.theme") &&
        !sessionStorage.getItem("pet-cat-cia:intro:v2"),
    ),
  );
  shop.once("dialog", (d) => d.accept());
  await shop.getByText("Limpar carrinho").click();
  assert.equal(await cart(), null);
  assert.equal(await readCatalog(), before);
  assert.equal(requests, 1);
  await source.fill(new URL("images/products-alpha.png", url).pathname);
  await save.click();
  await shop.goto(url);

  await shop.locator("#site-search").fill("racao para gatos");
  await shop.locator("#site-search").press("Enter");
  await shop.locator(".product-card").first().waitFor();
  await shop.locator("#catalog-search").fill("ficticio qa");
  await shop.locator("#species-filter").selectOption("gatos");
  await shop.locator(".empty-state").waitFor();
  await shop.getByText("Limpar filtros").click();
  await shop.locator("#catalog-search").fill("ficticio qa");
  await shop.locator(".product-visual").click();
  await shop.locator(".skip-link").focus();
  await shop.keyboard.press("Enter");
  assert.match(shop.url(), /#\/produto\//);
  assert.equal(await shop.evaluate(() => document.activeElement.id), "main");
  await shop.locator(".quantity button").last().click();
  await shop.locator(".detail-actions .button").click();
  await shop.getByText("Quantidade máxima já no carrinho.").waitFor();
  await shop.locator(".cart-link").click();
  const second = await context.newPage();
  await second.goto(url + "#/carrinho");
  await second.locator("output").getByText("2").waitFor();
  await shop.locator('[aria-label^="Remover"]').click();
  await second.locator(".empty-state").waitFor();
  await shop.getByText("Desfazer").click();
  await second.locator("output").waitFor();
  await shop.locator('a[href="#/checkout"]').click();
  for (const mode of ["delivery", "pickup"]) {
    const option = shop.locator('input[value="' + mode + '"]');
    await option.check();
    assert(await option.isChecked());
    assert(await shop.locator("button.button.full").isDisabled());
  }
  await stock.fill("1");
  await save.click();
  await second.locator("output").getByText("1").waitFor();
  await openAdmin(second);
  await second.locator(".admin-product").filter({ hasText: testName }).click();
  await second.getByLabel("Nome do produto").fill("Rascunho QA");
  await stock.fill("0");
  await save.click();
  await shop.locator(".empty-state").waitFor();
  await second.getByText(/mudou em outra aba/).waitFor();
  assert(await second.locator(".admin-save").isDisabled());
  assert.equal(
    await second.getByLabel("Nome do produto").inputValue(),
    "Rascunho QA",
  );
  await stock.fill("1");
  await admin.locator(".visibility").click();
  await save.click();
  await shop.goto(url + "#/catalogo?q=ficticio+qa");
  await shop.locator(".empty-state").waitFor();
  await admin.locator(".visibility").click();
  await save.click();
  await shop.locator(".product-card").waitFor();
  admin.once("dialog", (d) => d.dismiss());
  await admin.locator(".admin-danger").click();
  assert(await row.isVisible());
  admin.once("dialog", (d) => d.accept());
  await admin.locator(".admin-danger").click();
  await row.waitFor({ state: "detached" });
  await shop.locator(".empty-state").waitFor();
  await shop.evaluate(() =>
    localStorage.setItem("petcat.admin-demo.products.v1", "{"),
  );
  await admin.getByText(/Não foi possível ler o catálogo local/).waitFor();
  assert(await save.isDisabled());
  admin.once("dialog", (d) => d.accept());
  await admin.locator(".admin-reset").click();
  await admin.getByText(/Catálogo demonstrativo restaurado/).waitFor();
  assert(await save.isEnabled());
  await name.fill("Teste de gravação");
  await admin.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Quota", "QuotaExceededError");
    };
  });
  await save.click();
  await admin.getByText(/Não foi possível gravar/).waitFor();
  assert.equal(await name.inputValue(), "Teste de gravação");
  assert.deepEqual(errors, []);
  console.log(
    "OK: privacidade, imagens externas, painel, upload, busca, filtros, teclado, carrinho, checkout e abas",
  );
} finally {
  await browser.close();
}
