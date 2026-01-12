"use client";

/**
 * OPFS (Origin Private File System) utilities for SQLite database management
 */

/**
 * Check if a database exists in OPFS
 * @param dbName - Name of the database (without extension)
 */
const databaseExists = async (dbName: string): Promise<boolean> => {
  try {
    const rootDir = await navigator.storage.getDirectory();
    const filename = `${dbName}.sqlite3`;
    await rootDir.getFileHandle(filename);
    return true;
  } catch (error) {
    // File doesn't exist
    return false;
  }
};

/**
 * Delete a database from OPFS
 * @param dbName - Name of the database (without extension)
 */
const deleteDatabase = async (dbName: string): Promise<void> => {
  try {
    const rootDir = await navigator.storage.getDirectory();
    const filename = `${dbName}.sqlite3`;
    await rootDir.removeEntry(filename);
    console.log(`✅ Database ${filename} deleted from OPFS`);
  } catch (error) {
    console.error(`❌ Error deleting database ${dbName}:`, error);
    throw error;
  }
};

export const opfsUtils = {
  databaseExists,
  deleteDatabase,
};
