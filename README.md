# SQLite WASM + OPFS + Local Embeddings Demo

Proyecto base para experimentar con SQLite WebAssembly, Origin Private File System (OPFS) y embeddings locales. Demuestra cómo tener una base de datos SQLite completa y generación de embeddings corriendo 100% en el navegador con persistencia real.

## 🌿 Versiones Disponibles

Este repositorio contiene **3 implementaciones diferentes** de búsqueda, cada una en su propia rama:

| Rama                    | Descripción                      | Caso de Uso                                |
| ----------------------- | -------------------------------- | ------------------------------------------ |
| **`main`**              | 🚀 Embeddings locales (WebAI)    | Privacidad total, sin costos, 100% offline |
| **`openai-embeddings`** | ☁️ Embeddings con OpenAI API     | Mayor precisión, requiere API key y costos |
| **`no-embeddings`**     | 📝 Búsqueda de texto tradicional | Simple, sin ML, búsqueda con LIKE SQL      |

### Cambiar entre Versiones

```bash
# Versión con embeddings locales (default)
git checkout main

# Versión con OpenAI
git checkout openai-embeddings

# Versión sin embeddings (solo texto)
git checkout no-embeddings
```

Después de cambiar de rama, recuerda ejecutar `bun install` para instalar las dependencias correspondientes.

## ¿Qué es esto?

Una demostración práctica de:

- **SQLite WASM**: Base de datos SQLite compilada a WebAssembly, corriendo 100% en el navegador
- **OPFS**: Sistema de archivos privado del navegador para persistencia real (los datos sobreviven recargas)
- **Local Embeddings**: Generación de vectores semánticos 100% en el navegador usando WebAI ([transformers.js](https://huggingface.co/docs/transformers.js) + [ONNX Runtime](https://onnxruntime.ai/))
- **Vector Search**: Extensión sqlite-vec para búsqueda por similitud en el navegador
- **Búsqueda dual**: Compara búsqueda tradicional (texto LIKE) vs búsqueda vectorial semántica

## Quick Start

```bash
# 1. Instalar dependencias
bun install
# o npm install

# 2. Iniciar servidor de desarrollo
bun dev
# o npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Primera Vez: Carga del Modelo de Embeddings

La primera vez que uses la búsqueda vectorial:

1. El navegador descargará el modelo [`qwen3-embedding-0.6b`](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B) (~200MB)
2. La descarga se hace solo una vez y se almacena en cache
3. El modelo se carga automáticamente al iniciar la app
4. Soporta **WebGPU** (más rápido) y **WASM** (fallback) según tu navegador

**100% local**: No se necesitan APIs externas, todo corre en tu navegador.

## La Librería de Base de Datos

<details>
<summary>Ver documentación completa</summary>

La librería está en `lib/database/` y provee una abstracción simple sobre SQLite WASM.

### Arquitectura

```
lib/database/
├── index.ts          # Exportaciones públicas
├── db.ts             # DatabaseManager (singleton con la lógica)
├── db.provider.tsx   # React Context Provider
├── db.types.ts       # TypeScript types
├── sqlite-adapter.ts # Wrapper de SQLite WASM
└── opfs-utils.ts     # Utilidades para OPFS
```

### Cómo Funciona

1. **SQLiteAdapter** (`sqlite-adapter.ts`): Wrapper que carga el worker de SQLite WASM y maneja la comunicación. Intenta usar OPFS para persistencia, si no está disponible usa memoria.

2. **DatabaseManager** (`db.ts`): Singleton que expone las operaciones CRUD. Maneja la inicialización del schema y las queries.

3. **DbProvider** (`db.provider.tsx`): Context de React que inicializa la BD al montar y expone el hook `useDb()`.

### Uso Básico

```tsx
import { DbProvider, useDb } from "@/lib/database";

// 1. Envolver la app con el provider
function App() {
  return (
    <DbProvider>
      <MyComponent />
    </DbProvider>
  );
}

// 2. Usar el hook en componentes
function MyComponent() {
  const { isReady, addItem, getAllItems, deleteItem, searchBoth } = useDb();

  // Añadir item
  const id = await addItem("Título", "Descripción del item");

  // Listar todos
  const items = await getAllItems();

  // Buscar (retorna resultados de búsqueda de texto y vectorial)
  const results = await searchBoth("término", 10);
  // results = { text: SearchResult[], vector: SearchResult[] }

  // Eliminar
  await deleteItem(id);
}
```

### Schema de la Base de Datos

#### Tabla Principal: Items

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

#### Tabla de Vectores: Embeddings

```sql
CREATE TABLE embeddings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  vector BLOB NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);
```

Esta tabla almacena los vectores (embeddings) generados para cada item:

- **vector**: BLOB que contiene el array Float32 del embedding
- **item_id**: Referencia al item correspondiente (relación 1:1)
- **CASCADE**: Si se elimina un item, su embedding se elimina automáticamente

#### Índice Vectorial ([`sqlite-vec`](https://github.com/sqliteai/sqlite-vector))

```sql
-- Inicialización del índice vectorial
SELECT vector_init(
  'embeddings',           -- Tabla
  'vector',               -- Columna con los vectores
  'type=FLOAT32,dimension=1024'  -- Configuración
);
```

**Configuración:**

- **Tipo**: FLOAT32 (4 bytes por dimensión)
- **Dimensiones**: 1024 (tamaño del vector del modelo Qwen3)
- **Búsqueda**: Usa similitud de coseno para encontrar vectores similares

#### Búsqueda Vectorial

El proyecto usa **búsqueda vectorial optimizada con cuantización** para mejor rendimiento:

**Paso 1: Cuantizar los vectores almacenados** (se hace automáticamente antes de cada búsqueda)

```sql
SELECT vector_quantize('embeddings', 'vector');
```

Esto convierte los vectores Float32 a int8 (128 veces más pequeños), lo que acelera significativamente las búsquedas.

**Paso 2: Búsqueda con `vector_quantize_scan()`**

```sql
SELECT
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
LIMIT ?;
```

**Cómo funciona:**

- `vector_quantize_scan()`: Búsqueda eficiente sobre vectores cuantizados (int8)
- `vector_as_f32(?)`: Convierte el vector de búsqueda a Float32
- `v.distance`: Distancia L2 en espacio cuantizado (valores más altos = más diferentes)
- Los resultados se normalizan a un score 0-1 para mejor visualización (1 = más similar, 0 = menos similar)

**Ventajas de la cuantización:**

- **128x menos memoria**: int8 vs Float32
- **Búsquedas más rápidas**: Menos datos que procesar
- **Precisión aceptable**: La pérdida de precisión es mínima para ranking

</details>

## La Librería de Embeddings

<details>
<summary>Ver documentación completa</summary>

La librería está en `lib/embeddings/` y provee generación de embeddings 100% local en el navegador.

### Arquitectura

```
lib/embeddings/
└── webaiEmbeddings.ts   # API de embeddings con WebAI
```

### Cómo Funciona

1. **WebAI** ([`@axols/webai-js`](https://www.npmjs.com/package/@axols/webai-js)): Librería que carga modelos de ML en el navegador usando WebGPU o WASM.

2. **Modelo**: [`qwen3-embedding-0.6b`](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B) - Modelo de embeddings de ~200MB optimizado para el navegador.

3. **Singleton**: Una sola instancia del modelo se mantiene en memoria para toda la aplicación.

4. **Estrategia de carga**: Prioriza WebGPU para mejor rendimiento, con fallback a WASM si no está disponible.

### Características

- **100% Local**: Sin necesidad de APIs externas o internet después de la descarga inicial
- **Cache Persistente**: El modelo se descarga una vez y se guarda en el navegador (indexDB)
- **WebGPU First**: Usa aceleración por GPU cuando está disponible
- **Fallback WASM**: Funciona en navegadores sin WebGPU
- **Progress Tracking**: Seguimiento de descarga en tiempo real
- **Singleton Pattern**: Una sola instancia del modelo para toda la app

### Compatibilidad

- **Chrome/Edge 113+**: WebGPU completo
- **Firefox/Safari**: WASM (sin WebGPU aún)
- **Tamaño**: ~200MB de descarga inicial (solo primera vez)
- **Dimensiones**: 1024 dimensiones (modelo [`qwen3-embedding-0.6b`](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B))

</details>

## Stack

- **Next.js 16** + React 19
- [**@sqliteai/sqlite-wasm**](https://www.npmjs.com/package/@sqliteai/sqlite-wasm) - SQLite compilado a WASM
- [**@axols/webai-js**](https://www.npmjs.com/package/@axols/webai-js) - Embeddings locales con WebAI (WebGPU/WASM)
- **Tailwind CSS 4** - Estilos
- **Sonner** - Notificaciones toast

## Licencia

MIT
