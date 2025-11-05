import { Badge } from "@/components/ui/badge";
import { Wifi, WifiOff, Loader2 } from "lucide-react";

type ConnectionStatus = "connected" | "connecting" | "disconnected";

interface ConnectionBadgeProps {
  status: ConnectionStatus;
}

export default function ConnectionBadge({ status }: ConnectionBadgeProps) {
  const config = {
    connected: {
      icon: Wifi,
      label: "Connected",
      variant: "default" as const,
    },
    connecting: {
      icon: Loader2,
      label: "Connecting",
      variant: "secondary" as const,
    },
    disconnected: {
      icon: WifiOff,
      label: "Disconnected",
      variant: "destructive" as const,
    },
  };

  const { icon: Icon, label, variant } = config[status];

  return (
    <Badge variant={variant} data-testid={`badge-connection-${status}`} className="gap-1.5">
      <Icon className={`h-3 w-3 ${status === "connecting" ? "animate-spin" : ""}`} />
      {label}
    </Badge>
  );
}
