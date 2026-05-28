import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { HomeIcon, LayoutGrid, Search, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { icon: HomeIcon, label: "Home", href: "/" },
    { icon: LayoutGrid, label: "Categories", href: "/#categories" },
    { icon: Search, label: "Search", href: "/search" },
    { icon: Settings, label: "Admin", href: "/admin" },
  ];

  return (
    <div className="flex min-h-[100dvh] w-full flex-col md:flex-row bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border/10 bg-background/50 backdrop-blur-xl p-4 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-2 mb-8 mt-4">
          <div className="size-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.4)]">
            <LayoutGrid className="size-4 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-white/60">WebHub</span>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href) && !item.href.includes('#'));
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 group",
                  isActive 
                    ? "bg-white/10 text-white shadow-sm" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                )}>
                  <item.icon className={cn(
                    "size-5 transition-colors",
                    isActive ? "text-primary" : "group-hover:text-white/80"
                  )} />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0 relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.apply/noise.svg')] opacity-[0.03] mix-blend-overlay pointer-events-none" />
        <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden glass-nav fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-6 py-4 pb-safe border-t border-white/5">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href) && !item.href.includes('#'));
          return (
            <Link key={item.href} href={item.href}>
              <div className="flex flex-col items-center gap-1 cursor-pointer">
                <div className={cn(
                  "p-1.5 rounded-full transition-all",
                  isActive ? "bg-white/10" : ""
                )}>
                  <item.icon className={cn(
                    "size-5 transition-colors",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )} />
                </div>
                <span className={cn(
                  "text-[10px] font-medium transition-colors",
                  isActive ? "text-white" : "text-muted-foreground"
                )}>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
