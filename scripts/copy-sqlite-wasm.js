#!/usr/bin/env node

/**
 * Script to copy SQLite WASM files from node_modules to public folder
 * This is needed because the worker needs direct access to these files
 */

const fs = require("fs");
const path = require("path");

const sourceDir = path.join(
  __dirname,
  "../node_modules/@sqliteai/sqlite-wasm/sqlite-wasm/jswasm"
);
const targetDir = path.join(__dirname, "../public");

const files = [
  "sqlite3.wasm",
  "sqlite3-worker1-promiser.js",
  "sqlite3-worker1.js",
  "sqlite3-opfs-async-proxy.js",
  "sqlite3.js",
];

console.log("📦 Copying SQLite WASM files to public folder...");

files.forEach((file) => {
  const source = path.join(sourceDir, file);
  const target = path.join(targetDir, file);

  try {
    fs.copyFileSync(source, target);
    console.log(`✅ Copied: ${file}`);
  } catch (error) {
    console.error(`❌ Failed to copy ${file}:`, error.message);
    process.exit(1);
  }
});

console.log("✨ All SQLite WASM files copied successfully!");
