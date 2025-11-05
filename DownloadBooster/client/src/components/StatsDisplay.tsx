interface StatsDisplayProps {
  totalSize: number;
  received: number;
  parts: number;
  speed?: number;
}

export default function StatsDisplay({ totalSize, received, parts, speed }: StatsDisplayProps) {
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };

  const formatSpeed = (bytesPerSecond: number): string => {
    if (bytesPerSecond === 0) return "0 B/s";
    const k = 1024;
    const sizes = ["B/s", "KB/s", "MB/s", "GB/s"];
    const i = Math.floor(Math.log(bytesPerSecond) / Math.log(k));
    return `${(bytesPerSecond / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };

  return (
    <div className="flex flex-wrap gap-6" data-testid="stats-display">
      <div className="space-y-1">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Total Size</div>
        <div className="font-mono text-sm font-medium tabular-nums" data-testid="text-total-size">
          {totalSize > 0 ? formatBytes(totalSize) : "Unknown"}
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Downloaded</div>
        <div className="font-mono text-sm font-medium tabular-nums" data-testid="text-downloaded">
          {formatBytes(received)}
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Parts</div>
        <div className="font-mono text-sm font-medium tabular-nums" data-testid="text-parts">
          {parts}
        </div>
      </div>

      {speed !== undefined && speed > 0 && (
        <div className="space-y-1">
          <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Speed</div>
          <div className="font-mono text-sm font-medium tabular-nums" data-testid="text-speed">
            {formatSpeed(speed)}
          </div>
        </div>
      )}
    </div>
  );
}
