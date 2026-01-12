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
  distance?: number; // Only present in vector search results
  score?: number; // Only present in vector search results (1 - distance)
  searchType?: "text" | "vector"; // Type of search that produced this result
}

/**
 * Combined search results from both text and vector search
 */
export interface CombinedSearchResults {
  text: SearchResult[];
  vector: SearchResult[];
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
   * Search items using traditional text matching (LIKE)
   */
  searchText(query: string, limit?: number): Promise<SearchResult[]>;

  /**
   * Search items using vector similarity
   */
  searchVector(query: string, limit?: number): Promise<SearchResult[]>;

  /**
   * Search using both text and vector methods in parallel
   */
  searchBoth(query: string, limit?: number): Promise<CombinedSearchResults>;

  /**
   * Check if database is ready
   */
  isReady(): boolean;

  /**
   * Check if vector search is available
   */
  hasVectorSearch(): boolean;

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
  searchBoth: (query: string, limit?: number) => Promise<CombinedSearchResults>;
  isSearching: boolean;
  combinedSearchResults: CombinedSearchResults | null;
  hasVectorSearch: boolean;
  clearSearch: () => void;
}
