import type { Recipe } from "@/lib/types";

type RecipeCardProps = {
  recipe: Recipe;
  highlighted: boolean;
  dimmed: boolean;
  onSelect: (recipe: Recipe) => void;
};

const CARD_WIDTH = 180;
const CARD_HEIGHT = 300;

export default function RecipeCard({
  recipe,
  highlighted,
  dimmed,
  onSelect,
}: RecipeCardProps) {
  const truncatedBody =
    recipe.body.length > 120 ? `${recipe.body.slice(0, 117)}...` : recipe.body;

  return (
    <button
      type="button"
      onClick={() => onSelect(recipe)}
      className={`absolute flex flex-col overflow-hidden rounded-xl border border-amber-200/80 bg-[#faf6ee] text-left shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
        highlighted ? "ring-2 ring-amber-500 ring-offset-2" : ""
      } ${dimmed ? "opacity-20" : "opacity-100"}`}
      style={{
        left: recipe.canvas_x,
        top: recipe.canvas_y,
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
      }}
    >
      {recipe.image_url ? (
        <div className="h-[55%] w-full shrink-0 overflow-hidden border-b border-amber-200/60">
          <img
            src={recipe.image_url}
            alt={recipe.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      ) : null}

      <div
        className={`flex flex-col p-3 ${recipe.image_url ? "h-[45%]" : "h-full"}`}
      >
        <h3 className="line-clamp-2 text-sm font-semibold text-stone-800">
          {recipe.title}
        </h3>
        {truncatedBody ? (
          <p className="mt-2 line-clamp-5 flex-1 text-xs leading-5 whitespace-pre-wrap text-stone-600">
            {truncatedBody}
          </p>
        ) : (
          <p className="mt-2 text-xs italic text-stone-500">Photo recipe</p>
        )}
      </div>
    </button>
  );
}
