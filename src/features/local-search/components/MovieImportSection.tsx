import { Button } from "./ui/Button";

interface MovieImportSectionProps {
  isReady: boolean;
  isImporting: boolean;
  importProgress: {
    current: number;
    total: number;
  };
  onImport: () => void;
}

export function MovieImportSection({
  isReady,
  isImporting,
  importProgress,
  onImport,
}: MovieImportSectionProps) {
  return (
    <div className="border-t border-zinc-200 dark:border-zinc-700 pt-6">
      <div className="bg-zinc-50 dark:bg-zinc-900 rounded-lg p-4">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
          Import Movies 2025
        </h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
          Import movies from a JSON file to populate the database for testing.
        </p>

        {isImporting && (
          <div className="mb-4">
            <div className="flex justify-between text-sm text-zinc-600 dark:text-zinc-400 mb-2">
              <span>Importing movies...</span>
              <span>
                {importProgress.current} / {importProgress.total}
              </span>
            </div>
            <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${
                    (importProgress.current / importProgress.total) * 100
                  }%`,
                }}
              />
            </div>
          </div>
        )}

        <Button
          onClick={onImport}
          disabled={!isReady || isImporting}
          variant="secondary"
        >
          {isImporting ? "Importing..." : "Import Movies from JSON"}
        </Button>
      </div>
    </div>
  );
}
