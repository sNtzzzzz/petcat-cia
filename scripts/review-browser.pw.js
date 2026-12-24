async (page) => {
  const results = [];
  const assert = (ok, message) => {
    if (!ok) throw new Error(message);
    results.push(message);
  };
  const base = "http://127.0.0.1:5179/#";
  const admin = async () => {
    await page.goto(base + "/admin-demo");
    const enter = page.getByRole("button", { name: "Explorar demonstração" });
    if (await enter.isVisible()) await enter.click();
  };
  const choose = async (name) => {
    await page.getByLabel("Buscar produto").fill(name);
    await page.locator(".admin-product").filter({ hasText: name }).click();
  };
  const save = async () => {
    await page.getByRole("button", { name: "Salvar alterações" }).click();
    await page
      .getByRole("status")
      .filter({ hasText: "Produto salvo no catálogo" })
      .waitFor();
  };
  const add = async (name) => {
    await page.goto(base + "/catalogo?q=" + encodeURIComponent(name));
    await page
      .getByRole("button", {
        name: "Adicionar " + name + " ao carrinho",
        exact: true,
      })
      .click();
  };
  await admin();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "+ Novo produto" }).click();
  await page.getByLabel("Nome do produto").fill("QA Pet A");
  await page.getByLabel("Preço (R$)").fill("12,50");
  await page.getByLabel("Estoque fictício").fill("5");
  await save();
  await page.getByRole("button", { name: "+ Novo produto" }).click();
  await page.getByLabel("Nome do produto").fill("QA Pet B");
  await page.getByLabel("Preço (R$)").fill("20,00");
  await page.getByLabel("Estoque fictício").fill("4");
  await page
    .getByLabel("Enviar imagem")
    .setInputFiles({
      name: "demo.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aMioAAAAASUVORK5CYII=",
        "base64",
      ),
    });
  await page.locator(".admin-image-preview img").waitFor();
  await save();
  assert(
    (await page
      .locator(".admin-product")
      .filter({ hasText: "QA Pet B" })
      .count()) === 1,
    "Cadastro e imagem local salvos",
  );
  await page.getByLabel("Preço (R$)").fill("12,345");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  assert(
    await page.getByRole("alert").isVisible(),
    "Preço inválido preserva feedback de erro",
  );
  await page.getByLabel("Preço (R$)").fill("20,00");
  await save();
  const visibility = page.getByRole("switch", {
    name: "Visibilidade do produto",
  });
  await page.getByLabel("Nome do produto").fill("Rascunho sem salvar");
  await visibility.click();
  await page.getByRole("switch", { name: "Modo noturno" }).click();
  assert(
    (await page.getByLabel("Nome do produto").inputValue()) ===
      "Rascunho sem salvar",
    "Interruptores preservam edições não salvas",
  );
  await page.reload();
  await page.getByRole("button", { name: "Explorar demonstração" }).click();
  assert(
    (await page.locator(".admin-demo").getAttribute("data-theme")) === "dark",
    "Tema escuro persiste após recarregar",
  );
  await choose("QA Pet B");
  assert(
    (await page.getByLabel("Nome do produto").inputValue()) === "QA Pet B" &&
      (await visibility.getAttribute("aria-checked")) === "true",
    "Cadastro persiste; visibilidade sem salvar não é aplicada",
  );
  assert(
    await page
      .locator(".admin-image-preview img")
      .evaluate((img) => img.complete && img.naturalWidth > 0),
    "Imagem carregada após recarregar",
  );
  await page.screenshot({
    path: ".playwright-cli/admin-dark.png",
    fullPage: true,
  });
  await page.getByRole("switch", { name: "Modo noturno" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Explorar demonstração" }).click();
  assert(
    (await page.locator(".admin-demo").getAttribute("data-theme")) === "light",
    "Tema claro persiste após recarregar",
  );
  await add("QA Pet A");
  await add("QA Pet B");
  await page.goto(base + "/carrinho");
  assert(
    (await page.locator(".cart-item").count()) === 2,
    "Dois produtos no carrinho",
  );
  await admin();
  await choose("QA Pet A");
  await visibility.click();
  await save();
  await page.goto(base + "/carrinho");
  assert(
    (await page.locator(".cart-item").count()) === 1 &&
      (await page.locator(".order-summary").innerText()).includes("20,00"),
    "Ocultar remove apenas o item afetado e atualiza total",
  );
  assert(
    (await page.getByRole("status").allTextContents()).some((t) =>
      t.includes("Carrinho atualizado"),
    ),
    "Carrinho explica ajustes de disponibilidade",
  );
  await page.getByRole("link", { name: "Avançar à demonstração" }).click();
  assert(
    (await page.locator(".summary-products").innerText()).includes("QA Pet B"),
    "Checkout mantém o item válido",
  );
  await admin();
  await choose("QA Pet A");
  await visibility.click();
  await save();
  await add("QA Pet A");
  await admin();
  await choose("QA Pet A");
  await page.getByLabel("Estoque fictício").fill("0");
  await save();
  await page.getByLabel("Exibir").selectOption("sem-estoque");
  assert(
    (await page.locator(".admin-products").innerText()).includes("Sem estoque"),
    "Filtro diferencia estoque zero de oculto",
  );
  await page.goto(base + "/checkout");
  assert(
    !(await page.locator(".summary-products").innerText()).includes("QA Pet A"),
    "Estoque zero não quebra checkout",
  );
  await page.goto(base + "/carrinho");
  assert(
    (await page.locator(".cart-item").count()) === 1,
    "Estoque zero preserva o outro item do carrinho",
  );
  for (let n = 0; n < 5; n++) {
    const button = page.getByRole("button", {
      name: "Aumentar quantidade de QA Pet B",
      exact: true,
    });
    if (await button.isEnabled()) await button.click();
  }
  assert(
    await page
      .getByRole("button", {
        name: "Aumentar quantidade de QA Pet B",
        exact: true,
      })
      .isDisabled(),
    "Quantidade limitada pelo estoque",
  );
  await admin();
  await choose("QA Pet B");
  await page.getByLabel("Estoque fictício").fill("2");
  await save();
  await page.goto(base + "/carrinho");
  assert(
    (await page.locator(".quantity output").innerText()) === "2" &&
      (await page.locator(".order-summary").innerText()).includes("40,00"),
    "Redução de estoque ajusta quantidade e subtotal",
  );
  await page.reload();
  assert(
    (await page.locator(".quantity output").innerText()) === "2",
    "Carrinho ajustado persiste ao recarregar",
  );
  await page.screenshot({
    path: ".playwright-cli/cart-reviewed.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await admin();
  await page.getByRole("button", { name: "+ Novo produto" }).click();
  assert(
    await page
      .getByRole("heading", { name: "Novo produto", exact: true })
      .evaluate(
        (el) =>
          el === document.activeElement &&
          el.getBoundingClientRect().top >= 0 &&
          el.getBoundingClientRect().top < 200,
      ),
    "Novo produto leva foco ao formulário no celular",
  );
  await choose("QA Pet B");
  assert(
    await page
      .getByRole("heading", { name: "Editar produto" })
      .evaluate((el) => el === document.activeElement),
    "Selecionar produto leva foco ao editor no celular",
  );
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "Painel sem overflow em 375px",
  );
  await page.screenshot({
    path: ".playwright-cli/admin-mobile-light.png",
    fullPage: true,
  });
  await page.getByRole("switch", { name: "Modo noturno" }).click();
  await page.screenshot({
    path: ".playwright-cli/admin-mobile-dark.png",
    fullPage: true,
  });
  await page.reload();
  await page.getByRole("button", { name: "Explorar demonstração" }).click();
  assert(
    (await page.locator(".admin-demo").getAttribute("data-theme")) === "dark",
    "Tema escuro persiste no celular",
  );
  await page.goto(base + "/checkout");
  assert(
    await page
      .getByRole("heading", { name: "Resumo da simulação" })
      .isVisible(),
    "Checkout utilizável no celular",
  );
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "Checkout sem overflow em 375px",
  );
  await page.screenshot({
    path: ".playwright-cli/checkout-mobile.png",
    fullPage: true,
  });
  return results;
};
