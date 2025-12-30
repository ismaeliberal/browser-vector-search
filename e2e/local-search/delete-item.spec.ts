import { test, expect } from "@playwright/test";
import {
  waitForDatabaseReady,
  addTestItem,
  goToTab,
} from "../fixtures/test-helpers";

test.describe("Local Search - Eliminar Item", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await waitForDatabaseReady(page);
  });

  test("elimina item correctamente", async ({ page }) => {
    const testTitle = "Item to Delete";
    const testDescription = "This will be deleted";

    // Añadir un item
    await addTestItem(page, testTitle, testDescription);

    // Verificar contador en 1
    await expect(
      page.getByRole("button", { name: "All Items (1)" })
    ).toBeVisible();

    // Ir a la lista
    await goToTab(page, /All Items/);
    await expect(page.getByTestId("item-title")).toContainText(testTitle);

    // Configurar handler para aceptar el diálogo de confirmación ANTES de hacer click
    page.on("dialog", (dialog) => dialog.accept());

    // Click en Delete
    await page.getByTestId("delete-button").click();

    // Verificar toast de éxito
    await expect(page.getByText("Item eliminado correctamente!")).toBeVisible();

    // Verificar que el item desapareció
    await expect(page.getByTestId("item-title").filter({ hasText: testTitle })).not.toBeVisible();

    // Verificar contador actualizado a 0
    await expect(
      page.getByRole("button", { name: "All Items (0)" })
    ).toBeVisible();

    // Verificar mensaje de lista vacía
    await expect(
      page.getByText("No items yet. Add some items to get started!")
    ).toBeVisible();
  });

  test("no elimina si cancela confirmación", async ({ page }) => {
    const testTitle = "Item to Keep";
    const testDescription = "This will NOT be deleted";

    // Añadir un item
    await addTestItem(page, testTitle, testDescription);

    // Ir a la lista
    await goToTab(page, /All Items/);
    await expect(page.getByTestId("item-title")).toContainText(testTitle);

    // Configurar handler para RECHAZAR el diálogo de confirmación
    page.on("dialog", (dialog) => dialog.dismiss());

    // Click en Delete
    await page.getByTestId("delete-button").click();

    // Verificar que el item todavía existe (con timeout explícito)
    await expect(page.getByTestId("item-title")).toContainText(testTitle, { timeout: 3000 });
    await expect(page.getByTestId("item-description")).toContainText(testDescription);

    // Verificar contador sigue en 1
    await expect(
      page.getByRole("button", { name: "All Items (1)" })
    ).toBeVisible();

    // NO debería haber toast de éxito
    await expect(
      page.getByText("Item eliminado correctamente!")
    ).not.toBeVisible();
  });
});
