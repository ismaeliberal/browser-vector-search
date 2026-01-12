"use client";

import { WebAI, type ProgressType } from "@axols/webai-js";

// Singleton para la instancia de WebAI
let webaiInstance: WebAI | null = null;
let isInitializing = false;

/**
 * Inicializa el modelo de WebAI
 */
export async function initializeModel(
  onProgress?: (progress: ProgressType) => void
): Promise<void> {
  if (webaiInstance) return;

  if (isInitializing) {
    // Esperar a que termine la inicialización en curso
    while (isInitializing) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    if (webaiInstance) return;
  }

  isInitializing = true;

  try {
    const webai = await WebAI.create({
      modelId: "qwen3-embedding-0.6b",
    });

    await webai.init({
      mode: "auto",
      priorities: [
        { mode: "webai", precision: "q4f16", device: "webgpu" },
        { mode: "webai", precision: "q4", device: "webgpu" },
        { mode: "webai", precision: "q4f16", device: "wasm" },
      ],
      onDownloadProgress: onProgress,
      callbackThrottle: 500,
    });

    webaiInstance = webai;
  } finally {
    isInitializing = false;
  }
}

/**
 * Verifica si el modelo está cargado
 */
export function isModelLoaded(): boolean {
  return webaiInstance !== null;
}

/**
 * Extrae el array de embedding de la respuesta de WebAI
 * La estructura puede variar según la versión
 */
function extractEmbeddingArray(result: unknown): number[] {
  // Intenta diferentes estructuras posibles
  if (Array.isArray(result)) {
    // Si es un array directo de números
    if (typeof result[0] === "number") {
      return result as number[];
    }
    // Si es un array de objetos con arrayOf
    if (result[0]?.arrayOf) {
      return result[0].arrayOf;
    }
    // Si es un array de arrays
    if (Array.isArray(result[0])) {
      return result[0];
    }
  }

  // Si tiene propiedad result
  const res = result as { result?: unknown };
  if (res.result) {
    return extractEmbeddingArray(res.result);
  }

  // Si tiene propiedad arrayOf
  const arrOf = result as { arrayOf?: number[] };
  if (arrOf.arrayOf) {
    return arrOf.arrayOf;
  }

  // Si tiene propiedad embeddings
  const emb = result as { embeddings?: number[][] };
  if (emb.embeddings?.[0]) {
    return emb.embeddings[0];
  }

  throw new Error(
    `Unable to extract embedding from response. Structure: ${JSON.stringify(
      result
    )}`
  );
}

/**
 * Genera un embedding para un texto dado
 * @returns Objeto con el embedding y metadata
 */
export async function generateEmbedding(text: string): Promise<{
  embedding: number[];
  dimensions: number;
  generationTimeMs: number;
}> {
  if (!webaiInstance) {
    throw new Error("Model not initialized. Call initializeModel() first.");
  }

  const startTime = performance.now();

  const generation = await webaiInstance.generate({
    userInput: {
      texts: [text],
    },
    modelConfig: {
      normalize: true,
      pooling: "mean",
    },
    generateConfig: {},
  });

  const endTime = performance.now();

  const embedding = extractEmbeddingArray(generation);

  return {
    embedding,
    dimensions: embedding.length,
    generationTimeMs: Math.round(endTime - startTime),
  };
}

/**
 * Función wrapper compatible con la interfaz de OpenAI
 * Genera un embedding para un texto dado y retorna en formato compatible
 * @param text - Texto a convertir en vector
 * @returns Objeto con formato { success: true, embedding } o { success: false, error }
 */
export async function generateEmbeddingCompat(
  text: string
): Promise<
  { success: true; embedding: number[] } | { success: false; error: string }
> {
  try {
    // Validar entrada
    if (!text || text.trim().length === 0) {
      return {
        success: false,
        error: "El texto no puede estar vacío",
      };
    }

    // Verificar que el modelo esté cargado
    if (!isModelLoaded()) {
      return {
        success: false,
        error:
          "Modelo no cargado. El modelo debe estar listo antes de generar embeddings.",
      };
    }

    // Generar embedding usando WebAI
    const result = await generateEmbedding(text);

    return {
      success: true,
      embedding: result.embedding,
    };
  } catch (error: unknown) {
    console.error("[WebAI] Error generando embedding:", error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Error desconocido al generar embedding";

    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Elimina el modelo descargado del cache del navegador
 * Requiere reinicializar el modelo para usarlo nuevamente
 */
export async function deleteDownloadedModel(): Promise<void> {
  if (!webaiInstance) {
    throw new Error("No model instance available to delete.");
  }

  try {
    await webaiInstance.deleteDownloadedModel();

    // Resetear el estado
    webaiInstance = null;
  } catch (error) {
    console.error("[WebAI] Error deleting downloaded model:", error);
    throw error;
  }
}
