interface DatabaseStatusBadgeProps {
  isDbReady: boolean;
}

export function DatabaseStatusBadge({ isDbReady }: DatabaseStatusBadgeProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span
        className={`inline-block w-2 h-2 rounded-full ${
          isDbReady ? "bg-green-500" : "bg-yellow-500"
        }`}
      ></span>
      <span>{isDbReady ? "Database Ready" : "Initializing..."}</span>
    </div>
  );
}
