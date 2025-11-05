import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import ConnectionBadge from "./ConnectionBadge";

type ConnectionStatus = "connected" | "connecting" | "disconnected";

export interface LogEntry {
  timestamp: string;
  message: string;
  type?: "info" | "error" | "success";
}

interface ActivityLogProps {
  logs: LogEntry[];
  connectionStatus: ConnectionStatus;
}

export default function ActivityLog({ logs, connectionStatus }: ActivityLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogColor = (type?: string) => {
    switch (type) {
      case "error":
        return "text-destructive";
      case "success":
        return "text-primary";
      default:
        return "text-foreground";
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Activity Log</div>
        <ConnectionBadge status={connectionStatus} />
      </div>
      <div className="rounded-lg border border-border bg-card" data-testid="activity-log">
        <ScrollArea className="h-80">
          <div ref={scrollRef} className="p-4 space-y-1 font-mono text-sm">
            {logs.length === 0 ? (
              <div className="text-muted-foreground italic">No activity yet. Start a download to see logs.</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="flex gap-3" data-testid={`log-entry-${i}`}>
                  <span className="text-muted-foreground shrink-0">[{log.timestamp}]</span>
                  <span className={getLogColor(log.type)}>{log.message}</span>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
