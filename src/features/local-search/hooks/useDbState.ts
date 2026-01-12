"use client";

import { useDb } from "@/lib/database";

export function useDbState() {
  const db = useDb();

  return {
    // Estados
    isDbReady: db.isReady,
    isLoading: db.isLoading,
    error: db.error,
    isSearching: db.isSearching,
    combinedSearchResults: db.combinedSearchResults,
    hasVectorSearch: db.hasVectorSearch,

    // Métodos
    searchBoth: db.searchBoth,
    clearSearch: db.clearSearch,
    deleteDatabase: db.deleteDatabase,

    // Instancia completa (para hooks que la necesiten)
    db,
  };
}
