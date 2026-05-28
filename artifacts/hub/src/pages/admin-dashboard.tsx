import {
  useListApps, useListCategories, useGetStats, useDeleteApp, useDeleteCategory,
  useDeleteAllApps, useGetSettings, useUpdateSettings,
  getListAppsQueryKey, getListCategoriesQueryKey, getGetStatsQueryKey, getGetSettingsQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/admin-layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Pencil, Trash2, AppWindowMac, Tag, MousePointerClick, TrendingUp, Trash, Megaphone, Save } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";

export function AdminDashboard() {
  const queryClient = useQueryClient();
  const { data: stats, isLoading: loadingStats } = useGetStats();
  const { data: apps, isLoading: loadingApps } = useListApps();
  const { data: categories, isLoading: loadingCats } = useListCategories();
  const { data: settings } = useGetSettings();
  const deleteApp = useDeleteApp();
  const deleteCat = useDeleteCategory();
  const deleteAllApps = useDeleteAllApps();
  const updateSettings = useUpdateSettings();

  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (settings?.announcement != null) setAnnouncement(settings.announcement ?? "");
  }, [settings]);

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

  const handleDeleteAllApps = () => {
    if (!confirm("Delete ALL apps? This cannot be undone.")) return;
    deleteAllApps.mutate(undefined, {
      onSuccess: () => {
        toast.success("All apps deleted");
        queryClient.invalidateQueries({ queryKey: getListAppsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      },
      onError: () => toast.error("Failed to delete all apps"),
    });
  };

  const handleDeleteCategory = (id: number, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    deleteCat.mutate({ id }, {
      onSuccess: () => {
        toast.success(`Deleted category "${name}"`);
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      },
      onError: () => toast.error("Failed to delete"),
    });
  };

  const handleSaveAnnouncement = () => {
    updateSettings.mutate({ data: { announcement: announcement || null } }, {
      onSuccess: () => {
        toast.success("Announcement saved");
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
      },
      onError: () => toast.error("Failed to save announcement"),
    });
  };

  const handleClearAnnouncement = () => {
    setAnnouncement("");
    updateSettings.mutate({ data: { announcement: null } }, {
      onSuccess: () => {
        toast.success("Announcement cleared");
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
      },
      onError: () => toast.error("Failed to clear"),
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

        {/* Announcement Banner Editor */}
        <div>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Megaphone className="size-5 text-amber-400" /> Announcement Banner
          </h2>
          <div className="glass-card rounded-2xl p-4 space-y-3">
            <p className="text-xs text-muted-foreground">Shows an orange banner at the top of every page. Leave empty to hide.</p>
            <textarea
              value={announcement}
              onChange={e => setAnnouncement(e.target.value)}
              placeholder="Enter announcement text..."
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-muted-foreground resize-none outline-none focus:border-primary/50"
            />
            {settings?.announcement && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-sm text-amber-300">
                Active: "{settings.announcement}"
              </div>
            )}
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleSaveAnnouncement}
                disabled={updateSettings.isPending}
                className="gap-2 bg-primary hover:bg-primary/90 rounded-xl h-9"
              >
                <Save className="size-3.5" /> Save
              </Button>
              {settings?.announcement && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleClearAnnouncement}
                  disabled={updateSettings.isPending}
                  className="rounded-xl h-9 border-white/10 bg-white/5 hover:bg-white/10 text-white"
                >
                  Clear Banner
                </Button>
              )}
            </div>
          </div>
        </div>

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
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleDeleteAllApps}
                disabled={deleteAllApps.isPending || !apps?.length}
                className="rounded-xl border-destructive/40 bg-destructive/10 hover:bg-destructive/20 text-destructive h-9 gap-2"
              >
                <Trash className="size-3.5" /> Delete All
              </Button>
              <Link href="/admin/apps/new">
                <Button size="sm" className="rounded-xl bg-primary hover:bg-primary/90 h-9 gap-2">
                  <Plus className="size-4" /> Add App
                </Button>
              </Link>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            {loadingApps ? (
              <div className="p-4 space-y-3">
                {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
              </div>
            ) : apps && apps.length > 0 ? (
              <div className="divide-y divide-white/5">
                {apps.map(app => (
                  <div key={app.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors">
                    <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                      {app.icon ? (
                        app.icon.startsWith("http") ? (
                          <img src={app.icon} alt={app.title} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-lg">{app.icon}</span>
                        )
                      ) : (
                        <span className="text-sm font-bold text-muted-foreground">{app.title.charAt(0)}</span>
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
                        <Button size="icon" variant="ghost" className="size-8 text-muted-foreground hover:text-white hover:bg-white/10">
                          <Pencil className="size-3.5" />
                        </Button>
                      </Link>
                      <Button size="icon" variant="ghost" onClick={() => handleDeleteApp(app.id, app.title)} className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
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
              <Button size="sm" variant="outline" className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 h-9 gap-2 text-white">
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
                  <div key={cat.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors">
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
                      <Button size="icon" variant="ghost" className="size-8 text-muted-foreground hover:text-white hover:bg-white/10">
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDeleteCategory(cat.id, cat.name)} className="size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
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
