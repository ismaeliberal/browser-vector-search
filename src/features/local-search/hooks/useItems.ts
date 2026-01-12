"use client";

import { useState, useEffect } from "react";
import { notifications } from "@/lib/toast";
import type { Item } from "../types/local-search.types";
import type { DbContextType } from "@/lib/database/db.types";

interface UseItemsProps {
  db: DbContextType;
}

export function useItems({ db }: UseItemsProps) {
  const [items, setItems] = useState<Item[]>([]);

  const loadItems = async () => {
    try {
      const allItems = await db.getAllItems();
      setItems(allItems);
    } catch (err) {
      console.error("Error loading items:", err);
    }
  };

  // Load items on mount and when ready
  useEffect(() => {
    if (db.isReady) {
      loadItems();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db.isReady]);

  const handleDeleteItem = async (id: number) => {
    if (!confirm("Are you sure you want to delete this item?")) return;

    try {
      await db.deleteItem(id);
      await loadItems();
      notifications.success("Item eliminado correctamente!");
    } catch (err) {
      notifications.error(
        "Error al eliminar el item. Revisa la consola para más detalles."
      );
    }
  };

  return {
    items,
    loadItems,
    handleDeleteItem,
  };
}
