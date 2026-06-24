import { useEffect, useMemo, useRef, useState } from "react";
import RecipeCanvas, { type RecipeCanvasHandle } from "@/components/RecipeCanvas";
import RecipeModal from "@/components/RecipeModal";
import SearchBar from "@/components/SearchBar";
import { createBrowserClient } from "@/lib/supabase";
import type { Recipe } from "@/lib/types";

export default function RecipeBoard() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Set<string>>(new Set());
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const canvasRef = useRef<RecipeCanvasHandle>(null);
  const matchingIds = debouncedQuery ? searchResults : null;

  useEffect(() => {
    let cancelled = false;

    async function loadRecipes() {
      try {
        const supabase = createBrowserClient();
        const { data, error } = await supabase
          .from("recipes")
          .select("*")
          .order("created_at", { ascending: false });

        if (cancelled) {
          return;
        }

        if (error) {
          console.error("Failed to load recipes", error);
          return;
        }

        setRecipes(data ?? []);
      } catch (error) {
        console.error("Failed to load recipes", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadRecipes();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!debouncedQuery) {
      return;
    }

    let cancelled = false;

    async function runSearch() {
      const supabase = createBrowserClient();
      const { data, error } = await supabase
        .from("recipes")
        .select("id")
        .textSearch("fts", debouncedQuery, {
          type: "websearch",
          config: "english",
        });

      if (cancelled) {
        return;
      }

      if (error) {
        console.error("Recipe search failed", error);
        setSearchResults(new Set());
        return;
      }

      setSearchResults(new Set(data?.map((recipe) => recipe.id) ?? []));
    }

    runSearch();

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const visibleMatches = useMemo(() => {
    if (!matchingIds) {
      return [];
    }

    return recipes.filter((recipe) => matchingIds.has(recipe.id));
  }, [matchingIds, recipes]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#e8e2d6] text-stone-600">
        Loading recipes...
      </div>
    );
  }

  return (
    <>
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        matchCount={matchingIds ? visibleMatches.length : null}
        hasMatches={visibleMatches.length > 0}
        onFocusResults={() => canvasRef.current?.focusOnRecipes(visibleMatches)}
      />
      <RecipeCanvas
        ref={canvasRef}
        recipes={recipes}
        matchingIds={matchingIds}
        onSelectRecipe={setSelectedRecipe}
      />
      <RecipeModal
        recipe={selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
      />
    </>
  );
}
