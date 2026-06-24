import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import {
  TransformComponent,
  TransformWrapper,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import RecipeCard from "@/components/RecipeCard";
import { CANVAS_SIZE, getCanvasCenter } from "@/lib/canvas-layout";
import type { Recipe } from "@/lib/types";

export type RecipeCanvasHandle = {
  focusOnRecipes: (recipes: Recipe[]) => void;
};

type RecipeCanvasProps = {
  recipes: Recipe[];
  matchingIds: Set<string> | null;
  onSelectRecipe: (recipe: Recipe) => void;
};

const RecipeCanvas = forwardRef<RecipeCanvasHandle, RecipeCanvasProps>(
  function RecipeCanvas({ recipes, matchingIds, onSelectRecipe }, ref) {
    const transformRef = useRef<ReactZoomPanPinchRef>(null);
    const hasCentered = useRef(false);

    const focusOnRecipes = (targetRecipes: Recipe[]) => {
      if (targetRecipes.length === 0 || !transformRef.current) {
        return;
      }

      const minX = Math.min(...targetRecipes.map((recipe) => recipe.canvas_x));
      const maxX = Math.max(
        ...targetRecipes.map((recipe) => recipe.canvas_x + 180),
      );
      const minY = Math.min(...targetRecipes.map((recipe) => recipe.canvas_y));
      const maxY = Math.max(
        ...targetRecipes.map((recipe) => recipe.canvas_y + 300),
      );
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      const viewportW =
        transformRef.current.instance.wrapperComponent?.offsetWidth ??
        window.innerWidth;
      const viewportH =
        transformRef.current.instance.wrapperComponent?.offsetHeight ??
        window.innerHeight;
      const scale = 0.85;

      transformRef.current.setTransform(
        viewportW / 2 - centerX * scale,
        viewportH / 2 - centerY * scale,
        scale,
        300,
      );
    };

    useImperativeHandle(ref, () => ({
      focusOnRecipes,
    }));

    useEffect(() => {
      if (hasCentered.current || recipes.length === 0 || !transformRef.current) {
        return;
      }

      hasCentered.current = true;
      focusOnRecipes(recipes);
    }, [recipes]);

    return (
      <div className="h-screen w-full overflow-hidden bg-[#e8e2d6]">
        <TransformWrapper
          ref={transformRef}
          initialScale={0.75}
          minScale={0.2}
          maxScale={2}
          centerOnInit={false}
          wheel={{ step: 0.08 }}
          panning={{ velocityDisabled: true }}
        >
          <TransformComponent
            wrapperClass="!h-screen !w-full"
            contentClass="!h-screen !w-full"
          >
            <div
              className="relative"
              style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, #c8bfb0 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />
              {recipes.map((recipe) => {
                const isSearching = matchingIds !== null;
                const highlighted = isSearching && matchingIds.has(recipe.id);
                const dimmed = isSearching && !matchingIds.has(recipe.id);

                return (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    highlighted={highlighted}
                    dimmed={dimmed}
                    onSelect={onSelectRecipe}
                  />
                );
              })}
              {recipes.length === 0 ? (
                <div
                  className="absolute flex items-center justify-center rounded-3xl border border-dashed border-stone-400/70 bg-white/50 px-10 py-16 text-center text-stone-600"
                  style={{
                    left: getCanvasCenter([]).x - 220,
                    top: getCanvasCenter([]).y - 80,
                    width: 440,
                  }}
                >
                  <div>
                    <p className="text-lg font-medium text-stone-800">
                      No recipes yet
                    </p>
                    <p className="mt-2 text-sm leading-6">
                      Text your Twilio number to add the first recipe card.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </TransformComponent>
        </TransformWrapper>
      </div>
    );
  },
);

export default RecipeCanvas;
