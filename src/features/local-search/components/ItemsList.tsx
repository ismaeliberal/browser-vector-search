import { ItemCard } from "./ui/ItemCard";
import type { Item } from "../types/local-search.types";

interface ItemsListProps {
  items: Item[];
  onDelete: (id: number) => void;
}

export function ItemsList({ items, onDelete }: ItemsListProps) {
  if (items.length === 0) {
    return (
      <p className="text-center text-zinc-500 dark:text-zinc-400 py-8">
        No items yet. Add some items to get started!
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <ItemCard
          key={item.id}
          title={item.title}
          description={item.description}
          createdAt={item.created_at}
          onDelete={() => onDelete(item.id)}
        />
      ))}
    </div>
  );
}
