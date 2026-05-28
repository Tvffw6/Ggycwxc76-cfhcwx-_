import { App, useTrackAppClick } from "@workspace/api-client-react";

interface AppCardProps {
  app: App;
  showCategory?: boolean;
}

const IOS_GRAY = "#8e8e93";
const IOS_SEP = "#c6c6c8";

const ICON_COLORS = [
  "#5856d6","#007aff","#34c759","#ff9500",
  "#ff3b30","#bf5af2","#ff2d55","#30b0c7",
];

export function AppCard({ app, showCategory = false }: AppCardProps) {
  const trackClick = useTrackAppClick();

  const handleOpen = () => {
    trackClick.mutate({ id: app.id });
    window.open(app.url, "_blank");
  };

  return (
    <div
      onClick={handleOpen}
      style={{
        background: "#fff",
        display: "flex",
        alignItems: "center",
        padding: "10px 16px",
        borderBottom: `0.5px solid ${IOS_SEP}`,
        cursor: "pointer",
        minHeight: 44,
        WebkitTapHighlightColor: "transparent",
      }}
      onMouseDown={e => (e.currentTarget.style.background = "#d1d1d6")}
      onMouseUp={e => (e.currentTarget.style.background = "#fff")}
      onMouseLeave={e => (e.currentTarget.style.background = "#fff")}
    >
      {/* Icon */}
      <div style={{
        width: 29,
        height: 29,
        marginRight: 14,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 16,
        borderRadius: 6,
        overflow: "hidden",
        background: ICON_COLORS[app.id % ICON_COLORS.length],
      }}>
        {app.icon ? (
          app.icon.startsWith("http") ? (
            <img src={app.icon} alt={app.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span>{app.icon}</span>
          )
        ) : (
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>
            {app.title.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 17, color: "#000", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", letterSpacing: "-0.41px" }}>
          {app.title}
        </div>
        <div style={{ fontSize: 13, color: IOS_GRAY, marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {showCategory && app.categoryName ? `${app.categoryName} — ` : ""}{app.description}
        </div>
      </div>

      {/* Badges & Chevron */}
      {app.featured && (
        <span style={{
          background: "#ff3b30",
          color: "#fff",
          fontSize: 11,
          fontWeight: 700,
          padding: "1px 5px",
          borderRadius: 3,
          marginLeft: 6,
          flexShrink: 0,
        }}>New</span>
      )}
      <span style={{ color: "#c7c7cc", fontSize: 20, marginLeft: 4, flexShrink: 0, fontWeight: 300 }}>›</span>
    </div>
  );
}
