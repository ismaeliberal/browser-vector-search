"use server";

/**
 * Server Actions para generación de embeddings usando OpenAI
 *
 * Este módulo mantiene la API key de OpenAI en el servidor,
 * nunca exponiéndola al cliente.
 *
 * Usa el modelo text-embedding-3-small configurado para 512 dimensiones
 * para optimizar velocidad y costo.
 */

import OpenAI from "openai";

// Configuración de OpenAI (solo servidor)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Sin NEXT_PUBLIC_ - solo servidor
});

// Configuración del modelo
const EMBEDDING_MODEL = "text-embedding-3-small";
const EMBEDDING_DIMENSIONS = 512;
const MAX_TOKENS = 8191;

/**
 * Genera un embedding vectorial de un texto usando OpenAI
 *
 * @param text - Texto a convertir en vector
 * @returns Array de números con el vector de 512 dimensiones
 */
export async function generateEmbedding(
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

    // Verificar API key
    if (!process.env.OPENAI_API_KEY) {
      return {
        success: false,
        error:
          "OPENAI_API_KEY no está configurada. Agrega tu API key de OpenAI en .env.local",
      };
    }

    // Truncar texto si es muy largo (aprox. estimación de tokens)
    const truncatedText =
      text.length > MAX_TOKENS * 3
        ? text.substring(0, MAX_TOKENS * 3) + "..."
        : text;

    console.log(
      `[Server Action] Generando embedding para texto de ${truncatedText.length} caracteres...`
    );

    // Llamada a la API de OpenAI
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: truncatedText,
      dimensions: EMBEDDING_DIMENSIONS,
      encoding_format: "float",
    });

    // Extraer el vector del response
    const embedding = response.data[0].embedding;

    // Validar dimensiones
    if (embedding.length !== EMBEDDING_DIMENSIONS) {
      console.warn(
        `[Server Action] Embedding tiene ${embedding.length} dimensiones, se esperaban ${EMBEDDING_DIMENSIONS}`
      );
    }

    console.log(
      `[Server Action] ✅ Embedding generado: ${embedding.length}D, tokens usados: ${response.usage.total_tokens}`
    );

    return {
      success: true,
      embedding,
    };
  } catch (error: unknown) {
    console.error("[Server Action] Error generando embedding:", error);

    // Errores específicos de OpenAI
    const openAIError = error as {
      error?: { code?: string; message?: string };
      message?: string;
    };

    if (openAIError?.error?.code === "invalid_api_key") {
      return {
        success: false,
        error: "API key de OpenAI inválida. Verifica tu configuración.",
      };
    }

    if (openAIError?.error?.code === "rate_limit_exceeded") {
      return {
        success: false,
        error:
          "Límite de velocidad excedido. Espera un momento e intenta de nuevo.",
      };
    }

    if (openAIError?.error?.code === "insufficient_quota") {
      return {
        success: false,
        error: "Cuota de OpenAI agotada. Verifica tu saldo o plan.",
      };
    }

    // Error genérico
    return {
      success: false,
      error: `Error al generar embedding: ${
        openAIError?.message || "Error desconocido"
      }`,
    };
  }
}

/**
 * Verifica si la configuración de OpenAI es válida
 *
 * @returns true si la configuración es correcta
 */
export async function validateOpenAIConfig(): Promise<{
  success: boolean;
  message?: string;
}> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return {
        success: false,
        message: "API key no configurada",
      };
    }

    // Probar con un texto simple
    const result = await generateEmbedding("test");

    if (!result.success) {
      return {
        success: false,
        message: result.error,
      };
    }

    return {
      success: true,
      message: "Configuración válida",
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Error desconocido";
    console.error("[Server Action] Configuración de OpenAI inválida:", error);
    return {
      success: false,
      message: errorMessage,
    };
  }
}
