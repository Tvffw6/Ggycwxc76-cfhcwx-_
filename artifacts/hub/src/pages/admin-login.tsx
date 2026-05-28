import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAdminLogin, useAdminMe, getAdminMeQueryKey } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Lock, LayoutGrid } from "lucide-react";
import { useEffect } from "react";

const schema = z.object({
  password: z.string().min(1, "Password required"),
});
type FormData = z.infer<typeof schema>;

export function AdminLogin() {
  const [, setLocation] = useLocation();
  const { data: session, isLoading: checkingAuth } = useAdminMe({
    query: { retry: false, queryKey: ["admin-me-login"] },
  });
  const login = useAdminLogin();

  useEffect(() => {
    if (session?.authenticated) setLocation("/admin");
  }, [session]);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { password: "" },
  });

  const onSubmit = (data: FormData) => {
    login.mutate(
      { data: { password: data.password } },
      {
        onSuccess: () => {
          toast.success("Welcome back");
          setLocation("/admin");
        },
        onError: () => {
          toast.error("Invalid password");
          form.setValue("password", "");
        },
      }
    );
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />

      <div className="w-full max-w-sm relative z-10">
        <div className="glass-card rounded-3xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="size-16 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(168,85,247,0.4)]">
              <LayoutGrid className="size-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mt-4">Admin Access</h1>
            <p className="text-muted-foreground text-sm">Enter your password to continue</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/70 text-xs uppercase tracking-wider">Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                        <Input
                          type="password"
                          {...field}
                          className="pl-10 h-11 bg-white/5 border-white/10 focus-visible:border-primary focus-visible:ring-primary/30 rounded-xl"
                          placeholder="••••••••"
                          data-testid="input-password"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                disabled={login.isPending}
                className="w-full h-11 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold shadow-[0_0_24px_rgba(168,85,247,0.3)]"
                data-testid="button-login"
              >
                {login.isPending ? (
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : "Sign In"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
