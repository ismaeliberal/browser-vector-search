import { FormLabel } from "./ui/FormLabel";
import { FormInput } from "./ui/FormInput";
import { Button } from "./ui/Button";

interface SearchFormProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClear: () => void;
  isReady: boolean;
  isSearching: boolean;
  hasResults: boolean;
}

export function SearchForm({
  searchQuery,
  onSearchQueryChange,
  onSubmit,
  onClear,
  isReady,
  isSearching,
  hasResults,
}: SearchFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <FormLabel htmlFor="search-query">Search Query</FormLabel>
        <FormInput
          id="search-query"
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          placeholder="Search by title or description..."
          required
        />
      </div>
      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={!isReady || isSearching}
          className="flex-1"
        >
          {isSearching ? "Searching..." : "Search"}
        </Button>
        {hasResults && (
          <Button type="button" onClick={onClear} variant="secondary">
            Clear
          </Button>
        )}
      </div>
    </form>
  );
}
