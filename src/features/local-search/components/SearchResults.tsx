import { ItemCard } from "./ui/ItemCard";
import type { SearchResult } from "../types/local-search.types";

interface SearchResultsProps {
  results: SearchResult[];
}

export function SearchResults({ results }: SearchResultsProps) {
  if (results.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
        Results ({results.length})
      </h3>
      {results.map((result) => (
        <ItemCard
          key={result.id}
          title={result.title}
          description={result.description}
        />
      ))}
    </div>
  );
}
