import { useGetCategory, getGetCategoryQueryKey } from "@workspace/api-client-react";
import { AppCard } from "@/components/app-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

interface CategoryProps {
  id: string;
}

export function Category({ id }: CategoryProps) {
  const numId = parseInt(id, 10);
  const { data: category, isLoading } = useGetCategory(numId, {
    query: { enabled: !!numId, queryKey: getGetCategoryQueryKey(numId) },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <Skeleton className="h-8 w-48 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Category not found</p>
        <Link href="/">
          <span className="text-primary text-sm mt-2 inline-block cursor-pointer hover:underline">Go home</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out fill-mode-both">
      <div className="flex items-center gap-4">
        <Link href="/">
          <div className="size-9 rounded-full glass-card flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors">
            <ArrowLeft className="size-4 text-white/80" />
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <div
            className="size-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg"
            style={{ background: `linear-gradient(135deg, ${category.color}33, ${category.color}11)`, border: `1px solid ${category.color}33` }}
          >
            {category.icon}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{category.name}</h1>
            {category.description && <p className="text-sm text-muted-foreground">{category.description}</p>}
          </div>
        </div>
      </div>

      {category.apps.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-3xl">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-muted-foreground">No apps in this category yet</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{category.apps.length} {category.apps.length === 1 ? "app" : "apps"}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {category.apps.map(app => <AppCard key={app.id} app={app} />)}
          </div>
        </>
      )}
    </div>
  );
}
