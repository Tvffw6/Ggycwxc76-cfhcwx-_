import { useGetCategory, getGetCategoryQueryKey } from "@workspace/api-client-react";
import { AppCard } from "@/components/app-card";
import { Link } from "wouter";

const IOS_BLUE = "#007aff";
const IOS_GRAY = "#8e8e93";
const IOS_SEP = "#c6c6c8";
const IOS_BG = "#efeff4";
const IOS_HDR_TXT = "#6d6d72";

interface CategoryProps { id: string }

function SkeletonRow() {
  return (
    <div style={{ background: "#fff", display: "flex", alignItems: "center", padding: "10px 16px", borderBottom: `0.5px solid ${IOS_SEP}`, minHeight: 44 }}>
      <div style={{ width: 29, height: 29, borderRadius: 6, background: "#e5e5ea", marginRight: 14, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ height: 16, background: "#e5e5ea", borderRadius: 3, width: "50%", marginBottom: 5 }} />
        <div style={{ height: 12, background: "#f2f2f7", borderRadius: 3, width: "70%" }} />
      </div>
    </div>
  );
}

export function Category({ id }: CategoryProps) {
  const numId = parseInt(id, 10);
  const { data: category, isLoading } = useGetCategory(numId, {
    query: { enabled: !!numId, queryKey: getGetCategoryQueryKey(numId) },
  });

  if (isLoading) {
    return <div>{[...Array(6)].map((_, i) => <SkeletonRow key={i} />)}</div>;
  }

  if (!category) {
    return (
      <div style={{ padding: "50px 16px", textAlign: "center", background: "#fff" }}>
        <div style={{ fontSize: 44, marginBottom: 12 }}>📭</div>
        <div style={{ fontSize: 17, color: "#000", marginBottom: 8 }}>Category not found</div>
        <Link href="/" style={{ fontSize: 17, color: IOS_BLUE }}>Go Home</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Category header */}
      <div style={{ background: "#fff", padding: "13px 16px", display: "flex", alignItems: "center", gap: 13, borderBottom: `0.5px solid ${IOS_SEP}` }}>
        <div style={{
          width: 60, height: 60, borderRadius: 13, flexShrink: 0,
          background: category.color ?? "#8e8e93",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
        }}>
          <span style={{ fontSize: 30 }}>{category.icon}</span>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, color: "#000", letterSpacing: "-0.43px" }}>{category.name}</div>
          {category.description && (
            <div style={{ fontSize: 13, color: IOS_GRAY, marginTop: 3 }}>{category.description}</div>
          )}
        </div>
      </div>

      {category.apps.length === 0 ? (
        <div style={{ background: "#fff", padding: "50px 16px", textAlign: "center", borderTop: `0.5px solid ${IOS_SEP}` }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>📭</div>
          <div style={{ fontSize: 17, color: IOS_GRAY }}>No apps in this category yet</div>
        </div>
      ) : (
        <>
          <div style={{
            background: IOS_BG, padding: "7px 16px 5px", fontSize: 13,
            color: IOS_HDR_TXT, textTransform: "uppercase", letterSpacing: "0.06em",
            borderBottom: `0.5px solid ${IOS_SEP}`, borderTop: `0.5px solid ${IOS_SEP}`,
          }}>
            {category.apps.length} {category.apps.length === 1 ? "Application" : "Applications"}
          </div>
          <div>{category.apps.map(app => <AppCard key={app.id} app={app} />)}</div>
        </>
      )}
      <div style={{ height: 24 }} />
    </div>
  );
}
