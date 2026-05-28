import { useListFeaturedApps, useListRecentApps, useListPopularApps, useListCategories } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AppCard } from "@/components/app-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: featured, isLoading: isLoadingFeatured } = useListFeaturedApps();
  const { data: recent, isLoading: isLoadingRecent } = useListRecentApps({ limit: 6 });
  const { data: popular, isLoading: isLoadingPopular } = useListPopularApps({ limit: 6 });
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out fill-mode-both">
      {/* Header & Search */}
      <div className="space-y-6">
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
          <Input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search applications..." 
            className="h-12 pl-12 rounded-2xl bg-white/5 border-white/10 focus-visible:ring-primary/30 focus-visible:border-primary text-base placeholder:text-muted-foreground/50 shadow-inner"
          />
        </form>

        {/* Categories Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
          {isLoadingCategories ? (
            Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-9 w-24 rounded-full shrink-0" />)
          ) : (
            categories?.map(cat => (
              <Link key={cat.id} href={`/category/${cat.id}`}>
                <div 
                  className="px-4 py-2 shrink-0 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span>{cat.icon}</span>
                  {cat.name}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Featured Banner */}
      <section>
        <h2 className="text-lg font-bold tracking-tight text-white mb-4 flex items-center gap-2">
          Featured
          <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
        </h2>
        {isLoadingFeatured ? (
          <Skeleton className="h-64 w-full rounded-3xl" />
        ) : featured && featured.length > 0 ? (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-background to-accent/10 border border-white/10 p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.apply/noise.svg')] opacity-[0.05] mix-blend-overlay" />
            <div className="size-24 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center shrink-0 shadow-2xl relative z-10 backdrop-blur-md">
              {featured[0].icon && !featured[0].icon.startsWith('http') ? (
                <span className="text-4xl">{featured[0].icon}</span>
              ) : featured[0].icon ? (
                 <img src={featured[0].icon} alt="" className="w-full h-full object-cover rounded-[2rem]" />
              ) : (
                <span className="text-4xl font-bold text-white/50">{featured[0].title.charAt(0)}</span>
              )}
            </div>
            <div className="flex-1 text-center md:text-left relative z-10">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/20 text-primary border border-primary/20 text-xs font-semibold mb-3">
                App of the Day
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">{featured[0].title}</h3>
              <p className="text-white/60 text-sm sm:text-base max-w-md">{featured[0].description}</p>
            </div>
            <div className="relative z-10 w-full md:w-auto mt-4 md:mt-0">
               <AppCard app={featured[0]} />
            </div>
          </div>
        ) : null}
      </section>

      {/* Popular Apps */}
      <section>
         <h2 className="text-lg font-bold tracking-tight text-white mb-4">Trending Now</h2>
         {isLoadingPopular ? (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
             {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
           </div>
         ) : (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
             {popular?.map(app => <AppCard key={app.id} app={app} />)}
           </div>
         )}
      </section>

      {/* Recent Apps */}
      <section>
         <h2 className="text-lg font-bold tracking-tight text-white mb-4">Recently Added</h2>
         {isLoadingRecent ? (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
             {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
           </div>
         ) : (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
             {recent?.map(app => <AppCard key={app.id} app={app} />)}
           </div>
         )}
      </section>
    </div>
  );
}
