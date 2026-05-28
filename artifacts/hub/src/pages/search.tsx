import { useListApps, getListAppsQueryKey } from "@workspace/api-client-react";
import { AppCard } from "@/components/app-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";

export function Search() {
  const [location] = useLocation();
  const urlParams = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );
  const initialQuery = urlParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: results, isLoading } = useListApps(
    { search: debouncedQuery, limit: 50 },
    {
      query: {
        enabled: !!debouncedQuery,
        queryKey: getListAppsQueryKey({ search: debouncedQuery, limit: 50 }),
      },
    }
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out fill-mode-both">
      <div>
        <h1 className="text-2xl font-bold text-white mb-4">Search</h1>
        <form onSubmit={e => e.preventDefault()} className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search applications..."
            className="h-12 pl-12 rounded-2xl bg-white/5 border-white/10 focus-visible:ring-primary/30 focus-visible:border-primary text-base placeholder:text-muted-foreground/50 shadow-inner"
            data-testid="input-search"
          />
        </form>
      </div>

      {!debouncedQuery ? (
        <div className="text-center py-16">
          <SearchIcon className="size-12 mx-auto text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground">Type to search apps...</p>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      ) : results && results.length > 0 ? (
        <div>
          <p className="text-sm text-muted-foreground mb-4">{results.length} result{results.length !== 1 ? "s" : ""} for "{debouncedQuery}"</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map(app => <AppCard key={app.id} app={app} />)}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 glass-card rounded-3xl">
          <div className="text-4xl mb-3">🔍</div>
          <p className="text-white font-medium mb-1">No results found</p>
          <p className="text-muted-foreground text-sm">Try a different search term</p>
        </div>
      )}
    </div>
  );
}
