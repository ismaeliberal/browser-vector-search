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
import type { DbContextType, Item, SearchResult } from "./db.types";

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
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  // Initialize database on mount
  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        setIsLoading(true);
        setError(null);

        await db.ensureDatabase();
        setIsReady(db.isReady());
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

  // Search
  const search = useCallback(
    async (query: string, limit: number = 5): Promise<SearchResult[]> => {
      if (!isReady) {
        console.warn("Database not ready for search");
        return [];
      }

      if (!query || query.trim().length === 0) {
        setSearchResults([]);
        return [];
      }

      try {
        setIsSearching(true);
        setError(null);

        const results = await db.search(query, limit);

        setSearchResults(results);
        return results;
      } catch (err: any) {
        console.error("Search error:", err);
        setError(err.message || "Search failed. Please try again.");
        return [];
      } finally {
        setIsSearching(false);
      }
    },
    [isReady]
  );

  // Clear search results
  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setError(null);
  }, []);

  const value: DbContextType = {
    isReady,
    isLoading,
    error,
    addItem,
    getAllItems,
    deleteItem,
    search,
    isSearching,
    searchResults,
    clearSearch,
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
