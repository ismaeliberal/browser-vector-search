"use client";

/**
 * Database system singleton
 * This module provides a simplified interface for database operations
 * following the same pattern as the notifications system
 */

import { SQLiteAdapter } from "./sqlite-adapter";
import { opfsUtils } from "./opfs-utils";
import type { DatabaseSystem, Item, SearchResult } from "./db.types";

/* eslint-disable  @typescript-eslint/no-explicit-any */

/**
 * Database system singleton implementation
 */
class DatabaseManager implements DatabaseSystem {
  private adapter: SQLiteAdapter | null = null;
  private isInitialized: boolean = false;
  private readonly dbName: string = "bdprueba";

  /**
   * Ensure database is initialized and schema is created
   */
  async ensureDatabase(): Promise<void> {
    try {
      console.log("🔄 Initializing database...");

      const exists = await opfsUtils.databaseExists(this.dbName);

      // Initialize SQLiteAdapter instance
      this.adapter = new SQLiteAdapter(this.dbName, { debug: true });
      await this.adapter.init();

      if (!exists) {
        console.log("📦 Database doesn't exist, creating schema...");
        await this.adapter.createSchema();
      }

      this.isInitialized = true;
      console.log("✅ Database initialized successfully");
    } catch (error) {
      console.error("❌ Error initializing database:", error);
      throw error;
    }
  }

  /**
   * Add a new item with title and description
   * Automatically generates and stores embedding
   */
  async addItem(title: string, description: string): Promise<number> {
    if (!this.isInitialized || !this.adapter) {
      throw new Error("Database not initialized");
    }

    try {
      const insertResult = await this.adapter.query(
        "INSERT INTO items (title, description) VALUES (?, ?) RETURNING id",
        [title, description]
      );

      const itemId = insertResult[0].id;

      console.log(`✅ Item added with ID: ${itemId}`);
      return itemId;
    } catch (error) {
      console.error("❌ Error adding item:", error);
      throw error;
    }
  }

  /**
   * Get all items
   */
  async getAllItems(): Promise<Item[]> {
    if (!this.isInitialized || !this.adapter) {
      throw new Error("Database not initialized");
    }

    try {
      const results = await this.adapter.query(
        "SELECT * FROM items ORDER BY created_at DESC",
        []
      );
      return results as Item[];
    } catch (error) {
      console.error("❌ Error getting items:", error);
      throw error;
    }
  }

  /**
   * Delete an item (cascade deletes embedding)
   */
  async deleteItem(id: number): Promise<void> {
    if (!this.isInitialized || !this.adapter) {
      throw new Error("Database not initialized");
    }

    try {
      await this.adapter.query("DELETE FROM items WHERE id = ?", [id]);
      console.log(`✅ Item ${id} deleted`);
    } catch (error) {
      console.error("❌ Error deleting item:", error);
      throw error;
    }
  }

  /**
   * Search items using traditional text matching (LIKE)
   * Searches in both title and description fields
   */
  async search(query: string, limit: number = 5): Promise<SearchResult[]> {
    if (!this.isInitialized || !this.adapter) {
      throw new Error("Database not initialized");
    }

    if (!query || query.trim().length === 0) {
      return [];
    }

    try {
      // Prepare search pattern for LIKE operator
      const searchPattern = `%${query}%`;

      // Perform text search with relevance ordering
      const results = await this.adapter.query(
        `SELECT
          id,
          title,
          description
        FROM items
        WHERE title LIKE ? OR description LIKE ?
        ORDER BY
          CASE
            WHEN title LIKE ? THEN 1
            WHEN description LIKE ? THEN 2
            ELSE 3
          END,
          created_at DESC
        LIMIT ?`,
        [searchPattern, searchPattern, searchPattern, searchPattern, limit]
      );

      console.log(`✅ Found ${results.length} results for query: "${query}"`);
      return results as SearchResult[];
    } catch (error) {
      console.error("❌ Error during search:", error);
      throw error;
    }
  }

  /**
   * Check if manager is ready
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Close the database
   */
  async close(): Promise<void> {
    if (this.adapter) {
      await this.adapter.close();
      this.adapter = null;
      this.isInitialized = false;
      console.log("✅ Database closed");
    }
  }
}

/**
 * Database system singleton instance
 * Provides a simple interface for database operations
 */
export const db: DatabaseSystem = new DatabaseManager();
