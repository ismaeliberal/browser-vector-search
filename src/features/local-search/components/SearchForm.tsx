"use client";

import { useState } from "react";
import { FormLabel } from "./ui/FormLabel";
import { FormInput } from "./ui/FormInput";
import { Button } from "./ui/Button";

interface SearchFormProps {
  onSearch: (query: string) => Promise<void>;
  onClear: () => void;
  isSearching: boolean;
}

export function SearchForm({
  onSearch,
  onClear,
  isSearching,
}: SearchFormProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      await onSearch(searchQuery);
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <FormLabel htmlFor="search-query">Search Query</FormLabel>
        <FormInput
          id="search-query"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title or description..."
          required
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={isSearching} className="flex-1">
          {isSearching ? "Searching..." : "Search"}
        </Button>
        <Button type="button" onClick={onClear} variant="secondary">
          Clear
        </Button>
      </div>
    </form>
  );
}
