"use client";

import { useState } from "react";
import type { DbContextType } from "@/lib/database/db.types";

interface UseSearchFormProps {
  db: DbContextType;
}

export function useSearchForm({ db }: UseSearchFormProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      await db.searchBoth(searchQuery, 10);
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  return {
    searchQuery,
    setSearchQuery,
    handleSearch,
  };
}
