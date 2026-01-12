interface EmptyStateMessageProps {
  message: string;
  variant?: "info" | "warning";
}

export function EmptyStateMessage({
  message,
  variant = "info",
}: EmptyStateMessageProps) {
  const variants = {
    info: {
      container:
        "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800",
      text: "text-zinc-500 dark:text-zinc-400",
    },
    warning: {
      container:
        "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800",
      text: "text-amber-800 dark:text-amber-200",
    },
  };

  const styles = variants[variant];

  return (
    <div className={`p-4 rounded-lg border ${styles.container}`}>
      <p className={`text-sm ${styles.text}`}>{message}</p>
    </div>
  );
}
