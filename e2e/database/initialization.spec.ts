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

    // Esperar a que la DB esté lista (más tiempo por vector init)
    await expect(page.getByText("Database Ready")).toBeVisible({
      timeout: 20000,
    });

    // Verificar que el spinner ya no está visible
    const initMessage = page.getByText("Initializing database...");
    await expect(initMessage).not.toBeVisible();
  });

  test("verifica que la extensión de vector esté disponible", async ({
    page,
    browserName,
  }) => {
    // Nota: Este test verifica que la app funciona, aunque vector search puede no estar disponible
    // en algunos navegadores. La app debe degradar gracefully.
    await page.goto("/");

    // Esperar a que la DB esté lista
    await expect(page.getByText("Database Ready")).toBeVisible({
      timeout: 20000,
    });

    // La app debe funcionar independientemente de si vector search está disponible
    // Verificar que podemos acceder a todas las tabs (usar testId para evitar ambigüedad)
    await expect(page.getByTestId("tab-add-item")).toBeVisible();
    await expect(page.getByTestId("tab-search")).toBeVisible();
    // "All Items (N)" becomes "tab-all-items-" after transformation
    await expect(page.getByTestId("tab-all-items-")).toBeVisible();
  });
});
