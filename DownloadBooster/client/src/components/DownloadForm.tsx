import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download } from "lucide-react";

interface DownloadFormProps {
  onStart: (url: string, parts: number) => void;
  disabled?: boolean;
}

export default function DownloadForm({ onStart, disabled }: DownloadFormProps) {
  const [url, setUrl] = useState("");
  const [parts, setParts] = useState(4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onStart(url.trim(), parts);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="url" className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          File URL
        </Label>
        <Input
          id="url"
          data-testid="input-url"
          type="url"
          placeholder="http://ipv4.download.thinkbroadband.com/5MB.zip"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={disabled}
          className="h-11 font-mono text-sm"
          required
        />
      </div>

      <div className="flex gap-3">
        <div className="flex-1 space-y-2">
          <Label htmlFor="parts" className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Parallel Parts
          </Label>
          <Input
            id="parts"
            data-testid="input-parts"
            type="number"
            min={1}
            max={16}
            value={parts}
            onChange={(e) => setParts(Math.max(1, Math.min(16, parseInt(e.target.value) || 1)))}
            disabled={disabled}
            className="h-11 w-24"
          />
        </div>
        <div className="flex items-end">
          <Button
            type="submit"
            data-testid="button-start-download"
            disabled={disabled || !url.trim()}
            className="h-11 gap-2"
          >
            <Download className="h-4 w-4" />
            Start Download
          </Button>
        </div>
      </div>
    </form>
  );
}
