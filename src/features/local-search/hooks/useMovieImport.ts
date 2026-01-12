"use client";

import { useState } from "react";
import { notifications } from "@/lib/toast";

interface Movie {
  imdbID: string;
  title: string;
  description: string;
}

interface ImportProgress {
  current: number;
  total: number;
}

interface UseMovieImportProps {
  isDbReady: boolean;
  addItem: (title: string, description: string) => Promise<void>;
  loadItems: () => Promise<void>;
  setActiveTab: (tab: "add" | "search" | "list") => void;
}

export function useMovieImport({
  isDbReady,
  addItem,
  loadItems,
  setActiveTab,
}: UseMovieImportProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState<ImportProgress>({
    current: 0,
    total: 0,
  });

  const handleImportMovies = async () => {
    if (!isDbReady) {
      notifications.error("Database is not ready yet");
      return;
    }

    try {
      setIsImporting(true);
      setImportProgress({ current: 0, total: 0 });

      // Fetch the movies JSON file
      const response = await fetch("/movies-2025.json");

      if (!response.ok) {
        throw new Error(
          "Failed to load movies file. Please run 'npm run fetch-movies' first."
        );
      }

      const movies: Movie[] = await response.json();

      if (!movies || movies.length === 0) {
        notifications.error("No movies found in the file");
        setIsImporting(false);
        return;
      }

      setImportProgress({ current: 0, total: movies.length });
      notifications.success(
        `Found ${movies.length} movies. Starting import...`
      );

      // Import movies one by one
      let successCount = 0;
      let errorCount = 0;

      for (let i = 0; i < movies.length; i++) {
        const movie = movies[i];
        try {
          await addItem(movie.title, movie.description);
          successCount++;
          setImportProgress({ current: i + 1, total: movies.length });
        } catch (err) {
          console.error(`Failed to import movie: ${movie.title}`, err);
          errorCount++;
        }
      }

      setIsImporting(false);
      setImportProgress({ current: 0, total: 0 });

      // Reload items to show new movies
      await loadItems();

      // Show final result
      if (errorCount === 0) {
        notifications.success(`Successfully imported ${successCount} movies!`);
      } else {
        notifications.error(
          `Imported ${successCount} movies (${errorCount} failed)`
        );
      }

      // Switch to the list tab to show results
      setActiveTab("list");
    } catch (err) {
      console.error("Import error:", err);
      notifications.error(
        err instanceof Error ? err.message : "Failed to import movies"
      );
      setIsImporting(false);
      setImportProgress({ current: 0, total: 0 });
    }
  };

  return {
    isImporting,
    importProgress,
    handleImportMovies,
  };
}
