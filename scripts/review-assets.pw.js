async (page) => {
  const base = "http://127.0.0.1:5179/#";
  const passed = [];
  const assert = (ok, msg) => {
    if (!ok) throw new Error(msg);
    passed.push(msg);
  };
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const pixels = await page.evaluate(async () => {
    async function read(url) {
      const img = new Image();
      img.src = url;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      return {
        width: canvas.width,
        height: canvas.height,
        data: ctx.getImageData(0, 0, canvas.width, canvas.height).data,
      };
    }
    const reports = [];
    for (const name of ["products", "catalogo-extra"]) {
      const before = await read(`/images/${name}.png`),
        after = await read(`/images/${name}-alpha.png`);
      let clear = 0,
        opaque = 0,
        changedOpaqueRGB = 0;
      for (let i = 0; i < after.data.length; i += 4) {
        if (after.data[i + 3] === 0) clear++;
        if (after.data[i + 3] === 255) {
          opaque++;
          if ([0, 1, 2].some((c) => after.data[i + c] !== before.data[i + c]))
            changedOpaqueRGB++;
        }
      }
      const points =
        name === "products"
          ? [
              [1380, 600],
              [800, 500],
              [190, 510],
            ]
          : [
              [770, 800],
              [740, 750],
              [200, 800],
              [740, 300],
            ];
      reports.push({
        name,
        width: after.width,
        height: after.height,
        sameCanvas:
          before.width === after.width && before.height === after.height,
        clear,
        opaque,
        changedOpaqueRGB,
        whiteDetails: points.map(([x, y]) => ({
          x,
          y,
          alpha: after.data[(y * after.width + x) * 4 + 3],
        })),
      });
    }
    return reports;
  });
  for (const report of pixels) {
    assert(
      report.sameCanvas,
      `${report.name}: dimensões e posições preservadas`,
    );
    assert(report.clear > 900000, `${report.name}: alfa real no fundo`);
    assert(
      report.changedOpaqueRGB === 0,
      `${report.name}: RGB de todos os pixels opacos coincide com original`,
    );
    assert(
      report.whiteDetails.every((p) => p.alpha === 255),
      `${report.name}: detalhes claros de embalagem/cerâmica preservados`,
    );
  }
  const toggle = () => page.getByRole("switch", { name: "Modo noturno" });
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    for (const dark of [false, true]) {
      await page.goto(base + "/catalogo");
      await page.locator(".catalog-tools").waitFor();
      if (((await toggle().getAttribute("aria-checked")) === "true") !== dark)
        await toggle().click();
      await page.waitForTimeout(220);
      const hrefs = await page
        .locator(".product-image image")
        .evaluateAll((imgs) => imgs.map((i) => i.getAttribute("href")));
      assert(
        hrefs.length === 30 && hrefs.every((h) => h.includes("-alpha.png")),
        `30 produtos/variantes com alfa ${width}px ${dark}`,
      );
      assert(
        (await page
          .locator(".header .brand-image")
          .evaluate((el) => getComputedStyle(el).backgroundColor)) ===
          "rgba(0, 0, 0, 0)",
        `Logo sem placa CSS ${width}px ${dark}`,
      );
      assert(
        (await page
          .locator(".header .brand-dark-ink")
          .evaluate((el) => getComputedStyle(el).display)) ===
          (dark ? "inline" : "none"),
        `Contraste da logo por alfa ${width}px ${dark}`,
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Catálogo sem overflow ${width}px ${dark}`,
      );
      await page.screenshot({
        path: `.playwright-cli/assets-catalog-${width}-${dark ? "dark" : "light"}.png`,
        fullPage: true,
        animations: "disabled",
      });
      await page.goto(base + "/produto/shampoo-pet");
      await page.locator(".product-detail").waitFor();
      assert(
        (
          await page.locator(".detail-image image").getAttribute("href")
        ).endsWith("products-alpha.png"),
        "Detalhe do frasco branco usa recorte com alfa",
      );
      await page
        .locator(".detail-image")
        .screenshot({
          path: `.playwright-cli/assets-white-bottle-${width}-${dark ? "dark" : "light"}.png`,
          animations: "disabled",
        });
      await page.goto(base + "/sobre");
      await page.locator(".about-logo").waitFor();
      assert(
        (await page
          .locator(".about-logo image")
          .first()
          .getAttribute("href")) === "/brand/logo-header-transparente.png",
        "Sobre usa logo transparente atual",
      );
      assert(
        (await page
          .locator(".about-logo")
          .evaluate((el) => getComputedStyle(el).backgroundColor)) ===
          "rgba(0, 0, 0, 0)",
        "Sobre sem fundo CSS gravado na logo",
      );
      await page.goto(base + "/");
      await page.locator(".bath-hero").waitFor();
      assert(
        (await page.locator(".hero-art>img").getAttribute("src")) ===
          "/images/hero-banho-recorte.png",
        "Hero recortado original preservado",
      );
      await page.screenshot({
        path: `.playwright-cli/assets-home-${width}-${dark ? "dark" : "light"}.png`,
        fullPage: true,
        animations: "disabled",
      });
    }
  }
  await page.goto(base + "/admin-demo");
  await page.getByRole("button", { name: "Explorar demonstração" }).click();
  await page.getByLabel("Buscar produto").fill("Shampoo pet");
  await page.locator(".admin-product").first().click();
  assert(
    (
      await page.locator(".admin-image-preview image").getAttribute("href")
    ).endsWith("products-alpha.png"),
    "Preview e miniatura do painel usam alfa",
  );
  await page.screenshot({
    path: ".playwright-cli/assets-admin-preview-dark.png",
    fullPage: true,
    animations: "disabled",
  });
  // Fixture for a pre-existing local catalog; do not rewrite persisted records.
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  const legacy = await page.evaluate(() => {
    const key = "petcat.admin-demo.products.v1",
      items = JSON.parse(localStorage.getItem(key));
    for (const p of items) {
      p.image.src = p.image.src
        .replace("products-alpha.png", "products.png")
        .replace("catalogo-extra-alpha.png", "catalogo-extra.png");
    }
    const raw = JSON.stringify(items);
    localStorage.setItem(key, raw);
    return raw;
  });
  await page.reload();
  await page.getByRole("button", { name: "Explorar demonstração" }).click();
  await page.getByLabel("Buscar produto").fill("Shampoo pet");
  await page.locator(".admin-product").first().click();
  assert(
    (
      await page.locator(".admin-image-preview image").getAttribute("href")
    ).endsWith("products-alpha.png"),
    "Catálogo local antigo renderiza novo alfa",
  );
  assert(
    (await page.evaluate(() =>
      localStorage.getItem("petcat.admin-demo.products.v1"),
    )) === legacy,
    "Compatibilidade não reescreve registros locais",
  );
  await page
    .getByLabel("Enviar imagem")
    .setInputFiles({
      name: "upload-original.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aMioAAAAASUVORK5CYII=",
        "base64",
      ),
    });
  await page.locator(".admin-image-preview img").waitFor();
  assert(
    (
      await page.locator(".admin-image-preview img").getAttribute("src")
    ).startsWith("data:image/png;base64,"),
    "Upload de usuário não recebe recorte automático",
  );
  assert(
    (await page
      .locator(".admin-image-preview img")
      .evaluate((el) => getComputedStyle(el).filter)) === "none",
    "Nenhum filtro em upload",
  );
  assert(errors.length === 0, "Sem erros JavaScript");
  return { passed: passed.length, pixels, errors, checks: passed };
};
