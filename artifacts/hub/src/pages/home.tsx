import { useListFeaturedApps, useListCategories, useListApps } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";

const IOS_BLUE = "#007aff";
const IOS_GRAY = "#8e8e93";
const IOS_SEP = "#c6c6c8";
const IOS_BG = "#efeff4";
const IOS_HDR_TXT = "#6d6d72";

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      background: IOS_BG,
      padding: "7px 16px 5px",
      fontSize: 13,
      color: IOS_HDR_TXT,
      textTransform: "uppercase",
      letterSpacing: "0.06em",
      borderBottom: `0.5px solid ${IOS_SEP}`,
      borderTop: `0.5px solid ${IOS_SEP}`,
      marginTop: 18,
    }}>
      {children}
    </div>
  );
}

function GridCell({ href, icon, bg, label }: { href: string; icon: string; bg: string; label: string }) {
  return (
    <Link href={href} style={{
      background: "#fff",
      padding: "10px 14px",
      display: "flex",
      alignItems: "center",
      gap: 10,
      cursor: "pointer",
      minHeight: 44,
      color: "#000",
      textDecoration: "none",
    }}>
      <div style={{ width: 29, height: 29, borderRadius: 6, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
        {icon}
      </div>
      <span style={{ fontSize: 15, color: "#000", flex: 1, letterSpacing: "-0.24px" }}>{label}</span>
      <span style={{ color: "#c7c7cc", fontSize: 18, fontWeight: 300 }}>›</span>
    </Link>
  );
}

function NavRow({ href, children, badge }: { href: string; children: React.ReactNode; badge?: boolean }) {
  return (
    <Link href={href} style={{
      background: "#fff",
      display: "flex",
      alignItems: "center",
      padding: "11px 16px",
      borderBottom: `0.5px solid ${IOS_SEP}`,
      cursor: "pointer",
      minHeight: 44,
      textDecoration: "none",
    }}>
      <div style={{ flex: 1, fontSize: 17, color: "#000", letterSpacing: "-0.41px" }}>{children}</div>
      {badge && (
        <span style={{ background: "#ff3b30", color: "#fff", fontSize: 11, fontWeight: 700, padding: "1px 5px", borderRadius: 3, marginRight: 6 }}>New</span>
      )}
      <span style={{ color: "#c7c7cc", fontSize: 20, fontWeight: 300 }}>›</span>
    </Link>
  );
}

import { AppCard } from "@/components/app-card";

export function Home() {
  const { data: categories } = useListCategories();
  const { data: featured } = useListFeaturedApps();
  const { data: allApps } = useListApps({ limit: 200 });

  const countFor = (catId: number) => allApps?.filter(a => a.categoryId === catId).length ?? 0;

  return (
    <div>
      {/* Welcome banner */}
      <div style={{ background: "#fff", padding: "13px 16px", display: "flex", alignItems: "center", gap: 13, borderBottom: `0.5px solid ${IOS_SEP}` }}>
        <div style={{
          width: 60, height: 60, borderRadius: 13, flexShrink: 0, overflow: "hidden",
          background: "linear-gradient(145deg, #c8860a 0%, #e6a817 40%, #f5c842 70%, #c8860a 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
        }}>
          <span style={{ fontSize: 34 }}>📦</span>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, color: "#000", letterSpacing: "-0.43px" }}>Welcome to WebHub™</div>
          <div style={{ fontSize: 13, color: IOS_BLUE, marginTop: 3 }}>by WebHub Team</div>
        </div>
      </div>

      {/* 2×2 quick-link grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: `0.5px solid ${IOS_SEP}` }}>
        <div style={{ borderRight: `0.5px solid ${IOS_SEP}`, borderBottom: `0.5px solid ${IOS_SEP}` }}>
          <GridCell href="/sources"  icon="📁" bg="#007aff" label="Sources" />
        </div>
        <div style={{ borderBottom: `0.5px solid ${IOS_SEP}` }}>
          <GridCell href="/search"   icon="🔍" bg="#5856d6" label="Search"  />
        </div>
        <div style={{ borderRight: `0.5px solid ${IOS_SEP}` }}>
          <GridCell href="/popular"  icon="⭐" bg="#ff9500" label="Featured" />
        </div>
        <div>
          <GridCell href="/changes"  icon="🆕" bg="#34c759" label="Changes"  />
        </div>
      </div>

      {/* Admin / manage row */}
      <div style={{ borderTop: `0.5px solid ${IOS_SEP}` }}>
        <NavRow href="/admin">
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 29, height: 29, borderRadius: 6, background: "#30b0c7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>⚙️</div>
            Manage Content
          </span>
        </NavRow>
      </div>

      {/* Plain navigation rows */}
      <div style={{ marginTop: 18, borderTop: `0.5px solid ${IOS_SEP}` }}>
        <NavRow href="/popular">Top Rated Apps</NavRow>
        <NavRow href="/changes" badge>Find New Applications</NavRow>
        <NavRow href="/sources">Browse All Categories</NavRow>
      </div>

      {/* Categories */}
      <SectionHeader>Categories</SectionHeader>
      <div>
        {categories?.map(cat => (
          <Link key={cat.id} href={`/category/${cat.id}`} style={{
            background: "#fff",
            display: "flex",
            alignItems: "center",
            padding: "10px 16px",
            borderBottom: `0.5px solid ${IOS_SEP}`,
            cursor: "pointer",
            minHeight: 44,
            textDecoration: "none",
          }}>
            <div style={{
              width: 29, height: 29, marginRight: 14, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, borderRadius: 6, overflow: "hidden",
              background: cat.color ?? "#8e8e93",
            }}>
              <span>{cat.icon}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 17, color: "#000", letterSpacing: "-0.41px" }}>{cat.name}</div>
              {cat.description && <div style={{ fontSize: 13, color: IOS_GRAY, marginTop: 1 }}>{cat.description}</div>}
            </div>
            {countFor(cat.id) > 0 && (
              <span style={{ fontSize: 17, color: IOS_GRAY, marginRight: 5 }}>{countFor(cat.id)}</span>
            )}
            <span style={{ color: "#c7c7cc", fontSize: 20, fontWeight: 300 }}>›</span>
          </Link>
        ))}
      </div>

      {/* Featured apps */}
      {featured && featured.length > 0 && (
        <>
          <SectionHeader>Featured Apps</SectionHeader>
          <div>{featured.map(app => <AppCard key={app.id} app={app} />)}</div>
        </>
      )}

      {/* Info section */}
      <SectionHeader>Information</SectionHeader>
      <div>
        <NavRow href="/admin/login">About WebHub</NavRow>
        <NavRow href="/admin">Admin Panel</NavRow>
      </div>

      <div style={{ height: 24 }} />
    </div>
  );
}
