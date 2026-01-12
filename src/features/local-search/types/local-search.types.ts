// Re-export types from database
export type { Item } from "@/lib/database";

// Feature-specific types
export type TabType = "add" | "search" | "list" | "settings";

// Embedding model state
export interface EmbeddingModelState {
  status: "idle" | "loading" | "ready" | "error";
  error: string | null;
  downloadProgress: number;
}
