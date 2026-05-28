import { useListCategories, useListApps } from "@workspace/api-client-react";
import { Link } from "wouter";

const IOS_GRAY = "#8e8e93";
const IOS_SEP = "#c6c6c8";
const IOS_BG = "#efeff4";
const IOS_HDR_TXT = "#6d6d72";

function SkeletonRow() {
  return (
    <div style={{ background: "#fff", display: "flex", alignItems: "center", padding: "10px 16px", borderBottom: `0.5px solid ${IOS_SEP}`, minHeight: 44 }}>
      <div style={{ width: 29, height: 29, borderRadius: 6, background: "#e5e5ea", marginRight: 14, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ height: 16, background: "#e5e5ea", borderRadius: 3, width: "45%", marginBottom: 5 }} />
        <div style={{ height: 12, background: "#f2f2f7", borderRadius: 3, width: "60%" }} />
      </div>
    </div>
  );
}

export function Sources() {
  const { data: categories, isLoading } = useListCategories();
  const { data: allApps } = useListApps({ limit: 500 });

  const countFor = (catId: number) => allApps?.filter(a => a.categoryId === catId).length ?? 0;

  return (
    <div>
      <div style={{
        background: IOS_BG, padding: "7px 16px 5px", fontSize: 13,
        color: IOS_HDR_TXT, textTransform: "uppercase", letterSpacing: "0.06em",
        borderBottom: `0.5px solid ${IOS_SEP}`,
      }}>
        App Sources
      </div>
      <div>
        {isLoading
          ? [...Array(8)].map((_, i) => <SkeletonRow key={i} />)
          : categories?.map(cat => (
              <Link key={cat.id} href={`/category/${cat.id}`} style={{
                background: "#fff", display: "flex", alignItems: "center",
                padding: "10px 16px", borderBottom: `0.5px solid ${IOS_SEP}`,
                cursor: "pointer", minHeight: 44, textDecoration: "none",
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
                  <div style={{ fontSize: 13, color: IOS_GRAY, marginTop: 1 }}>
                    {countFor(cat.id)} {countFor(cat.id) === 1 ? "application" : "applications"}
                  </div>
                </div>
                <span style={{ color: "#c7c7cc", fontSize: 20, fontWeight: 300 }}>›</span>
              </Link>
            ))}
      </div>
      <div style={{ height: 24 }} />
    </div>
  );
}
