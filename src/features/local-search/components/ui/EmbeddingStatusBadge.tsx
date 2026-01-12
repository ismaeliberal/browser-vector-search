"use client";

import type { EmbeddingModelState } from "../../types/local-search.types";

interface EmbeddingStatusBadgeProps {
  modelState: EmbeddingModelState;
}

export function EmbeddingStatusBadge({
  modelState,
}: EmbeddingStatusBadgeProps) {
  const { status, downloadProgress, error } = modelState;

  // Color del indicador según el estado
  const statusColor = {
    idle: "bg-gray-500",
    loading: "bg-yellow-500",
    ready: "bg-green-500",
    error: "bg-red-500",
  }[status];

  // Texto según el estado
  const statusText = {
    idle: "Model Not Loaded",
    loading: `Loading Model... ${downloadProgress}%`,
    ready: "Model Ready",
    error: "Model Error",
  }[status];

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-sm">
        <span className={`inline-block w-2 h-2 rounded-full ${statusColor}`} />
        <span>{statusText}</span>
      </div>

      {/* Barra de progreso durante la descarga */}
      {status === "loading" && (
        <div className="w-full bg-zinc-700 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-yellow-500 h-full transition-all duration-300 ease-out"
            style={{ width: `${downloadProgress}%` }}
          />
        </div>
      )}

      {/* Mensaje de error */}
      {status === "error" && error && (
        <div className="text-xs text-red-400 max-w-xs">{error}</div>
      )}
    </div>
  );
}

