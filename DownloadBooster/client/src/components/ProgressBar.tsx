import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  value: number;
  max?: number;
}

export default function ProgressBar({ value, max = 100 }: ProgressBarProps) {
  const percentage = Math.min(100, Math.round((value / max) * 100));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Progress</div>
        <div className="font-mono text-sm font-medium tabular-nums" data-testid="text-progress-percentage">
          {percentage}%
        </div>
      </div>
      <Progress value={percentage} data-testid="progress-bar" className="h-3" />
    </div>
  );
}
