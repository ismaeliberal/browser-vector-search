import { test, expect } from "@playwright/test";
import {
  waitForDatabaseReady,
  addTestItem,
  goToTab,
} from "../fixtures/test-helpers";

test.describe("Local Search - Búsqueda", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await waitForDatabaseReady(page);
  });

  test("busca por título (case-insensitive)", async ({ page }) => {
    const testTitle = "UNIQUE Test Title";
    const testDescription = "Some description";

    // Añadir un item
    await addTestItem(page, testTitle, testDescription);

    // Ir al tab de búsqueda
    await goToTab(page, "Search");

    // Buscar con lowercase
    await page.getByLabel("Search Query").fill("unique test");
    await page.locator("form").getByRole("button", { name: "Search" }).click();

    // Verificar que aparecen las secciones de búsqueda
    await expect(page.getByText("Text Search")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("Vector Search")).toBeVisible({
      timeout: 5000,
    });

    // Verificar que aparece el resultado en texto
    await expect(
      page.getByTestId("item-title").filter({ hasText: testTitle })
    ).toBeVisible();
  });

  test("busca por descripción", async ({ page }) => {
    const testTitle = "Generic Title";
    const testDescription = "SPECIAL description content";

    // Añadir un item
    await addTestItem(page, testTitle, testDescription);

    // Ir al tab de búsqueda
    await goToTab(page, "Search");

    // Buscar por palabra de la descripción
    await page.getByLabel("Search Query").fill("special description");
    await page.locator("form").getByRole("button", { name: "Search" }).click();

    // Verificar que aparecen las secciones de búsqueda
    await expect(page.getByText("Text Search")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("Vector Search")).toBeVisible({
      timeout: 5000,
    });

    // Verificar que aparece el resultado
    await expect(
      page.getByTestId("item-title").filter({ hasText: testTitle })
    ).toBeVisible();
    await expect(
      page.getByTestId("item-description").filter({ hasText: testDescription })
    ).toBeVisible();
  });

  test("no muestra resultados si no hay coincidencias", async ({ page }) => {
    // Añadir un item
    await addTestItem(page, "Normal Item", "Normal Description");

    // Ir al tab de búsqueda
    await goToTab(page, "Search");

    // Buscar término que no existe
    await page.getByLabel("Search Query").fill("nonexistentterm12345");
    await page.locator("form").getByRole("button", { name: "Search" }).click();

    // Esperar un momento para que la búsqueda se complete
    await page.waitForTimeout(1000);

    // Verificar que NO aparecen las secciones de resultados (porque no hay ningún resultado)
    await expect(page.getByText("Text Search")).not.toBeVisible();
    await expect(page.getByText("Vector Search")).not.toBeVisible();
  });

  test("botón Clear limpia resultados", async ({ page }) => {
    const testTitle = "Clearable Item";
    const testDescription = "Test description";

    // Añadir un item
    await addTestItem(page, testTitle, testDescription);

    // Ir al tab de búsqueda
    await goToTab(page, "Search");

    // Realizar búsqueda
    await page.getByLabel("Search Query").fill("clearable");
    await page.locator("form").getByRole("button", { name: "Search" }).click();

    // Verificar que hay resultados
    await expect(page.getByText("Text Search")).toBeVisible({ timeout: 5000 });
    await expect(
      page.getByTestId("item-title").filter({ hasText: testTitle })
    ).toBeVisible();

    // Click en Clear
    await page.getByRole("button", { name: "Clear" }).click();

    // Verificar que los resultados desaparecieron
    await expect(page.getByText("Text Search")).not.toBeVisible();
    await expect(
      page.getByTestId("item-title").filter({ hasText: testTitle })
    ).not.toBeVisible();
  });
});
