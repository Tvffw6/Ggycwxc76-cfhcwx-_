import { App } from "@workspace/api-client-react";
import { ExternalLink } from "lucide-react";
import { Button } from "./ui/button";
import { useTrackAppClick } from "@workspace/api-client-react";

interface AppCardProps {
  app: App;
}

export function AppCard({ app }: AppCardProps) {
  const trackClick = useTrackAppClick();

  const handleOpen = () => {
    trackClick.mutate({ id: app.id });
    window.open(app.url, '_blank');
  };

  return (
    <div className="group glass-card rounded-2xl p-4 flex flex-col transition-all duration-300 hover:scale-[1.02] hover:bg-white/[0.08] hover:shadow-[0_8px_32px_-4px_rgba(0,0,0,0.4)] hover:border-white/10">
      <div className="flex gap-4">
        <div className="size-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden shadow-inner shadow-white/5">
          {app.icon ? (
            app.icon.startsWith('http') ? (
              <img src={app.icon} alt={app.title} className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl">{app.icon}</span>
            )
          ) : (
            <span className="text-xl font-bold text-muted-foreground">{app.title.charAt(0)}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold text-base text-white truncate">{app.title}</h3>
            {app.categoryName && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-white/70 border border-white/5 whitespace-nowrap shrink-0">
                {app.categoryName}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {app.description}
          </p>
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
        <div className="text-[10px] text-muted-foreground/50">
          {app.clickCount} launches
        </div>
        <Button 
          size="sm" 
          onClick={handleOpen}
          className="h-8 rounded-full bg-white/10 hover:bg-primary hover:text-primary-foreground text-white border border-white/5 shadow-none transition-colors"
        >
          <span className="mr-1.5 font-semibold">Open</span>
          <ExternalLink className="size-3" />
        </Button>
      </div>
    </div>
  );
}
