type SearchBarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  matchCount: number | null;
  onFocusResults: () => void;
  hasMatches: boolean;
};

export default function SearchBar({
  query,
  onQueryChange,
  matchCount,
  onFocusResults,
  hasMatches,
}: SearchBarProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center p-4">
      <div className="pointer-events-auto flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-stone-200/80 bg-white/90 p-3 shadow-lg backdrop-blur">
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search recipes..."
          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-800 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
        />
        <div className="flex items-center justify-between gap-3 px-1 text-xs text-stone-500">
          <span>
            {query.trim()
              ? matchCount === 1
                ? "1 recipe found"
                : `${matchCount ?? 0} recipes found`
              : "Browse the recipe board or search by name and ingredients"}
          </span>
          {query.trim() && hasMatches ? (
            <button
              type="button"
              onClick={onFocusResults}
              className="rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-900 transition hover:bg-amber-200"
            >
              Focus results
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
