"use client";

/**
 * Database system singleton
 * This module provides a simplified interface for database operations
 * following the same pattern as the notifications system
 */

import { SQLiteAdapter } from "./sqlite-adapter";
import { opfsUtils } from "./opfs-utils";
import { generateEmbeddingCompat } from "@/lib/embeddings/webaiEmbeddings";
import type {
  DatabaseSystem,
  Item,
  SearchResult,
  CombinedSearchResults,
} from "./db.types";

/* eslint-disable  @typescript-eslint/no-explicit-any */

/**
 * Database system singleton implementation
 */
class DatabaseManager implements DatabaseSystem {
  private adapter: SQLiteAdapter | null = null;
  private isInitialized: boolean = false;
  private isVectorReady: boolean = false;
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

      // Always run createSchema - it uses CREATE TABLE IF NOT EXISTS
      // This ensures new tables (like embeddings) are created even if DB already exists
      if (!exists) {
        console.log("📦 Database doesn't exist, creating schema...");
      } else {
        console.log("📦 Database exists, ensuring schema is up to date...");
      }
      await this.adapter.createSchema();

      // Check if vector extension is available
      this.isVectorReady = await this.adapter.isVectorExtensionAvailable();

      if (this.isVectorReady) {
        await this.adapter.initVectorSearch();
        console.log("✅ Database ready with vector search");
      } else {
        console.warn("⚠️ Database ready but vector search unavailable");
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
   * Automatically generates and stores embedding if vector search is available
   */
  async addItem(title: string, description: string): Promise<number> {
    if (!this.isInitialized || !this.adapter) {
      throw new Error("Database not initialized");
    }

    try {
      // Insert item
      const insertResult = await this.adapter.query(
        "INSERT INTO items (title, description) VALUES (?, ?) RETURNING id",
        [title, description]
      );

      const itemId = insertResult[0].id;

      // Generate and store embedding if vector search is available
      if (this.isVectorReady) {
        const combinedText = `${title} ${description}`;
        const result = await generateEmbeddingCompat(combinedText);

        if (!result.success) {
          // Lanzar error si el modelo no está cargado o falla la generación
          throw new Error(
            `Failed to generate embedding: ${result.error}. Item was not added.`
          );
        }

        // Convert array to Float32Array for SQLite
        const embedding = new Float32Array(result.embedding);

        await this.adapter.query(
          "INSERT INTO embeddings (item_id, vector) VALUES (?, ?)",
          [itemId, embedding.buffer]
        );

        console.log(`✅ Item added with ID: ${itemId} (with embedding)`);
      } else {
        console.log(`✅ Item added with ID: ${itemId} (no embedding)`);
      }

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
  async searchText(query: string, limit: number = 5): Promise<SearchResult[]> {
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

      console.log(
        `✅ Text search: Found ${results.length} results for query: "${query}"`
      );
      return results.map((r) => ({ ...r, searchType: "text" as const }));
    } catch (error) {
      console.error("❌ Error during text search:", error);
      throw error;
    }
  }

  /**
   * Search items using vector similarity
   */
  async searchVector(
    query: string,
    limit: number = 5
  ): Promise<SearchResult[]> {
    if (!this.isInitialized || !this.adapter) {
      throw new Error("Database not initialized");
    }

    if (!this.isVectorReady) {
      console.warn("⚠️ Vector search not available");
      return [];
    }

    if (!query || query.trim().length === 0) {
      return [];
    }

    try {
      // Generate embedding for query
      const result = await generateEmbeddingCompat(query);

      if (!result.success) {
        // Lanzar error si el modelo no está cargado o falla la generación
        throw new Error(`Failed to generate query embedding: ${result.error}`);
      }

      // Convert array to Float32Array for SQLite
      const queryVector = new Float32Array(result.embedding);

      // First, check if we need to quantize the embeddings
      // Quantization is needed for vector_quantize_scan to work
      try {
        await this.adapter.query(
          "SELECT vector_quantize('embeddings', 'vector');",
          []
        );
      } catch (quantizeError) {
        // If quantization fails, it might already be quantized or there's no data
        console.log("Quantization skipped or already done");
      }

      // Perform vector search using quantize_scan
      const results = await this.adapter.query(
        `SELECT 
          e.id,
          e.item_id,
          i.title,
          i.description,
          v.distance
        FROM embeddings AS e
        JOIN vector_quantize_scan('embeddings', 'vector', vector_as_f32(?), ?) AS v 
          ON e.id = v.rowid
        JOIN items i 
          ON e.item_id = i.id
        ORDER BY v.distance ASC
        LIMIT ?`,
        [queryVector.buffer, limit, limit]
      );

      // Get min/max distances for normalization
      const distances = results.map((r: any) => r.distance);
      const minDistance = Math.min(...distances);
      const maxDistance = Math.max(...distances);

      const resultsWithScore = results.map((result: any) => {
        const distance = result.distance;

        // Since we're using quantized vectors (int8), distances are scaled
        // The quantization process scales float values to int8 range (-128 to 127)
        // So distances are much larger than normalized L2 distances
        //
        // For ranking purposes, the ORDER is correct (lower distance = more similar)
        // For display, we normalize to 0-1 range using the observed min/max
        const normalizedScore =
          maxDistance > minDistance
            ? 1 - (distance - minDistance) / (maxDistance - minDistance)
            : 1;

        return {
          id: result.item_id,
          title: result.title,
          description: result.description,
          distance: distance,
          score: normalizedScore,
          searchType: "vector" as const,
        };
      });

      console.log(
        `✅ Vector search: Found ${resultsWithScore.length} results for query: "${query}"`
      );
      return resultsWithScore;
    } catch (error) {
      console.error("❌ Error during vector search:", error);
      // Return empty results instead of throwing - graceful degradation
      // This allows text search to still work even if vector search fails
      return [];
    }
  }

  /**
   * Search using both text and vector methods in parallel
   */
  async searchBoth(
    query: string,
    limit: number = 5
  ): Promise<CombinedSearchResults> {
    if (!query || query.trim().length === 0) {
      return { text: [], vector: [] };
    }

    // Run both searches in parallel with individual error handling
    const [textResults, vectorResults] = await Promise.allSettled([
      this.searchText(query, limit),
      this.searchVector(query, limit),
    ]);

    return {
      text: textResults.status === "fulfilled" ? textResults.value : [],
      vector: vectorResults.status === "fulfilled" ? vectorResults.value : [],
    };
  }

  /**
   * Check if manager is ready
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Check if vector search is available
   */
  hasVectorSearch(): boolean {
    return this.isVectorReady;
  }

  /**
   * Close the database
   */
  async close(): Promise<void> {
    if (this.adapter) {
      await this.adapter.close();
      this.adapter = null;
      this.isInitialized = false;
      this.isVectorReady = false;
      console.log("✅ Database closed");
    }
  }

  /**
   * Delete the database completely from OPFS
   * This will close the database and remove all files
   */
  async deleteDatabase(): Promise<void> {
    try {
      // Close the database first
      await this.close();

      // Delete from OPFS
      await opfsUtils.deleteDatabase(this.dbName);

      console.log("✅ Database completely deleted from filesystem");
    } catch (error) {
      console.error("❌ Error deleting database:", error);
      throw error;
    }
  }
}

/**
 * Database system singleton instance
 * Provides a simple interface for database operations
 */
export const db: DatabaseSystem = new DatabaseManager();
