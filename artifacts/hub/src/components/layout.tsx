import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Star, Database, Clock, ArrowDownToLine, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetSettings } from "@workspace/api-client-react";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

const TABS = [
  { href: "/", icon: Star, label: "Cydia" },
  { href: "/sources", icon: Database, label: "Sources" },
  { href: "/changes", icon: Clock, label: "Changes" },
  { href: "/popular", icon: ArrowDownToLine, label: "Installed" },
  { href: "/search", icon: Search, label: "Search" },
];

const IOS_BLUE = "#007aff";
const IOS_GRAY = "#8e8e93";
const IOS_SEP = "#c6c6c8";

export function MainLayout({ children, title = "Home" }: LayoutProps) {
  const [location] = useLocation();
  const { data: settings } = useGetSettings();
  const announcement = settings?.announcement;

  return (
    <div style={{ background: "#efeff4", minHeight: "100dvh", fontFamily: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif", color: "#000" }}>
      {/* Announcement Banner */}
      {announcement && (
        <div style={{
          background: "#ff9500",
          padding: "9px 16px",
          textAlign: "center",
          fontSize: 13,
          fontWeight: 600,
          color: "#fff",
          letterSpacing: "-0.08px",
          lineHeight: "1.4",
          position: "sticky",
          top: 0,
          zIndex: 201,
        }}>
          {announcement}
        </div>
      )}

      {/* Navigation Bar */}
      <header style={{
        background: "rgba(249,249,249,0.94)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: `0.5px solid ${IOS_SEP}`,
        position: "sticky",
        top: announcement ? undefined : 0,
        zIndex: 200,
        height: 44,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 16px",
      }}>
        <Link href="/admin/login">
          <button style={{ fontSize: 17, color: IOS_BLUE, background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "inherit" }}>
            About
          </button>
        </Link>
        <span style={{ fontSize: 17, fontWeight: 600, color: "#000", position: "absolute", left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap" }}>
          {title}
        </span>
        <button
          onClick={() => window.location.reload()}
          style={{ fontSize: 17, color: IOS_BLUE, background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "inherit" }}
        >
          Reload
        </button>
      </header>

      {/* Content */}
      <div style={{ paddingBottom: 49 }}>{children}</div>

      {/* Tab Bar */}
      <nav style={{
        background: "rgba(249,249,249,0.94)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderTop: `0.5px solid ${IOS_SEP}`,
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        height: 49,
        display: "flex",
        zIndex: 200,
      }}>
        {TABS.map(({ href, icon: Icon, label }) => {
          const isActive = href === "/" ? location === "/" : location.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                cursor: "pointer",
                color: isActive ? IOS_BLUE : IOS_GRAY,
                textDecoration: "none",
              }}
            >
              <Icon size={22} fill={isActive ? "currentColor" : "none"} strokeWidth={isActive ? 0 : 1.5} />
              <span style={{ fontSize: 10, letterSpacing: "-0.24px", fontFamily: "inherit" }}>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
