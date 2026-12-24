async (page) => {
  const base = "http://127.0.0.1:5179/#";
  const passed = [];
  const assert = (ok, msg) => {
    if (!ok) throw new Error(msg);
    passed.push(msg);
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + "/catalogo?q=QA%20Pet%20B");
  await page.getByRole("link", { name: "Ver detalhes de QA Pet B" }).click();
  await page
    .getByRole("button", {
      name: "Aumentar quantidade de QA Pet B",
      exact: true,
    })
    .click();
  assert(
    await page
      .getByRole("button", {
        name: "Aumentar quantidade de QA Pet B",
        exact: true,
      })
      .isDisabled(),
    "Detalhe limita quantidade ao estoque",
  );
  await page
    .getByRole("button", { name: "Adicionar ao carrinho", exact: true })
    .click();
  await page.goto(base + "/carrinho");
  assert(
    (await page.locator(".quantity output").innerText()) === "2",
    "Adições repetidas respeitam estoque",
  );
  const panel = await page.context().newPage();
  await panel.goto(base + "/admin-demo");
  await panel.getByRole("button", { name: "Explorar demonstração" }).click();
  await panel.getByLabel("Buscar produto").fill("QA Pet B");
  await panel.locator(".admin-product").first().click();
  await panel.getByLabel("Estoque fictício").fill("1");
  await panel.getByRole("button", { name: "Salvar alterações" }).click();
  await page.waitForFunction(
    () =>
      document.querySelector(".quantity output")?.textContent.trim() === "1",
  );
  assert(
    (await page.locator(".order-summary").innerText()).includes("20,00"),
    "Carrinho aberto atualiza estoque e total entre abas",
  );
  const listing = await page.context().newPage();
  await listing.goto(base + "/catalogo?q=QA%20Pet%20B");
  await page.goto(base + "/checkout");
  await panel.getByRole("switch", { name: "Visibilidade do produto" }).click();
  await panel.getByRole("button", { name: "Salvar alterações" }).click();
  await page
    .getByRole("heading", { name: "Seu carrinho está vazio" })
    .waitFor();
  await listing.locator(".product-card").waitFor({ state: "detached" });
  assert(
    (await listing.locator(".product-card").count()) === 0,
    "Catálogo aberto atualiza visibilidade entre abas",
  );
  assert(
    await page
      .getByRole("heading", { name: "Seu carrinho está vazio" })
      .isVisible(),
    "Checkout vazio funciona quando último item fica indisponível",
  );
  await panel.getByRole("switch", { name: "Visibilidade do produto" }).click();
  await panel.getByLabel("Estoque fictício").fill("2");
  await panel.getByRole("button", { name: "Salvar alterações" }).click();
  await listing.locator(".product-card").waitFor();
  await listing.getByRole("link", { name: "Ver detalhes de QA Pet B" }).click();
  await panel.getByRole("switch", { name: "Visibilidade do produto" }).click();
  await panel.getByRole("button", { name: "Salvar alterações" }).click();
  await listing
    .getByRole("heading", { name: "Produto não encontrado" })
    .waitFor();
  assert(true, "Detalhe aberto trata produto oculto sem erro");
  await panel.getByRole("switch", { name: "Visibilidade do produto" }).click();
  await panel.getByRole("button", { name: "Salvar alterações" }).click();
  await listing.close();
  await panel
    .getByLabel("Enviar imagem")
    .setInputFiles({
      name: "fake.svg",
      mimeType: "image/svg+xml",
      buffer: Buffer.from("<svg/>"),
    });
  assert(
    (await panel.getByRole("alert").innerText()).includes("até 500 KB"),
    "Upload inválido exibe erro",
  );
  const headingBefore = await panel.locator(".admin-editor").boundingBox();
  await panel.getByRole("button", { name: "Salvar alterações" }).click();
  const headingAfter = await panel.locator(".admin-editor").boundingBox();
  assert(headingBefore.y === headingAfter.y, "Toast não desloca layout");
  const toast = await panel.locator(".admin-save-toast").boundingBox();
  const viewport = panel.viewportSize();
  assert(
    Math.abs(toast.x + toast.width / 2 - viewport.width / 2) < 2 &&
      toast.y < 30,
    "Toast centralizado no topo",
  );
  await panel.locator(".admin-save-toast>span").waitFor({ state: "detached" });
  assert(true, "Toast desaparece automaticamente");
  await panel.getByRole("button", { name: "+ Novo produto" }).click();
  await panel
    .getByLabel("Nome do produto")
    .fill("QA armazenamento indisponível");
  await panel.getByLabel("Preço (R$)").fill("5,00");
  await panel.evaluate(() => {
    window.__originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      throw new DOMException("QuotaExceededError");
    };
  });
  await panel.getByRole("button", { name: "Salvar alterações" }).click();
  assert(
    (await panel.getByRole("alert").innerText()).includes(
      "Não foi possível gravar",
    ),
    "Falha de armazenamento exibe erro",
  );
  assert(
    (await panel
      .getByRole("heading", { name: "Novo produto", exact: true })
      .isVisible()) &&
      (await panel.locator(".admin-save-toast").innerText()) === "",
    "Falha não seleciona produto inexistente nem mostra sucesso",
  );
  await panel.evaluate(() => {
    Storage.prototype.setItem = window.__originalSetItem;
    delete window.__originalSetItem;
  });
  await panel.emulateMedia({ reducedMotion: "reduce" });
  const theme = panel.getByRole("switch", { name: "Modo noturno" });
  await theme.focus();
  await panel.keyboard.press("Space");
  assert(
    (await theme.getAttribute("aria-checked")) === "false",
    "Interruptor funciona pelo teclado",
  );
  assert(
    (await panel
      .locator(".switch-knob")
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration)) === "0s",
    "Movimento reduzido desativa transições",
  );
  await panel.getByRole("button", { name: "+ Novo produto" }).click();
  await panel.getByLabel("Buscar produto").fill("");
  await panel.locator(".admin-product").first().click();
  const crops = await panel.locator(".admin-image-preview svg").count();
  assert(crops === 1, "Prévia mantém recorte original dos produtos");
  await panel.getByRole("button", { name: "Salvar alterações" }).click();
  assert(
    (await panel.locator(".admin-image-preview svg").count()) === 1,
    "Editar produto existente preserva recorte da imagem",
  );
  await panel.screenshot({
    path: ".playwright-cli/admin-light-final.png",
    fullPage: true,
  });
  await theme.click();
  await panel.waitForTimeout(300);
  await panel.screenshot({
    path: ".playwright-cli/admin-dark-final.png",
    fullPage: true,
  });
  await panel.setViewportSize({ width: 375, height: 812 });
  await panel.screenshot({
    path: ".playwright-cli/admin-mobile-dark-final.png",
    fullPage: true,
  });
  await theme.click();
  await panel.waitForTimeout(300);
  await panel.screenshot({
    path: ".playwright-cli/admin-mobile-light-final.png",
    fullPage: true,
  });
  await panel.close();
  return passed;
};
