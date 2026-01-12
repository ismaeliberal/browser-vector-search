interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

export function TabButton({ label, isActive, onClick }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-6 py-3 font-medium ${
        isActive
          ? "border-b-2 border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100"
          : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
      }`}
      data-testid={`tab-${label
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/\(.*\)/, "")
        .trim()}`}
      aria-current={isActive ? "page" : undefined}
    >
      {label}
    </button>
  );
}
