import { expect, type Page } from "@playwright/test";

/**
 * Esperar que la DB esté lista
 */
export async function waitForDatabaseReady(page: Page) {
  await expect(page.getByText("Database Ready")).toBeVisible({
    timeout: 20000,
  });
  // Esperar un tick adicional para asegurar que la DB está completamente lista
  await page.waitForTimeout(100);
}

/**
 * Añadir un item de prueba y esperar a que se complete la operación
 */
export async function addTestItem(
  page: Page,
  title: string,
  description: string,
  options: { waitForToast?: boolean } = {}
) {
  const { waitForToast = true } = options;
  
  // Asegurarse de que estamos en el tab Add Item
  const addItemTab = page.getByRole("button", { name: "Add Item" }).first();
  await addItemTab.click();
  
  // Esperar a que el tab esté activo
  await page.waitForTimeout(100);

  // Llenar el formulario con esperas entre campos
  const titleInput = page.getByLabel("Title");
  const descriptionInput = page.getByLabel("Description");
  
  await titleInput.fill(title);
  await page.waitForTimeout(50);
  await descriptionInput.fill(description);
  await page.waitForTimeout(50);

  // Click en el botón de submit
  const submitButton = page.locator("form").getByRole("button", { name: "Add Item" });
  await submitButton.click();

  if (waitForToast) {
    // Esperar a que aparezca el toast de éxito
    await expect(page.getByText("Item añadido correctamente!")).toBeVisible({
      timeout: 5000,
    });
    
    // Esperar a que el toast desaparezca completamente para evitar race conditions
    await expect(page.getByText("Item añadido correctamente!")).not.toBeVisible({
      timeout: 8000,
    });
  }
  
  // Pequeña pausa para asegurar que el estado se actualizó
  await page.waitForTimeout(100);
}

/**
 * Navegar a tab y esperar a que se active
 */
export async function goToTab(page: Page, tabName: string | RegExp) {
  const tab = page.getByRole("button", { name: tabName });
  await tab.click();
  
  // Esperar un momento para que el contenido del tab se cargue
  await page.waitForTimeout(200);
}

/**
 * Esperar a que aparezca un toast con el mensaje especificado
 */
export async function waitForToast(page: Page, message: string) {
  await expect(page.getByText(message)).toBeVisible({ timeout: 5000 });
}

/**
 * Esperar a que un toast desaparezca
 */
export async function waitForToastToDisappear(page: Page, message: string) {
  await expect(page.getByText(message)).not.toBeVisible({ timeout: 8000 });
}

/**
 * Contar el número de items en la lista
 */
export async function getItemsCount(page: Page): Promise<number> {
  const allItemsTab = page.getByRole("button", { name: /All Items/ });
  await allItemsTab.waitFor({ state: "visible" });
  const text = await allItemsTab.textContent();
  const match = text?.match(/All Items \((\d+)\)/);
  return match ? parseInt(match[1], 10) : 0;
}

/**
 * Limpiar la base de datos ejecutando código en el navegador
 */
export async function clearDatabase(page: Page) {
  // Ejecutar código en el contexto del navegador para limpiar la DB
  await page.evaluate(async () => {
    try {
      // Acceder a IndexedDB y eliminar todas las bases de datos relacionadas con SQLite
      const databases = await indexedDB.databases();
      for (const db of databases) {
        if (db.name) {
          indexedDB.deleteDatabase(db.name);
        }
      }
      
      // Limpiar OPFS si está disponible
      if ('storage' in navigator && 'getDirectory' in navigator.storage) {
        const root = await navigator.storage.getDirectory();
        // @ts-ignore - OPFS API
        for await (const entry of root.values()) {
          await root.removeEntry(entry.name, { recursive: true });
        }
      }
    } catch (error) {
      console.error('Error limpiando la base de datos:', error);
    }
  });
  
  // Esperar un momento para que se complete la limpieza
  await page.waitForTimeout(500);
}

/**
 * Esperar a que el contador de items se actualice
 */
export async function waitForItemCount(page: Page, expectedCount: number) {
  await expect(
    page.getByRole("button", { name: new RegExp(`All Items \\(${expectedCount}\\)`) })
  ).toBeVisible({ timeout: 5000 });
}
