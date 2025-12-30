import { test, expect } from "@playwright/test";

test.describe("Database - Inicialización", () => {
  test("muestra spinner mientras inicializa", async ({ page }) => {
    await page.goto("/");

    // Verificar que aparece el mensaje de inicialización
    const initMessage = page.getByText("Initializing database...");
    await expect(initMessage).toBeVisible();
  });

  test("muestra Database Ready cuando termina", async ({ page }) => {
    await page.goto("/");

    // Esperar a que la DB esté lista
    await expect(page.getByText("Database Ready")).toBeVisible({
      timeout: 15000,
    });

    // Verificar que el spinner ya no está visible
    const initMessage = page.getByText("Initializing database...");
    await expect(initMessage).not.toBeVisible();
  });
});
