import { test, expect } from "@playwright/test";
import {
  waitForDatabaseReady,
  addTestItem,
  goToTab,
} from "../fixtures/test-helpers";

test.describe("Local Search - Lista de Items", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await waitForDatabaseReady(page);
  });

  test("muestra mensaje si no hay items", async ({ page }) => {
    // Ir al tab de lista
    await goToTab(page, /All Items/);

    // Verificar mensaje de lista vacía
    await expect(
      page.getByText("No items yet. Add some items to get started!")
    ).toBeVisible();
  });

  test("contador de items se actualiza", async ({ page }) => {
    // Verificar contador inicial en 0
    await expect(
      page.getByRole("button", { name: "All Items (0)" })
    ).toBeVisible();

    // Añadir primer item
    await addTestItem(page, "Item 1", "Description 1");

    // Verificar contador en 1
    await expect(
      page.getByRole("button", { name: "All Items (1)" })
    ).toBeVisible();

    // Añadir segundo item
    await addTestItem(page, "Item 2", "Description 2");

    // Verificar contador en 2
    await expect(
      page.getByRole("button", { name: "All Items (2)" })
    ).toBeVisible();

    // Ir a la lista y verificar que están ambos items
    await goToTab(page, /All Items/);
    const itemTitles = page.getByTestId("item-title");
    await expect(itemTitles.filter({ hasText: "Item 1" })).toBeVisible();
    await expect(itemTitles.filter({ hasText: "Item 2" })).toBeVisible();
  });

  test("items ordenados por fecha descendente", async ({ page }) => {
    const items = [
      { title: "First Item", description: "Added first" },
      { title: "Second Item", description: "Added second" },
      { title: "Third Item", description: "Added third" },
    ];

    // Añadir items - la función addTestItem ahora espera a que el toast desaparezca
    for (const item of items) {
      await addTestItem(page, item.title, item.description);
    }

    // Ir a la lista
    await goToTab(page, /All Items/);

    // Usar selector más estable con data-testid
    const itemCards = page.getByTestId("item-card");
    const count = await itemCards.count();

    // Verificar que hay 3 items
    expect(count).toBe(3);

    // El más reciente (Third Item) debería aparecer primero
    const firstCard = itemCards.first();
    await expect(firstCard.getByTestId("item-title")).toContainText("Third Item");

    // El más antiguo (First Item) debería aparecer último
    const lastCard = itemCards.last();
    await expect(lastCard.getByTestId("item-title")).toContainText("First Item");
  });
});
