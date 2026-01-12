"use client";

import { useDbState } from "../hooks/useDbState";
import { useAddItemForm } from "../hooks/useAddItemForm";
import { useSearchForm } from "../hooks/useSearchForm";
import { useItems } from "../hooks/useItems";
import { useTabs } from "../hooks/useTabs";
import { useMovieImport } from "../hooks/useMovieImport";
import { TabButton } from "./ui/TabButton";
import { StatusBadge } from "./ui/StatusBadge";
import { AddItemForm } from "./AddItemForm";
import { SearchForm } from "./SearchForm";
import { SearchResults } from "./SearchResults";
import { ItemsList } from "./ItemsList";
import { MovieImportSection } from "./MovieImportSection";

export function LocalSearchContainer() {
  const {
    isReady,
    isLoading,
    error,
    isSearching,
    combinedSearchResults,
    hasVectorSearch,
    clearSearch,
    db,
  } = useDbState();

  const { items, loadItems, handleDeleteItem } = useItems({ db });

  const {
    title,
    setTitle,
    description,
    setDescription,
    handleAddItem,
    addItem,
  } = useAddItemForm({ db, onItemAdded: loadItems });

  const { searchQuery, setSearchQuery, handleSearch } = useSearchForm({ db });

  const { activeTab, setActiveTab } = useTabs();

  const { isImporting, importProgress, handleImportMovies } = useMovieImport({
    isReady,
    addItem,
    loadItems,
    setActiveTab,
  });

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
            <div className="mt-4">
              <StatusBadge isReady={isReady} />
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-zinc-200 dark:border-zinc-700">
            <div className="flex">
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
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === "add" && (
              <div className="space-y-6">
                <AddItemForm
                  title={title}
                  description={description}
                  onTitleChange={setTitle}
                  onDescriptionChange={setDescription}
                  onSubmit={handleAddItem}
                  isReady={isReady}
                />

                <MovieImportSection
                  isReady={isReady}
                  isImporting={isImporting}
                  importProgress={importProgress}
                  onImport={handleImportMovies}
                />
              </div>
            )}

            {activeTab === "search" && (
              <div className="space-y-6">
                <SearchForm
                  searchQuery={searchQuery}
                  onSearchQueryChange={setSearchQuery}
                  onSubmit={handleSearch}
                  onClear={clearSearch}
                  isReady={isReady}
                  isSearching={isSearching}
                  hasResults={
                    combinedSearchResults
                      ? combinedSearchResults.text.length > 0 ||
                        combinedSearchResults.vector.length > 0
                      : false
                  }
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
          </div>
        </div>
      </div>
    </div>
  );
}
