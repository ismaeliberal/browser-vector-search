interface SimilarityScoreProps {
  score: number;
}

export function SimilarityScore({ score }: SimilarityScoreProps) {
  return (
    <div className="px-3 pb-2">
      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span>Similarity:</span>
        <div className="flex-1 bg-zinc-200 dark:bg-zinc-700 rounded-full h-1.5 max-w-[100px]">
          <div
            className="bg-blue-500 h-1.5 rounded-full"
            style={{ width: `${score * 100}%` }}
          />
        </div>
        <span className="font-medium">{(score * 100).toFixed(1)}%</span>
      </div>
    </div>
  );
}
