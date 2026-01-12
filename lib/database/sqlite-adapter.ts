"use client";
/* eslint-disable  @typescript-eslint/no-explicit-any */

/// <reference path="./index.d.ts" />
import { SQLite, QueryResult } from "./db.types";

/**
 * SQLite WASM adapter for browser-based database operations
 * Uses sqlite3-wasm with OPFS for persistent storage
 */
export class SQLiteAdapter implements SQLite {
  private dbPromise: Promise<
    (command: string, params: any) => Promise<any>
  > | null = null;
  private dbId: string | null = null;

  constructor(
    private dbName: string,
    private options: { debug?: boolean } = {}
  ) {
    this.options.debug = options.debug ?? false;
  }

  private log(...args: any[]): void {
    if (this.options.debug) {
      console.log(...args);
    }
  }

  async init(): Promise<void> {
    if (this.dbPromise) return;

    try {
      this.dbPromise = this.initializeDatabase();
      await this.dbPromise;
    } catch (err) {
      console.error("Failed to initialize database:", err);
      throw err;
    }
  }

  private async initializeDatabase(): Promise<
    (command: string, params: any) => Promise<any>
  > {
    this.log("Loading and initializing SQLite3 module...");

    const promiser = await this.getPromiser();
    this.log("Done initializing. Opening database...");

    const openResponse = await this.openDatabase(promiser);
    this.dbId = openResponse.result.dbId;

    this.log("Database initialized successfully");
    return promiser;
  }

  private async getPromiser(): Promise<
    (command: string, params: any) => Promise<any>
  > {
    return new Promise<(command: string, params: any) => Promise<any>>(
      (resolve, reject) => {
        // Load the worker script from public folder
        if (!(globalThis as any).sqlite3Worker1Promiser) {
          this.log("Loading sqlite3-worker1-promiser.js from public folder...");

          const script = document.createElement("script");
          script.src = "/sqlite3-worker1-promiser.js";
          script.async = true;

          script.onload = () => {
            this.log("Worker script loaded successfully");
            const sqlite3Worker1Promiser = (globalThis as any)
              .sqlite3Worker1Promiser;

            if (!sqlite3Worker1Promiser) {
              reject(
                new Error(
                  "sqlite3Worker1Promiser is not available after loading script."
                )
              );
              return;
            }

            sqlite3Worker1Promiser({
              onready: (
                promiser: (command: string, params: any) => Promise<any>
              ) => resolve(promiser),
              onerror: (error: any) => reject(error),
            });
          };

          script.onerror = (error) => {
            reject(
              new Error(`Failed to load sqlite3-worker1-promiser.js: ${error}`)
            );
          };

          document.head.appendChild(script);
        } else {
          // Script already loaded
          const sqlite3Worker1Promiser = (globalThis as any)
            .sqlite3Worker1Promiser;

          sqlite3Worker1Promiser({
            onready: (
              promiser: (command: string, params: any) => Promise<any>
            ) => resolve(promiser),
            onerror: (error: any) => reject(error),
          });
        }
      }
    );
  }

  private async openDatabase(
    promiser: (command: string, params: any) => Promise<any>
  ): Promise<any> {
    try {
      const response = await promiser("open", {
        filename: `file:${this.dbName}.sqlite3?vfs=opfs`,
      });
      this.log("OPFS database opened:", response.result.filename);
      return response;
    } catch (opfsError) {
      console.warn(
        "OPFS is not available, falling back to in-memory database:",
        opfsError
      );
      const response = await promiser("open", { filename: ":memory:" });
      this.log("In-memory database opened");
      return response;
    }
  }

  async query<T = any>(
    sql: string,
    params: any[] = []
  ): Promise<QueryResult<T>> {
    const promiser = await this.getPromiserOrThrow();
    const result = await promiser("exec", {
      sql,
      bind: params,
      rowMode: "object",
      dbId: this.dbId,
    });
    this.log("Query executed:", result);
    return result.result.resultRows || [];
  }

  async close(): Promise<void> {
    if (this.dbId) {
      const promiser = await this.getPromiserOrThrow();
      await promiser("close", { dbId: this.dbId });
      this.dbId = null;
      this.dbPromise = null;
    }
  }

  async createSchema(): Promise<void> {
    this.log("Creating database schema...");

    // Create items table
    await this.query(
      `CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`,
      []
    );

    // Create embeddings table for vector search
    await this.query(
      `CREATE TABLE IF NOT EXISTS embeddings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_id INTEGER NOT NULL,
        vector BLOB NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
      )`,
      []
    );

    this.log("✅ Schema created successfully");
  }

  /**
   * Check if vector extension is available
   */
  async isVectorExtensionAvailable(): Promise<boolean> {
    try {
      const result = await this.query("SELECT vector_version();", []);
      return result && result.length > 0 && result[0]["vector_version()"];
    } catch (error) {
      console.error("Vector extension not available:", error);
      return false;
    }
  }

  /**
   * Initialize vector search for embeddings table
   */
  async initVectorSearch(): Promise<void> {
    try {
      this.log("Initializing vector search...");
      // Initialize the vector index with FLOAT32 type and 1024 dimensions (Qwen3)
      await this.query(
        "SELECT vector_init('embeddings', 'vector', 'type=FLOAT32,dimension=1024');",
        []
      );
      this.log("✅ Vector search initialized");
    } catch (error) {
      console.error("Error initializing vector search:", error);
      throw error;
    }
  }

  private async getPromiserOrThrow(): Promise<
    (command: string, params: any) => Promise<any>
  > {
    if (!this.dbPromise) {
      throw new Error("Database not initialized. Call init() first.");
    }
    return this.dbPromise;
  }
}
