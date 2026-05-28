import { useListRecentApps } from "@workspace/api-client-react";
import { AppCard } from "@/components/app-card";

const IOS_GRAY = "#8e8e93";
const IOS_SEP = "#c6c6c8";
const IOS_BG = "#efeff4";
const IOS_HDR_TXT = "#6d6d72";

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

export function Changes() {
  const { data: apps, isLoading } = useListRecentApps({ limit: 50 });

  return (
    <div>
      <div style={{
        background: IOS_BG, padding: "7px 16px 5px", fontSize: 13,
        color: IOS_HDR_TXT, textTransform: "uppercase", letterSpacing: "0.06em",
        borderBottom: `0.5px solid ${IOS_SEP}`,
      }}>
        Recently Added
      </div>
      <div>
        {isLoading
          ? [...Array(6)].map((_, i) => <SkeletonRow key={i} />)
          : apps?.length === 0
          ? (
            <div style={{ background: "#fff", padding: "60px 16px", textAlign: "center" }}>
              <div style={{ fontSize: 44, marginBottom: 14 }}>📭</div>
              <div style={{ fontSize: 17, color: IOS_GRAY }}>No apps added yet</div>
            </div>
          )
          : apps?.map(app => <AppCard key={app.id} app={app} showCategory />)}
      </div>
      <div style={{ height: 24 }} />
    </div>
  );
}
