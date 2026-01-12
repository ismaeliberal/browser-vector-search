import { ItemCard } from "./ui/ItemCard";
import { EmptyStateMessage } from "./ui/EmptyStateMessage";
import { SimilarityScore } from "./ui/SimilarityScore";
import { SearchResultsSection } from "./ui/SearchResultsSection";
import type { CombinedSearchResults } from "@/lib/database/db.types";

interface SearchResultsProps {
  results: CombinedSearchResults | null;
  hasVectorSearch: boolean;
}

export function hasSearchResults(
  results: CombinedSearchResults | null
): results is CombinedSearchResults {
  if (!results) return false;
  return results.text.length > 0 || results.vector.length > 0;
}

export function SearchResults({
  results,
  hasVectorSearch,
}: SearchResultsProps) {
  if (!hasSearchResults(results)) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Text Search Results */}
        <SearchResultsSection title="Traditional LIKE search">
          {results.text.length === 0 ? (
            <EmptyStateMessage message="No exact matches found" />
          ) : (
            <div className="space-y-2">
              {results.text.map((result) => (
                <ItemCard
                  key={`text-${result.id}`}
                  title={result.title}
                  description={result.description}
                />
              ))}
            </div>
          )}
        </SearchResultsSection>

        {/* Vector Search Results */}
        <SearchResultsSection title="Semantic similarity search (AI-powered)">
          {!hasVectorSearch ? (
            <EmptyStateMessage
              variant="warning"
              message="Vector search not available."
            />
          ) : results.vector.length === 0 ? (
            <EmptyStateMessage message="No semantic matches found" />
          ) : (
            <div className="space-y-2">
              {results.vector.map((result) => (
                <div key={`vector-${result.id}`} className="space-y-1">
                  <ItemCard
                    title={result.title}
                    description={result.description}
                  />
                  {result.score !== undefined && (
                    <SimilarityScore score={result.score} />
                  )}
                </div>
              ))}
            </div>
          )}
        </SearchResultsSection>
      </div>
    </div>
  );
}
