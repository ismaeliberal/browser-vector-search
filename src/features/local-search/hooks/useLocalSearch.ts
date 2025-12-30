"use client";

import { useState, useEffect } from "react";
import { useDb } from "@/lib/database";
import { notifications } from "@/lib/toast";
import type { Item, TabType } from "../types/local-search.types";

export function useLocalSearch() {
  const db = useDb();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("add");

  // Load items on mount and when ready
  useEffect(() => {
    if (db.isReady) {
      loadItems();
    }
  }, [db.isReady]);

  const loadItems = async () => {
    try {
      const allItems = await db.getAllItems();
      setItems(allItems);
    } catch (err) {
      console.error("Error loading items:", err);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    try {
      await db.addItem(title, description);
      setTitle("");
      setDescription("");
      await loadItems();
      notifications.success("Item añadido correctamente!");
    } catch (err) {
      notifications.error(
        "Error al añadir el item. Revisa la consola para más detalles."
      );
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      await db.search(searchQuery, 10);
    } catch (err) {
      console.error("Search error:", err);
    }
  };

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
    // DB state
    isReady: db.isReady,
    isLoading: db.isLoading,
    error: db.error,
    isSearching: db.isSearching,
    searchResults: db.searchResults,
    clearSearch: db.clearSearch,

    // Form state
    title,
    setTitle,
    description,
    setDescription,
    searchQuery,
    setSearchQuery,

    // Items state
    items,

    // Tab state
    activeTab,
    setActiveTab,

    // Actions
    loadItems,
    handleAddItem,
    handleSearch,
    handleDeleteItem,
  };
}
