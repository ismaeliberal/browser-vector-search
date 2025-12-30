/**
 * Type definitions for the database system
 */

/* eslint-disable  @typescript-eslint/no-explicit-any */

// ============================================================================
// Core Database Types
// ============================================================================

/**
 * Query result type - array of typed results
 */
export type QueryResult<T> = T[];

/**
 * SQLite adapter interface
 */
export interface SQLite {
  init(): Promise<void>;
  query<T = any>(sql: string, params?: any[]): Promise<QueryResult<T>>;
  createSchema(): Promise<void>;
  close(): Promise<void>;
}

// ============================================================================
// Data Model Types
// ============================================================================

/**
 * Item stored in the database
 */
export interface Item {
  id: number;
  title: string;
  description: string;
  created_at: string;
}

/**
 * Search result from database queries
 */
export interface SearchResult {
  id: number;
  title: string;
  description: string;
}

// ============================================================================
// Database System Interface
// ============================================================================

/**
 * Main database system interface
 */
export interface DatabaseSystem {
  /**
   * Ensure database is initialized and schema is created
   */
  ensureDatabase(): Promise<void>;

  /**
   * Add a new item with title and description
   */
  addItem(title: string, description: string): Promise<number>;

  /**
   * Get all items from the database
   */
  getAllItems(): Promise<Item[]>;

  /**
   * Delete an item by ID
   */
  deleteItem(id: number): Promise<void>;

  /**
   * Search items using text matching
   */
  search(query: string, limit?: number): Promise<SearchResult[]>;

  /**
   * Check if database is ready
   */
  isReady(): boolean;

  /**
   * Close the database connection
   */
  close(): Promise<void>;
}

// ============================================================================
// React Context Types
// ============================================================================

/**
 * Database context type for React provider
 */
export interface DbContextType {
  // State
  isReady: boolean;
  isLoading: boolean;
  error: string | null;

  // CRUD operations
  addItem: (title: string, description: string) => Promise<number>;
  getAllItems: () => Promise<Item[]>;
  deleteItem: (id: number) => Promise<void>;

  // Search
  search: (query: string, limit?: number) => Promise<SearchResult[]>;
  isSearching: boolean;
  searchResults: SearchResult[];
  clearSearch: () => void;
}
