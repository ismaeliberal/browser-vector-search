"use client";

import { useState, useCallback, useEffect } from "react";
import type { EmbeddingModelState } from "../types/local-search.types";
import {
  initializeModel,
  isModelLoaded,
  deleteDownloadedModel,
} from "@/lib/embeddings/webaiEmbeddings";
import type { ProgressType } from "@axols/webai-js";

export function useEmbeddingModel() {
  const [state, setState] = useState<EmbeddingModelState>(() => ({
    // Sincronizar estado inicial con el singleton
    status: isModelLoaded() ? "ready" : "idle",
    error: null,
    downloadProgress: isModelLoaded() ? 100 : 0,
  }));

  const [isDeleting, setIsDeleting] = useState(false);

  // Sincronizar estado si el singleton cambia (por ejemplo, si otro componente lo carga)
  useEffect(() => {
    if (isModelLoaded() && state.status !== "ready") {
      setState({ status: "ready", error: null, downloadProgress: 100 });
    }
  }, [state.status]);

  const loadModel = useCallback(async () => {
    if (isModelLoaded()) {
      setState({ status: "ready", error: null, downloadProgress: 100 });
      return;
    }

    setState({ status: "loading", error: null, downloadProgress: 0 });

    try {
      await initializeModel((progress: ProgressType) => {
        const rawValue = progress.progress ?? 0;
        let percentage: number;

        percentage = Math.round(rawValue);

        setState((prev) => ({
          ...prev,
          downloadProgress: Math.max(0, Math.min(100, percentage)),
        }));
      });

      setState({ status: "ready", error: null, downloadProgress: 100 });
    } catch (error) {
      console.error("[useEmbeddingModel] Error loading model:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load model";
      setState({ status: "error", error: errorMessage, downloadProgress: 0 });
    }
  }, []);

  const deleteModel = useCallback(async () => {
    if (!isModelLoaded()) {
      throw new Error("No model loaded to delete.");
    }

    setIsDeleting(true);

    try {
      await deleteDownloadedModel();
      setState({ status: "idle", error: null, downloadProgress: 0 });
    } catch (error) {
      console.error("[useEmbeddingModel] Error deleting model:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete model";
      setState({ status: "error", error: errorMessage, downloadProgress: 0 });
      throw error;
    } finally {
      setIsDeleting(false);
    }
  }, []);

  return {
    // Estado del modelo
    modelState: state,
    isModelReady: state.status === "ready",
    isModelLoading: state.status === "loading",
    isDeleting,

    // Acciones
    loadModel,
    deleteModel,
  };
}
