import { useListApps, getListAppsQueryKey } from "@workspace/api-client-react";
import { AppCard } from "@/components/app-card";
import { Search as SearchIcon } from "lucide-react";
import { useState, useEffect } from "react";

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

export function Search() {
  const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const [query, setQuery] = useState(urlParams.get("q") ?? "");
  const [debounced, setDebounced] = useState(query);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const { data: results, isLoading } = useListApps(
    { search: debounced, limit: 50 },
    { query: { enabled: !!debounced, queryKey: getListAppsQueryKey({ search: debounced, limit: 50 }) } }
  );

  return (
    <div>
      {/* iOS-style search bar */}
      <div style={{ background: IOS_BG, padding: "8px 16px", borderBottom: `0.5px solid ${IOS_SEP}`, position: "sticky", top: 44, zIndex: 100 }}>
        <div style={{ background: "rgba(118,118,128,0.12)", borderRadius: 10, display: "flex", alignItems: "center", padding: "6px 10px", gap: 6 }}>
          <SearchIcon size={15} color={IOS_GRAY} />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search"
            style={{ background: "none", border: "none", outline: "none", fontSize: 15, color: "#000", flex: 1, fontFamily: "inherit", letterSpacing: "-0.24px" }}
          />
          {query && (
            <button onClick={() => setQuery("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: IOS_GRAY, fontSize: 15, lineHeight: 1 }}>✕</button>
          )}
        </div>
      </div>

      {!debounced ? (
        <div style={{ background: "#fff", borderTop: `0.5px solid ${IOS_SEP}`, padding: "60px 16px", textAlign: "center" }}>
          <SearchIcon size={48} color="#d1d1d6" style={{ margin: "0 auto 14px", display: "block" }} />
          <div style={{ fontSize: 17, color: IOS_GRAY }}>Enter a term to search</div>
        </div>
      ) : isLoading ? (
        <div>{[...Array(5)].map((_, i) => <SkeletonRow key={i} />)}</div>
      ) : results && results.length > 0 ? (
        <>
          <div style={{
            background: IOS_BG, padding: "7px 16px 5px", fontSize: 13,
            color: IOS_HDR_TXT, textTransform: "uppercase", letterSpacing: "0.06em",
            borderBottom: `0.5px solid ${IOS_SEP}`, borderTop: `0.5px solid ${IOS_SEP}`,
          }}>
            {results.length} result{results.length !== 1 ? "s" : ""} for "{debounced}"
          </div>
          <div>{results.map(app => <AppCard key={app.id} app={app} showCategory />)}</div>
        </>
      ) : (
        <div style={{ background: "#fff", borderTop: `0.5px solid ${IOS_SEP}`, padding: "60px 16px", textAlign: "center" }}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>🔍</div>
          <div style={{ fontSize: 17, color: "#000", marginBottom: 6 }}>No Results</div>
          <div style={{ fontSize: 13, color: IOS_GRAY }}>No apps found for "{debounced}"</div>
        </div>
      )}
    </div>
  );
}
