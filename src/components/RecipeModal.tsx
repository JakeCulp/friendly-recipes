import type { Recipe } from "@/lib/types";

type RecipeModalProps = {
  recipe: Recipe | null;
  onClose: () => void;
};

export default function RecipeModal({ recipe, onClose }: RecipeModalProps) {
  if (!recipe) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-200 bg-[#faf6ee] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-stone-900">{recipe.title}</h2>
            <p className="mt-1 text-sm text-stone-500">
              Added {new Date(recipe.created_at).toLocaleDateString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-sm text-stone-500 transition hover:bg-stone-200/70 hover:text-stone-800"
          >
            Close
          </button>
        </div>

        {recipe.image_url ? (
          <div className="mb-4 aspect-[3/5] w-full overflow-hidden rounded-xl border border-amber-200/70">
            <img
              src={recipe.image_url}
              alt={recipe.title}
              className="h-full w-full object-cover"
            />
          </div>
        ) : null}

        {recipe.body ? (
          <div className="whitespace-pre-wrap text-sm leading-7 text-stone-700">
            {recipe.body}
          </div>
        ) : (
          <p className="text-sm italic text-stone-500">No written instructions.</p>
        )}
      </div>
    </div>
  );
}
