# SQLite WASM + OPFS Demo

Proyecto base para experimentar con SQLite WebAssembly y Origin Private File System (OPFS). Demuestra cómo tener una base de datos SQLite completa corriendo en el navegador con persistencia real.

## ¿Qué es esto?

Una demostración práctica de:

- **SQLite WASM**: Base de datos SQLite compilada a WebAssembly, corriendo 100% en el navegador
- **OPFS**: Sistema de archivos privado del navegador para persistencia real (los datos sobreviven recargas)
- **Búsqueda por texto**: Queries SQL con LIKE para buscar en título y descripción

## Quick Start

```bash
# Instalar dependencias
bun install
# o npm install

# Iniciar servidor de desarrollo
bun dev
# o npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Scripts Disponibles

| Comando     | Descripción                      |
| ----------- | -------------------------------- |
| `bun dev`   | Inicia el servidor de desarrollo |
| `bun build` | Genera build de producción       |
| `bun start` | Inicia servidor de producción    |
| `bun lint`  | Ejecuta ESLint                   |

### Tests E2E (Playwright)

```bash
# Ejecutar todos los tests
bun test:e2e

# Ejecutar tests con UI interactiva
bun test:e2e:ui

# Ejecutar tests con navegador visible
bun test:e2e:headed

# Ejecutar tests en modo debug
bun test:e2e:debug

# Ver reporte de tests
bun test:e2e:report
```

## La Librería de Base de Datos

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
  const { isReady, addItem, getAllItems, deleteItem, search } = useDb();

  // Añadir item
  const id = await addItem("Título", "Descripción del item");

  // Listar todos
  const items = await getAllItems();

  // Buscar
  const results = await search("término", 10);

  // Eliminar
  await deleteItem(id);
}
```

### API del Hook `useDb()`

```typescript
const {
  // Estado
  isReady, // boolean - La BD está lista para usarse
  isLoading, // boolean - Inicializando
  error, // string | null - Mensaje de error

  // CRUD
  addItem, // (title, description) => Promise<id>
  getAllItems, // () => Promise<Item[]>
  deleteItem, // (id) => Promise<void>

  // Búsqueda
  search, // (query, limit?) => Promise<SearchResult[]>
  isSearching, // boolean
  searchResults, // SearchResult[]
  clearSearch, // () => void
} = useDb();
```

### Schema de la Base de Datos

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

## Stack

- **Next.js 16** + React 19
- **@sqliteai/sqlite-wasm** - SQLite compilado a WASM
- **Playwright** - Tests E2E
- **Tailwind CSS 4** - Estilos
- **Sonner** - Notificaciones toast

## Licencia

MIT
