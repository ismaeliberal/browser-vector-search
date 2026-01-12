"use client";

/**
 * Database context provider and hook
 * Provides database functionality to React components
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { db } from "./db";
import type { DbContextType, Item, CombinedSearchResults } from "./db.types";

/* eslint-disable  @typescript-eslint/no-explicit-any */

const DbContext = createContext<DbContextType | undefined>(undefined);

/**
 * Database provider component
 * Wraps the application to provide database context
 */
export function DbProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [combinedSearchResults, setCombinedSearchResults] =
    useState<CombinedSearchResults | null>(null);
  const [hasVectorSearch, setHasVectorSearch] = useState(false);

  // Initialize database on mount
  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        setIsLoading(true);
        setError(null);

        await db.ensureDatabase();
        setIsReady(db.isReady());
        setHasVectorSearch(db.hasVectorSearch());
      } catch (err) {
        console.error("❌ Database initialization failed:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to initialize database. Please check the console for more details."
        );
        setIsReady(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeDatabase();

    // Cleanup on unmount
    return () => {
      db.close().catch((err) => {
        console.error("Error closing database:", err);
      });
    };
  }, []);

  // Add item
  const addItem = useCallback(
    async (title: string, description: string): Promise<number> => {
      if (!isReady) {
        throw new Error("Database not ready");
      }

      try {
        const id = await db.addItem(title, description);
        return id;
      } catch (err: any) {
        console.error("Error adding item:", err);
        setError(err.message || "Failed to add item");
        throw err;
      }
    },
    [isReady]
  );

  // Get all items
  const getAllItems = useCallback(async (): Promise<Item[]> => {
    if (!isReady) {
      console.warn("Database not ready");
      return [];
    }

    try {
      const items = await db.getAllItems();
      return items;
    } catch (err: any) {
      console.error("Error getting items:", err);
      setError(err.message || "Failed to get items");
      return [];
    }
  }, [isReady]);

  // Delete item
  const deleteItem = useCallback(
    async (id: number): Promise<void> => {
      if (!isReady) {
        throw new Error("Database not ready");
      }

      try {
        await db.deleteItem(id);
      } catch (err: any) {
        console.error("Error deleting item:", err);
        setError(err.message || "Failed to delete item");
        throw err;
      }
    },
    [isReady]
  );

  // Search with both methods in parallel
  const searchBoth = useCallback(
    async (
      query: string,
      limit: number = 5
    ): Promise<CombinedSearchResults> => {
      if (!isReady) {
        console.warn("Database not ready for search");
        return { text: [], vector: [] };
      }

      if (!query || query.trim().length === 0) {
        setCombinedSearchResults({ text: [], vector: [] });
        return { text: [], vector: [] };
      }

      try {
        setIsSearching(true);
        setError(null);

        const results = await db.searchBoth(query, limit);
        setCombinedSearchResults(results);
        return results;
      } catch (err: any) {
        console.error("Combined search error:", err);
        setError(err.message || "Search failed. Please try again.");
        return { text: [], vector: [] };
      } finally {
        setIsSearching(false);
      }
    },
    [isReady]
  );

  // Clear search results
  const clearSearch = useCallback(() => {
    setCombinedSearchResults(null);
    setError(null);
  }, []);

  // Delete entire database
  const deleteDatabase = useCallback(async (): Promise<void> => {
    try {
      await db.deleteDatabase();
    } catch (err: any) {
      console.error("Error deleting database:", err);
      setError(err.message || "Failed to delete database");
      throw err;
    }
  }, []);

  const value: DbContextType = {
    isReady,
    isLoading,
    error,
    addItem,
    getAllItems,
    deleteItem,
    searchBoth,
    isSearching,
    combinedSearchResults,
    hasVectorSearch,
    clearSearch,
    deleteDatabase,
  };

  return <DbContext.Provider value={value}>{children}</DbContext.Provider>;
}

/**
 * Hook to use the database context
 * Must be used within a DbProvider
 */
export function useDb() {
  const context = useContext(DbContext);
  if (context === undefined) {
    throw new Error("useDb must be used within a DbProvider");
  }
  return context;
}
