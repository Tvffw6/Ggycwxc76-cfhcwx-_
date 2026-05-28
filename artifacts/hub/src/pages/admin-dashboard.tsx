import { useListApps, useListCategories, useGetStats, useDeleteApp, useDeleteCategory, getListAppsQueryKey, getListCategoriesQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/admin-layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Pencil, Trash2, LayoutGrid, AppWindowMac, Tag, MousePointerClick, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export function AdminDashboard() {
  const queryClient = useQueryClient();
  const { data: stats, isLoading: loadingStats } = useGetStats();
  const { data: apps, isLoading: loadingApps } = useListApps();
  const { data: categories, isLoading: loadingCats } = useListCategories();
  const deleteApp = useDeleteApp();
  const deleteCat = useDeleteCategory();

  const handleDeleteApp = (id: number, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    deleteApp.mutate({ id }, {
      onSuccess: () => {
        toast.success(`Deleted "${title}"`);
        queryClient.invalidateQueries({ queryKey: getListAppsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      },
      onError: () => toast.error("Failed to delete"),
    });
  };

  const handleDeleteCategory = (id: number, name: string) => {
    if (!confirm(`Delete category "${name}"? Apps in this category won't be deleted.`)) return;
    deleteCat.mutate({ id }, {
      onSuccess: () => {
        toast.success(`Deleted category "${name}"`);
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      },
      onError: () => toast.error("Failed to delete"),
    });
  };

  const statCards = [
    { icon: AppWindowMac, label: "Total Apps", value: stats?.totalApps, color: "text-primary" },
    { icon: Tag, label: "Categories", value: stats?.totalCategories, color: "text-accent" },
    { icon: MousePointerClick, label: "Total Clicks", value: stats?.totalClicks, color: "text-emerald-400" },
    { icon: TrendingUp, label: "Added This Week", value: stats?.recentAppsCount, color: "text-amber-400" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Stats */}
        <div>
          <h2 className="text-lg font-bold text-white mb-4">Overview</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {statCards.map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="glass-card rounded-2xl p-4 space-y-2">
                <Icon className={`size-5 ${color}`} />
                {loadingStats ? (
                  <Skeleton className="h-7 w-12 rounded" />
                ) : (
                  <div className="text-2xl font-bold text-white">{value ?? 0}</div>
                )}
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Apps Management */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">Apps</h2>
            <Link href="/admin/apps/new">
              <Button size="sm" className="rounded-xl bg-primary hover:bg-primary/90 h-9 gap-2" data-testid="button-add-app">
                <Plus className="size-4" /> Add App
              </Button>
            </Link>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            {loadingApps ? (
              <div className="p-4 space-y-3">
                {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
              </div>
            ) : apps && apps.length > 0 ? (
              <div className="divide-y divide-white/5">
                {apps.map(app => (
                  <div key={app.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors" data-testid={`row-app-${app.id}`}>
                    <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-lg">
                      {app.icon && !app.icon.startsWith('http') ? app.icon : (
                        app.icon ? <img src={app.icon} alt="" className="w-full h-full object-cover rounded-xl" /> : app.title.charAt(0)
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-white truncate">{app.title}</div>
                      <div className="text-xs text-muted-foreground truncate">{app.url}</div>
                    </div>
                    <div className="hidden sm:block text-xs text-muted-foreground px-2 py-1 rounded-full bg-white/5 border border-white/5">{app.categoryName}</div>
                    {app.featured && <span className="hidden sm:block text-xs px-2 py-1 rounded-full bg-primary/20 text-primary border border-primary/20">Featured</span>}
                    <div className="flex gap-1 shrink-0">
                      <Link href={`/admin/apps/${app.id}/edit`}>
                        <Button size="icon" variant="ghost" className="size-8 text-muted-foreground hover:text-white hover:bg-white/10" data-testid={`button-edit-app-${app.id}`}>
                          <Pencil className="size-3.5" />
                        </Button>
                      </Link>
                      <Button size="icon" variant="ghost" onClick={() => handleDeleteApp(app.id, app.title)} className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10" data-testid={`button-delete-app-${app.id}`}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-muted-foreground">No apps yet</div>
            )}
          </div>
        </div>

        {/* Categories Management */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">Categories</h2>
            <Link href="/admin/categories/new">
              <Button size="sm" variant="outline" className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 h-9 gap-2 text-white" data-testid="button-add-category">
                <Plus className="size-4" /> Add Category
              </Button>
            </Link>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            {loadingCats ? (
              <div className="p-4 space-y-3">
                {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
              </div>
            ) : categories && categories.length > 0 ? (
              <div className="divide-y divide-white/5">
                {categories.map(cat => (
                  <div key={cat.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors" data-testid={`row-category-${cat.id}`}>
                    <div
                      className="size-10 rounded-xl flex items-center justify-center shrink-0 text-xl"
                      style={{ background: `${cat.color}22`, border: `1px solid ${cat.color}33` }}
                    >
                      {cat.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-white">{cat.name}</div>
                      <div className="text-xs text-muted-foreground">/{cat.slug}</div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button size="icon" variant="ghost" className="size-8 text-muted-foreground hover:text-white hover:bg-white/10" data-testid={`button-edit-category-${cat.id}`}>
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDeleteCategory(cat.id, cat.name)} className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10" data-testid={`button-delete-category-${cat.id}`}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-muted-foreground">No categories yet</div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
