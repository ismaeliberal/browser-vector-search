interface StatusBadgeProps {
  isReady: boolean;
}

export function StatusBadge({ isReady }: StatusBadgeProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span
        className={`inline-block w-2 h-2 rounded-full ${
          isReady ? "bg-green-500" : "bg-yellow-500"
        }`}
      ></span>
      <span>{isReady ? "Database Ready" : "Initializing..."}</span>
    </div>
  );
}
