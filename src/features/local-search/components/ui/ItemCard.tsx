interface ItemCardProps {
  title: string;
  description: string;
  createdAt?: string;
  onDelete?: () => void;
}

export function ItemCard({
  title,
  description,
  createdAt,
  onDelete,
}: ItemCardProps) {
  return (
    <div 
      className="border border-zinc-200 dark:border-zinc-700 rounded-lg p-4 bg-zinc-50 dark:bg-zinc-800"
      data-testid="item-card"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 
            className="font-medium text-zinc-900 dark:text-zinc-100"
            data-testid="item-title"
          >
            {title}
          </h4>
          <p 
            className="text-sm text-zinc-600 dark:text-zinc-400 mt-1"
            data-testid="item-description"
          >
            {description}
          </p>
          {createdAt && (
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2">
              Created: {new Date(createdAt).toLocaleString()}
            </p>
          )}
        </div>
        {onDelete && (
          <button
            onClick={onDelete}
            className="ml-4 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-sm font-medium"
            data-testid="delete-button"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
