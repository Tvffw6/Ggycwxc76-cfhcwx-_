import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateApp, useUpdateApp, useGetApp, useListCategories, getListAppsQueryKey, getGetAppQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/admin-layout";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Upload, X } from "lucide-react";
import { Link } from "wouter";
import { useEffect, useRef, useState } from "react";

const schema = z.object({
  title: z.string().min(1, "Title required"),
  url: z.string().url("Must be a valid URL"),
  categoryId: z.coerce.number().min(1, "Category required"),
  description: z.string().min(1, "Description required"),
  icon: z.string().optional(),
  featured: z.boolean().default(false),
});
type FormData = z.infer<typeof schema>;

interface AdminAppFormProps {
  params?: { id?: string };
}

export function AdminAppForm({ params }: AdminAppFormProps) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const editId = params?.id ? parseInt(params.id, 10) : undefined;
  const isEditing = !!editId;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [iconPreview, setIconPreview] = useState<string>("");

  const { data: existingApp, isLoading: loadingApp } = useGetApp(editId!, {
    query: { enabled: isEditing, queryKey: getGetAppQueryKey(editId!) },
  });
  const { data: categories, isLoading: loadingCats } = useListCategories();
  const createApp = useCreateApp();
  const updateApp = useUpdateApp();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", url: "", categoryId: 0, description: "", icon: "", featured: false },
  });

  useEffect(() => {
    if (existingApp) {
      form.reset({
        title: existingApp.title,
        url: existingApp.url,
        categoryId: existingApp.categoryId,
        description: existingApp.description,
        icon: existingApp.icon ?? "",
        featured: existingApp.featured,
      });
      setIconPreview(existingApp.icon ?? "");
    }
  }, [existingApp]);

  const currentIcon = form.watch("icon");

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const { url } = await res.json() as { url: string };
      form.setValue("icon", url);
      setIconPreview(url);
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleClearIcon = () => {
    form.setValue("icon", "");
    setIconPreview("");
  };

  const onSubmit = (data: FormData) => {
    const payload = { ...data, icon: data.icon || undefined };
    if (isEditing) {
      updateApp.mutate({ id: editId!, data: payload }, {
        onSuccess: () => {
          toast.success("App updated");
          queryClient.invalidateQueries({ queryKey: getListAppsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAppQueryKey(editId!) });
          setLocation("/admin");
        },
        onError: () => toast.error("Failed to update"),
      });
    } else {
      createApp.mutate({ data: payload }, {
        onSuccess: () => {
          toast.success("App created");
          queryClient.invalidateQueries({ queryKey: getListAppsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
          setLocation("/admin");
        },
        onError: () => toast.error("Failed to create"),
      });
    }
  };

  const isPending = createApp.isPending || updateApp.isPending;
  const isLoading = (isEditing && loadingApp) || loadingCats;
  const isImageUrl = currentIcon?.startsWith("http");

  return (
    <AdminLayout>
      <div className="max-w-lg mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-3">
          <Link href="/admin">
            <div className="size-9 rounded-full glass-card flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors">
              <ArrowLeft className="size-4 text-white/80" />
            </div>
          </Link>
          <h1 className="text-xl font-bold text-white">{isEditing ? "Edit App" : "Add New App"}</h1>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-11 rounded-xl" />)}
          </div>
        ) : (
          <div className="glass-card rounded-3xl p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Title</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="App name" className="bg-white/5 border-white/10 rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="url" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/70 text-xs uppercase tracking-wider">URL</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://example.com" className="bg-white/5 border-white/10 rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="categoryId" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Category</FormLabel>
                    <Select onValueChange={v => field.onChange(parseInt(v))} value={field.value ? String(field.value) : ""}>
                      <FormControl>
                        <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories?.map(cat => (
                          <SelectItem key={cat.id} value={String(cat.id)}>
                            {cat.icon} {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Description</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Short description" className="bg-white/5 border-white/10 rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* Icon field with image upload */}
                <FormField control={form.control} name="icon" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Icon</FormLabel>
                    <div className="space-y-2">
                      {/* Preview */}
                      {currentIcon && (
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                          <div className="size-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                            {isImageUrl ? (
                              <img src={currentIcon} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-2xl">{currentIcon}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-muted-foreground truncate">{currentIcon}</div>
                          </div>
                          <button type="button" onClick={handleClearIcon} className="text-muted-foreground hover:text-white transition-colors">
                            <X className="size-4" />
                          </button>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="🚀 emoji or https://image-url.com/icon.png"
                            className="bg-white/5 border-white/10 rounded-xl flex-1"
                            onChange={e => { field.onChange(e); setIconPreview(e.target.value); }}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={handleUploadClick}
                          disabled={uploading}
                          className="shrink-0 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white size-10"
                          title="Upload image"
                        >
                          {uploading ? (
                            <div className="size-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                          ) : (
                            <Upload className="size-4" />
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">Enter an emoji, paste an image URL, or click ↑ to upload an image file (PNG, JPG, WebP, max 5MB)</p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="featured" render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-4 py-3">
                    <div>
                      <FormLabel className="text-white/80 text-sm font-medium">Featured App</FormLabel>
                      <p className="text-xs text-muted-foreground mt-0.5">Show in the featured section on home</p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )} />

                <div className="flex gap-3 pt-2">
                  <Link href="/admin" className="flex-1">
                    <Button type="button" variant="outline" className="w-full rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit" disabled={isPending} className="flex-1 rounded-xl bg-primary hover:bg-primary/90 text-white">
                    {isPending ? <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> : (isEditing ? "Save Changes" : "Add App")}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
