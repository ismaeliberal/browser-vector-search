import { test, expect } from "@playwright/test";
import { waitForDatabaseReady, goToTab } from "../fixtures/test-helpers";

test.describe("UI - Navegación", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await waitForDatabaseReady(page);
  });

  test("tab Add Item activo por defecto", async ({ page }) => {
    // Verificar que el tab Add Item existe
    const addItemTab = page.getByRole("button", { name: "Add Item" }).first();
    await expect(addItemTab).toBeVisible();

    // Verificar que el formulario de añadir item está visible
    await expect(page.getByLabel("Title")).toBeVisible();
    await expect(page.getByLabel("Description")).toBeVisible();
    await expect(
      page.locator("form").getByRole("button", { name: "Add Item" })
    ).toBeVisible();
  });

  test("estado del formulario se preserva al cambiar tabs", async ({
    page,
  }) => {
    const testTitle = "Preserved Title";
    const testDescription = "Preserved Description";

    // Llenar el formulario en Add Item tab
    await page.getByLabel("Title").fill(testTitle);
    await page.getByLabel("Description").fill(testDescription);

    // Cambiar al tab Search
    await goToTab(page, "Search");

    // Verificar que estamos en Search (campo de búsqueda visible)
    await expect(page.getByLabel("Search Query")).toBeVisible();

    // Volver al tab Add Item
    await goToTab(page, "Add Item");

    // Verificar que los datos se preservaron
    await expect(page.getByLabel("Title")).toHaveValue(testTitle);
    await expect(page.getByLabel("Description")).toHaveValue(testDescription);
  });

  test("cambia correctamente entre todos los tabs", async ({ page }) => {
    // Verificar que empezamos en Add Item
    await expect(page.getByLabel("Title")).toBeVisible();

    // Cambiar a Search
    await goToTab(page, "Search");
    await expect(page.getByLabel("Search Query")).toBeVisible();

    // Cambiar a All Items
    await goToTab(page, /All Items/);
    await expect(
      page.getByText("No items yet. Add some items to get started!")
    ).toBeVisible();

    // Volver a Add Item
    await goToTab(page, "Add Item");
    await expect(page.getByLabel("Title")).toBeVisible();
  });
});
