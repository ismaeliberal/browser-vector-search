/**
 * Interfaz del sistema de notificaciones
 */
export interface NotificationSystem {
  /**
   * Muestra una notificación de éxito
   */
  success: (message: string) => void;

  /**
   * Muestra una notificación de error
   */
  error: (message: string) => void;
}
