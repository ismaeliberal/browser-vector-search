import { test, expect } from "@playwright/test";
import {
  waitForDatabaseReady,
  addTestItem,
  goToTab,
} from "../fixtures/test-helpers";

test.describe("Database - Persistencia OPFS", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await waitForDatabaseReady(page);
  });

  test("datos persisten tras recargar página", async ({ page }) => {
    const testTitle = "Test Persistence Item";
    const testDescription = "This item should persist after reload";

    // Añadir un item
    await addTestItem(page, testTitle, testDescription);

    // Recargar la página
    await page.reload();
    await waitForDatabaseReady(page);

    // Ir a la lista de items
    await goToTab(page, /All Items/);

    // Verificar que el item existe usando data-testid
    await expect(page.getByTestId("item-title").filter({ hasText: testTitle })).toBeVisible();
    await expect(page.getByTestId("item-description").filter({ hasText: testDescription })).toBeVisible();
  });

  test("múltiples items persisten correctamente", async ({ page }) => {
    const items = [
      { title: "Item 1", description: "Description 1" },
      { title: "Item 2", description: "Description 2" },
      { title: "Item 3", description: "Description 3" },
    ];

    // Añadir 3 items - addTestItem ahora maneja la espera del toast
    for (const item of items) {
      await addTestItem(page, item.title, item.description);
    }

    // Recargar la página
    await page.reload();
    await waitForDatabaseReady(page);

    // Ir a la lista de items
    await goToTab(page, /All Items/);

    // Verificar que todos los items existen usando data-testid
    const itemTitles = page.getByTestId("item-title");
    for (const item of items) {
      await expect(itemTitles.filter({ hasText: item.title })).toBeVisible();
    }

    // Verificar el contador
    await expect(
      page.getByRole("button", { name: /All Items \(3\)/ })
    ).toBeVisible();
  });
});
