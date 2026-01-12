"use client";

import { notifications } from "@/lib/toast";
import type { DbContextType } from "@/lib/database/db.types";

interface UseAddItemFormProps {
  db: DbContextType;
  onItemAdded?: () => void;
}

export function useAddItemForm({ db, onItemAdded }: UseAddItemFormProps) {
  const handleAddItem = async (title: string, description: string) => {
    try {
      await db.addItem(title, description);
      await onItemAdded?.();
      notifications.success("Item añadido correctamente!");
    } catch (err) {
      notifications.error(
        "Error al añadir el item. Revisa la consola para más detalles."
      );
    }
  };

  const addItem = async (itemTitle: string, itemDescription: string) => {
    if (!itemTitle.trim() || !itemDescription.trim()) {
      throw new Error("Title and description are required");
    }
    await db.addItem(itemTitle, itemDescription);
  };

  return {
    handleAddItem,
    addItem,
  };
}
