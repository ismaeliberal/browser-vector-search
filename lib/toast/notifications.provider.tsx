"use client";

/**
 * Wrapper del proveedor de notificaciones
 * Este componente abstrae el proveedor de la librería de notificaciones
 * para facilitar su sustitución en el futuro.
 */

import { Toaster } from "sonner";

/**
 * Proveedor de notificaciones
 */
export function NotificationsProvider() {
  return <Toaster position="bottom-right" richColors />;
}
