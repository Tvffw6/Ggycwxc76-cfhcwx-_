import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateCategory, useListCategories, getListCategoriesQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/admin-layout";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

const COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#f97316",
];

const schema = z.object({
  name: z.string().min(1, "Name required"),
  slug: z.string().min(1, "Slug required").regex(/^[a-z0-9-]+$/, "Only lowercase letters, numbers, and hyphens"),
  icon: z.string().min(1, "Icon required"),
  color: z.string().min(1, "Color required"),
  description: z.string().optional(),
  sortOrder: z.coerce.number().min(0).default(0),
});
type FormData = z.infer<typeof schema>;

export function AdminCategoryForm() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const createCategory = useCreateCategory();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "", icon: "📦", color: "#6366f1", description: "", sortOrder: 0 },
  });

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    form.setValue("name", name);
    const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    form.setValue("slug", slug);
  };

  const onSubmit = (data: FormData) => {
    createCategory.mutate({ data }, {
      onSuccess: () => {
        toast.success("Category created");
        queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        setLocation("/admin");
      },
      onError: () => toast.error("Failed to create category"),
    });
  };

  return (
    <AdminLayout>
      <div className="max-w-lg mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-3">
          <Link href="/admin">
            <div className="size-9 rounded-full glass-card flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors">
              <ArrowLeft className="size-4 text-white/80" />
            </div>
          </Link>
          <h1 className="text-xl font-bold text-white">Add New Category</h1>
        </div>

        <div className="glass-card rounded-3xl p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Name</FormLabel>
                  <FormControl>
                    <Input {...field} onChange={handleNameChange} placeholder="Category name" className="bg-white/5 border-white/10 rounded-xl" data-testid="input-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="slug" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Slug</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="my-category" className="bg-white/5 border-white/10 rounded-xl font-mono text-sm" data-testid="input-slug" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="icon" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Icon (emoji)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="📦" className="bg-white/5 border-white/10 rounded-xl text-2xl" data-testid="input-icon" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="color" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Color</FormLabel>
                  <FormControl>
                    <div className="space-y-2">
                      <div className="flex gap-2 flex-wrap">
                        {COLORS.map(c => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => field.onChange(c)}
                            className={`size-8 rounded-full transition-all ${field.value === c ? "ring-2 ring-white ring-offset-2 ring-offset-background scale-110" : "opacity-70 hover:opacity-100"}`}
                            style={{ backgroundColor: c }}
                            data-testid={`button-color-${c}`}
                          />
                        ))}
                      </div>
                      <Input {...field} placeholder="#6366f1" className="bg-white/5 border-white/10 rounded-xl font-mono text-sm" data-testid="input-color" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Description (optional)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Short description" className="bg-white/5 border-white/10 rounded-xl" data-testid="input-description" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="sortOrder" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Sort Order</FormLabel>
                  <FormControl>
                    <Input {...field} type="number" min="0" className="bg-white/5 border-white/10 rounded-xl" data-testid="input-sort-order" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="flex gap-3 pt-2">
                <Link href="/admin" className="flex-1">
                  <Button type="button" variant="outline" className="w-full rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={createCategory.isPending} className="flex-1 rounded-xl bg-primary hover:bg-primary/90 text-white" data-testid="button-submit">
                  {createCategory.isPending ? <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> : "Create Category"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </AdminLayout>
  );
}
