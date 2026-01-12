import { ReactNode } from "react";

interface SearchResultsSectionProps {
  title: string;
  children: ReactNode;
}

export function SearchResultsSection({
  title,
  children,
}: SearchResultsSectionProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}
