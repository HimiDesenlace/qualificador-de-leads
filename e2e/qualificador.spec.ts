import { expect, noHorizontalScroll, readHandoff, test } from "./fixtures.ts";

test.describe("modo simplificado", () => {
  test.use({ mode: "simplificado" });

  test("qualifica um lead quente, salva na lista e mantém depois de recarregar @celular", async ({ page }) => {
    await page.goto("./");
    await page.getByRole("button", { name: "Limpar" }).click();
    await page.getByLabel("Lead", { exact: true }).fill("Lead Exemplo E2E");
    await page.getByLabel("Empresa (opcional)").fill("Empresa Demo");
    await page.getByRole("radiogroup", { name: "Experiência com importação" }).getByRole("radio", { name: /Já importa/ }).click();
    await page.getByRole("radiogroup", { name: /CNPJ/ }).getByRole("radio", { name: /Sim/ }).click();
    await page.getByRole("radiogroup", { name: "Interesse principal" }).getByRole("radio", { name: /Consultoria/ }).click();
    await page.getByRole("radiogroup", { name: "Prazo para começar" }).getByRole("radio", { name: /Até 30 dias/ }).click();
    await page.getByRole("radiogroup", { name: /fornecedor/ }).getByRole("radio", { name: /Sim/ }).click();

    const result = page.locator(".result");
    await expect(result.locator(".temp strong")).toHaveText("quente");
    await expect(result.locator(".score b")).toHaveText("100");

    await page.getByRole("button", { name: "Salvar na lista" }).click();
    const row = page.locator(".saved tbody tr", { hasText: "Lead Exemplo E2E" });
    await expect(row).toContainText("quente");
    await noHorizontalScroll(page);

    await page.reload();
    await expect(page.locator(".saved tbody tr", { hasText: "Lead Exemplo E2E" })).toBeVisible();
  });

  test("envia o lead para a cadência com os dados no link", async ({ page }) => {
    await page.goto("./");
    await page.getByLabel("Lead", { exact: true }).fill("Lead Exemplo Cadência");
    const link = page.getByTestId("enviar-cadencia");
    const href = await link.getAttribute("href");
    expect(href).toMatch(/\/cadencia-de-prospeccao\/#importar=/);
    const env = readHandoff(href!);
    expect(env).toMatchObject({ v: 1, de: "qualificador-de-leads", para: "cadencia-de-prospeccao", tipo: "lead" });
    expect(env.dados).toMatchObject({ nome: "Lead Exemplo Cadência", temperatura: expect.stringMatching(/quente|morno|frio/) });

    await page.getByLabel("Lead", { exact: true }).fill("");
    await expect(page.getByRole("button", { name: /Enviar para cadência/ })).toBeDisabled();
  });
});

test("modo completo: BANT com radar, prontidão e roteiro", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Resultado BANT" })).toBeVisible();
  await expect(page.locator(".bant .pbar")).toHaveCount(4);
  await expect(page.locator(".ready")).toContainText("Prontidão operacional");
  await page.getByRole("radio", { name: "Simplificado" }).click();
  await expect(page.getByRole("heading", { name: "Resultado", exact: true })).toBeVisible();
});

test("atalhos: ? abre a ajuda e t troca o tema", async ({ page }) => {
  await page.goto("./");
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.keyboard.press("t");
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(before);
  await page.keyboard.press("Shift+?");
  await expect(page.getByRole("dialog")).toBeVisible();
});
