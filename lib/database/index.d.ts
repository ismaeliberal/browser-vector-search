// Type definitions for SQLite WASM worker
/* eslint-disable  @typescript-eslint/no-explicit-any */
interface Worker1PromiserConfig {
  onready?: (promiser: (command: string, params: any) => Promise<any>) => void;
  onerror?: (error: any) => void;
}

declare global {
  interface Window {
    sqlite3Worker1Promiser?: (config: Worker1PromiserConfig) => void;
  }

  var sqlite3Worker1Promiser:
    | ((config: Worker1PromiserConfig) => void)
    | undefined;
}

export {};
