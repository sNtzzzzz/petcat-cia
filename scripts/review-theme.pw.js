async (page) => {
  const base = "http://127.0.0.1:5179/#";
  const passed = [];
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const assert = (ok, message) => {
    if (!ok) throw new Error(message);
    passed.push(message);
  };
  const theme = () => page.getByRole("switch", { name: "Modo noturno" });
  const setDark = async (dark) => {
    if (((await theme().getAttribute("aria-checked")) === "true") !== dark)
      await theme().click();
    await page.waitForFunction(
      (dark) =>
        document.documentElement.dataset.theme === (dark ? "dark" : "light"),
      dark,
    );
  };
  const admin = async () => {
    await page.goto(base + "/admin-demo");
    await page.locator(".admin-demo").waitFor();
    const enter = page.getByRole("button", { name: "Explorar demonstração" });
    if (await enter.isVisible()) await enter.click();
    await page.locator(".admin-topbar").waitFor();
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + "/catalogo");
  await page.locator(".catalog-tools").waitFor();
  await setDark(false);
  await page.locator('[data-product-id="racao-caes"] .add-button').click();
  const imageBefore = await page
    .locator('[data-product-id="racao-caes"] .product-image image')
    .getAttribute("href");
  const routes = [
    ["/", ".bath-hero"],
    ["/catalogo", ".catalog-tools"],
    ["/produto/racao-caes", ".product-detail"],
    ["/carrinho", ".cart-item"],
    ["/checkout", ".fulfillment"],
    ["/admin-demo", ".admin-topbar"],
  ];
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    for (const dark of [false, true]) {
      await page.goto(base + "/");
      await page.locator(".bath-hero").waitFor();
      await setDark(dark);
      for (const [route, marker] of routes) {
        if (route === "/admin-demo") await admin();
        else await page.goto(base + route);
        await page.locator(marker).first().waitFor();
        assert(
          await theme().isVisible(),
          `${route}: controle disponível ${width}px ${dark ? "escuro" : "claro"}`,
        );
        assert(
          (await theme().getAttribute("aria-checked")) === String(dark),
          `${route}: estado compartilhado`,
        );
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${route}: sem overflow ${width}px`,
        );
        await page.screenshot({
          animations: "disabled",
          path: `.playwright-cli/theme-${route.replaceAll("/", "-") || "home"}-${width}-${dark ? "dark" : "light"}.png`,
          fullPage: true,
        });
      }
      await page.goto(base + "/checkout");
      await page.locator(".fulfillment").waitFor();
      await page.reload();
      await page.locator(".fulfillment").waitFor();
      assert(
        (await theme().getAttribute("aria-checked")) === String(dark),
        `Preferência após reload ${width}px ${dark}`,
      );
    }
  }
  await page.goto(base + "/catalogo");
  await page.locator(".catalog-tools").waitFor();
  assert(
    (await page
      .locator('[data-product-id="racao-caes"] .product-image image')
      .getAttribute("href")) === imageBefore,
    "Recurso da foto é o mesmo nos dois temas",
  );
  const unfiltered = await page
    .locator('[data-product-id="racao-caes"] .product-image')
    .evaluate((el) => {
      let node = el;
      while (node) {
        if (getComputedStyle(node).filter !== "none") return false;
        node = node.parentElement;
      }
      return true;
    });
  assert(unfiltered, "Sem filtro de inversão nas fotos ou ancestrais");
  await theme().focus();
  await page.keyboard.press("Space");
  assert(
    (await theme().getAttribute("aria-checked")) === "false",
    "Tema responde a Espaço pelo teclado",
  );
  await page.keyboard.press("Enter");
  assert(
    (await theme().getAttribute("aria-checked")) === "true",
    "Tema responde a Enter pelo teclado",
  );
  await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  assert(
    await theme().isVisible(),
    "Interruptor continua acessível com menu mobile aberto",
  );
  await page.keyboard.press("Escape");
  const other = await page.context().newPage();
  await other.goto(base + "/conta");
  await other.locator(".account-form-panel").waitFor();
  await theme().click();
  await other.waitForFunction(
    () => document.documentElement.dataset.theme === "light",
  );
  assert(true, "Tema sincronizado entre abas");
  await other.close();
  for (const [route, marker] of [
    ["/conta", ".account-form-panel"],
    ["/servicos", ".calendar-panel"],
    ["/sobre", ".about-layout"],
    ["/contato", ".contact-grid"],
    ["/legal", ".legal-page"],
    ["/rota-inexistente", ".empty-state"],
  ]) {
    await page.goto(base + route);
    await page.locator(marker).waitFor();
    await setDark(true);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `${route}: tema e layout mobile revisados`,
    );
  }
  await admin();
  await setDark(true);
  await page.getByLabel("Buscar produto").fill("Ração para cães");
  await page.locator(".admin-product").first().click();
  await page.getByLabel("Nome do produto").fill("Rascunho tema QA");
  const visibility = page.getByRole("switch", {
    name: "Visibilidade do produto",
  });
  const box = await visibility.boundingBox();
  await visibility.hover();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  assert(
    (await visibility.evaluate((el) => getComputedStyle(el).transform)) ===
      "none",
    "Visibilidade sem pulinho durante active",
  );
  await page.mouse.up();
  assert(
    (await visibility.evaluate(
      (el) => getComputedStyle(el).transitionDuration,
    )) === "0s",
    "Visibilidade sem transição no contêiner",
  );
  assert(
    (await visibility
      .locator(".switch-knob")
      .evaluate((el) => getComputedStyle(el).transitionDuration)) === "0s",
    "Bolinha/olho de visibilidade mudam imediatamente",
  );
  assert(
    (await visibility
      .locator(".switch-knob")
      .evaluate((el) => getComputedStyle(el).transform)) ===
      "matrix(1, 0, 0, 1, 0, 0)",
    "Bolinha oculta chega à posição final imediatamente",
  );
  await visibility.click();
  await theme().click();
  assert(
    (await page.getByLabel("Nome do produto").inputValue()) ===
      "Rascunho tema QA",
    "Interruptores preservam rascunho",
  );
  assert(
    (await theme()
      .locator(".switch-knob")
      .evaluate((el) => getComputedStyle(el).transitionDuration)) !== "0s",
    "Animação do tema preservada",
  );
  await page.getByLabel("Nome do produto").fill("Ração para cães");
  const editorTop = await page
    .locator(".admin-editor")
    .evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await page.locator(".admin-save-toast.is-visible").waitFor();
  assert(
    await page
      .locator(".admin-save-toast")
      .evaluate((el) => getComputedStyle(el).transitionDuration)
      .then((v) => v.includes("0.18s")),
    "Toast tem entrada/saída suave",
  );
  assert(
    (await page
      .getByText("Produto salvo no catálogo", { exact: true })
      .count()) === 1,
    "Uma única mensagem acessível de sucesso",
  );
  await page.waitForTimeout(220);
  assert(
    (await page
      .locator(".admin-save-toast")
      .evaluate((el) => getComputedStyle(el).opacity)) === "1",
    "Toast efetivamente visível após entrada",
  );
  await page.locator(".admin-save-toast").evaluate((el) => {
    window.__toastSamples = [];
    const end = performance.now() + 4000;
    const sample = () => {
      if (!window.__toastSamples) return;
      if (el.textContent.includes("Produto salvo no catálogo"))
        window.__toastSamples.push({
          visible: el.classList.contains("is-visible"),
          opacity: Number(getComputedStyle(el).opacity),
        });
      if (performance.now() < end) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.locator(".admin-save-toast>span").waitFor({ state: "detached" });
  assert(
    await page.evaluate(() =>
      window.__toastSamples.some(
        (s) => !s.visible && s.opacity > 0 && s.opacity < 1,
      ),
    ),
    "Saída efetivamente animada antes de remover mensagem",
  );
  await page.evaluate(() => delete window.__toastSamples);
  assert(
    (await page
      .locator(".admin-editor")
      .evaluate((el) => el.getBoundingClientRect().top + scrollY)) ===
      editorTop,
    "Toast não move layout",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await page.locator(".admin-save-toast.is-visible").waitFor();
  assert(
    (await page
      .locator(".admin-save-toast")
      .evaluate((el) => getComputedStyle(el).transitionDuration)) === "0s",
    "Toast respeita movimento reduzido",
  );
  await page.locator(".admin-save-toast>span").waitFor({ state: "detached" });
  assert(true, "Toast desaparece com movimento reduzido");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert(errors.length === 0, "Nenhum erro JavaScript nas rotas testadas");
  return { passed: passed.length, checks: passed, errors };
};
