/**
 * Wrapper para notificaciones toast
 * Este archivo abstrae la librería de notificaciones para facilitar
 * su sustitución en el futuro sin modificar el resto del código.
 */

import { toast } from "sonner";
import type { NotificationSystem } from "./notifications.types";

/**
 * Sistema de notificaciones
 */
export const notifications: NotificationSystem = {
  /**
   * Muestra una notificación de éxito
   */
  success: (message: string): void => {
    toast.success(message);
  },

  /**
   * Muestra una notificación de error
   */
  error: (message: string): void => {
    toast.error(message);
  },
};
