"use client";

import { useDb } from "@/lib/database";

export function useDbState() {
  const db = useDb();

  return {
    isReady: db.isReady,
    isLoading: db.isLoading,
    error: db.error,
    isSearching: db.isSearching,
    combinedSearchResults: db.combinedSearchResults,
    hasVectorSearch: db.hasVectorSearch,
    clearSearch: db.clearSearch,
    db,
  };
}
