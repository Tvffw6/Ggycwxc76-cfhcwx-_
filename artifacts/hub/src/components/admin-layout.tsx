import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, LogOut, ArrowLeft } from "lucide-react";
import { useAdminMe, useAdminLogout } from "@workspace/api-client-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [location, setLocation] = useLocation();
  const { data: session, isLoading } = useAdminMe({
    query: { retry: false, queryKey: ["admin-me-layout"] },
  });
  const logout = useAdminLogout();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" /></div>;

  if (!session?.authenticated) {
    setLocation("/admin/login");
    return null;
  }

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        toast.success("Logged out");
        setLocation("/admin/login");
      }
    });
  };

  return (
    <div className="dark min-h-screen w-full flex flex-col bg-background">
      <header className="glass-nav border-b border-white/5 px-4 h-16 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white hover:bg-white/5">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="size-6 rounded bg-primary/20 flex items-center justify-center">
              <LayoutDashboard className="size-3.5 text-primary" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-white">Hub Admin</span>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-white hover:bg-white/5">
          <LogOut className="size-4 mr-2" />
          Sign Out
        </Button>
      </header>
      
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none" />
        <div className="relative z-10">{children}</div>
      </main>
    </div>
  );
}
