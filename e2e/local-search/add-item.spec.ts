import { test, expect } from "@playwright/test";
import { waitForDatabaseReady, goToTab } from "../fixtures/test-helpers";

test.describe("Local Search - Añadir Item", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await waitForDatabaseReady(page);
  });

  test("añade item correctamente", async ({ page }) => {
    const testTitle = "Test Item Title";
    const testDescription = "Test Item Description";

    // Verificar que estamos en el tab Add Item por defecto
    const addItemTab = page.getByRole("button", { name: "Add Item" }).first();
    await expect(addItemTab).toBeVisible();

    // Llenar el formulario
    await page.getByLabel("Title").fill(testTitle);
    await page.getByLabel("Description").fill(testDescription);

    // Submit el formulario (botón dentro del form)
    await page
      .locator("form")
      .getByRole("button", { name: "Add Item" })
      .click();

    // Verificar toast de éxito
    await expect(page.getByText("Item añadido correctamente!")).toBeVisible();

    // Verificar que el formulario se limpió
    await expect(page.getByLabel("Title")).toHaveValue("");
    await expect(page.getByLabel("Description")).toHaveValue("");

    // Ir a la lista y verificar que el item aparece
    await goToTab(page, /All Items/);
    await expect(page.getByText(testTitle)).toBeVisible();
    await expect(page.getByText(testDescription)).toBeVisible();
  });

  test("no permite añadir con campos vacíos", async ({ page }) => {
    // Botón de submit dentro del formulario
    const addButton = page
      .locator("form")
      .getByRole("button", { name: "Add Item" });

    // Intentar submit sin llenar nada (validación HTML5)
    await addButton.click();

    // Verificar que el campo title tiene validación required
    const titleInput = page.getByLabel("Title");
    await expect(titleInput).toHaveAttribute("required");

    // Llenar solo el título
    await titleInput.fill("Only title");
    await addButton.click();

    // Verificar que el campo description tiene validación required
    const descriptionInput = page.getByLabel("Description");
    await expect(descriptionInput).toHaveAttribute("required");

    // No debería haber toast de éxito
    await expect(
      page.getByText("Item añadido correctamente!")
    ).not.toBeVisible();
  });
});
