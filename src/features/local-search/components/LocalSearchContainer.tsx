"use client";

import { useEffect } from "react";
import { useDbState } from "../hooks/useDbState";
import { useAddItemForm } from "../hooks/useAddItemForm";
import { useItems } from "../hooks/useItems";
import { useTabs } from "../hooks/useTabs";
import { useMovieImport } from "../hooks/useMovieImport";
import { useEmbeddingModel } from "../hooks/useEmbeddingModel";
import { TabButton } from "./ui/TabButton";
import { DatabaseStatusBadge } from "./ui/DatabaseStatusBadge";
import { EmbeddingStatusBadge } from "./ui/EmbeddingStatusBadge";
import { AddItemForm } from "./AddItemForm";
import { SearchForm } from "./SearchForm";
import { SearchResults } from "./SearchResults";
import { ItemsList } from "./ItemsList";
import { MovieImportSection } from "./MovieImportSection";
import { SettingsTab } from "./SettingsTab";

export function LocalSearchContainer() {
  const {
    isDbReady,
    isLoading,
    error,
    isSearching,
    combinedSearchResults,
    hasVectorSearch,
    searchBoth,
    clearSearch,
    deleteDatabase,
    db,
  } = useDbState();

  const { items, loadItems, handleDeleteItem } = useItems({ db });

  const { handleAddItem, addItem } = useAddItemForm({
    db,
    onItemAdded: loadItems,
  });

  const { activeTab, setActiveTab } = useTabs();

  const { modelState, isModelReady, loadModel } = useEmbeddingModel();

  const { isImporting, importProgress, handleImportMovies } = useMovieImport({
    isDbReady,
    addItem,
    loadItems,
    setActiveTab,
  });

  useEffect(() => {
    if (modelState.status === "idle") {
      loadModel();
    }
  }, [modelState.status, loadModel]);

  const handleSearch = async (query: string) => {
    await searchBoth(query, 10);
  };

  const isFullyReady = isDbReady && isModelReady;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-900 dark:border-zinc-100 mx-auto mb-4"></div>
          <p className="text-zinc-600 dark:text-zinc-400">
            Initializing database...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-900">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 max-w-lg">
          <h2 className="text-red-900 dark:text-red-100 font-bold mb-2">
            Database Error
          </h2>
          <p className="text-red-700 dark:text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-zinc-900 dark:bg-zinc-950 text-white p-6">
            <h1 className="text-3xl font-bold mb-2">Local Search</h1>
            <p className="text-zinc-300">
              SQLite WASM + OPFS + Dual Search Demo (Text & Vector)
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <DatabaseStatusBadge isDbReady={isDbReady} />
              <EmbeddingStatusBadge modelState={modelState} />
            </div>
          </div>

          {/* Contenedor con overlay para tabs y contenido */}
          <div className="relative">
            {/* Overlay de bloqueo cuando no está listo */}
            {!isFullyReady && (
              <div className="absolute inset-0 z-50 bg-white/50 dark:bg-zinc-800/50 backdrop-blur-[2px] cursor-not-allowed">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                  <div className="animate-pulse text-zinc-600 dark:text-zinc-400">
                    Cargando modelo...
                  </div>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="border-b border-zinc-200 dark:border-zinc-700">
              <div className="flex flex-wrap">
                <TabButton
                  label="Add Item"
                  isActive={activeTab === "add"}
                  onClick={() => setActiveTab("add")}
                />
                <TabButton
                  label="Search"
                  isActive={activeTab === "search"}
                  onClick={() => setActiveTab("search")}
                />
                <TabButton
                  label={`All Items (${items.length})`}
                  isActive={activeTab === "list"}
                  onClick={() => {
                    setActiveTab("list");
                    loadItems();
                  }}
                />
                <TabButton
                  label="Settings"
                  isActive={activeTab === "settings"}
                  onClick={() => setActiveTab("settings")}
                />
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {activeTab === "add" && (
                <div className="space-y-6">
                  <AddItemForm onSubmit={handleAddItem} />

                  <MovieImportSection
                    isImporting={isImporting}
                    importProgress={importProgress}
                    onImport={handleImportMovies}
                  />
                </div>
              )}

              {activeTab === "search" && (
                <div className="space-y-6">
                  <SearchForm
                    onSearch={handleSearch}
                    onClear={clearSearch}
                    isSearching={isSearching}
                  />
                  <SearchResults
                    results={combinedSearchResults}
                    hasVectorSearch={hasVectorSearch}
                  />
                </div>
              )}

              {activeTab === "list" && (
                <ItemsList items={items} onDelete={handleDeleteItem} />
              )}

              {activeTab === "settings" && (
                <SettingsTab onDeleteDatabase={deleteDatabase} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
