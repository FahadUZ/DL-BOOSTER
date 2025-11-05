import { useState, useEffect, useRef } from "react";
import DownloadForm from "@/components/DownloadForm";
import StatsDisplay from "@/components/StatsDisplay";
import ProgressBar from "@/components/ProgressBar";
import ActivityLog, { type LogEntry } from "@/components/ActivityLog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2 } from "lucide-react";

type ConnectionStatus = "connected" | "connecting" | "disconnected";

interface ChunkMeta {
  partIndex: number;
  offset: number;
  len: number;
}

interface BufferEntry {
  partIndex: number;
  offset: number;
  data: Uint8Array;
}

export default function Home() {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("disconnected");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [totalSize, setTotalSize] = useState(0);
  const [received, setReceived] = useState(0);
  const [parts, setParts] = useState(0);
  const [progress, setProgress] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [notification, setNotification] = useState<{ type: "info" | "error" | "success"; message: string } | null>(null);
  
  const buffersRef = useRef<BufferEntry[]>([]);
  const lastMetaRef = useRef<ChunkMeta | null>(null);
  const currentUrlRef = useRef<string>("");

  const addLog = (message: string, type?: "info" | "error" | "success") => {
    const timestamp = new Date().toLocaleTimeString("en-US", { hour12: false });
    setLogs((prev) => [...prev, { timestamp, message, type }]);
  };

  const connectWebSocket = () => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    setConnectionStatus("connecting");
    addLog("Connecting to WebSocket server...");
    
    const socket = new WebSocket(wsUrl);
    socket.binaryType = "arraybuffer";

    socket.onopen = () => {
      setConnectionStatus("connected");
      addLog("WebSocket connection established", "success");
      setWs(socket);
    };

    socket.onmessage = (ev) => {
      if (typeof ev.data === "string") {
        try {
          const msg = JSON.parse(ev.data);
          
          if (msg.type === "info") {
            if (msg.totalSize) setTotalSize(msg.totalSize);
            if (msg.parts) setParts(msg.parts);
            addLog(`${msg.note || `Total size: ${(msg.totalSize / (1024 * 1024)).toFixed(2)} MB - parts: ${msg.parts}`}`, "info");
            if (msg.note) {
              setNotification({ type: "info", message: msg.note });
            }
          } else if (msg.type === "chunk") {
            lastMetaRef.current = msg;
          } else if (msg.type === "part_complete") {
            addLog(`Part ${msg.partIndex} complete`, "success");
          } else if (msg.type === "download_complete") {
            addLog("Download complete - assembling file...", "success");
            assembleAndSave();
          } else if (msg.type === "error") {
            addLog(`ERROR: ${msg.message}`, "error");
            setNotification({ type: "error", message: msg.message });
            setDownloading(false);
          }
        } catch (e) {
          addLog(`Received: ${ev.data}`);
        }
      } else {
        const meta = lastMetaRef.current;
        if (!meta) return;
        
        const chunk = new Uint8Array(ev.data);
        buffersRef.current.push({ partIndex: meta.partIndex, offset: meta.offset, data: chunk });
        
        const newReceived = received + chunk.length;
        setReceived(newReceived);
        
        if (totalSize > 0) {
          setProgress(Math.min(100, Math.round((newReceived / totalSize) * 100)));
        }
        
        addLog(`Received chunk part ${meta.partIndex} offset ${meta.offset} len ${chunk.length}`);
      }
    };

    socket.onerror = () => {
      addLog("WebSocket error occurred", "error");
      setNotification({ type: "error", message: "WebSocket connection error" });
    };

    socket.onclose = () => {
      setConnectionStatus("disconnected");
      addLog("WebSocket connection closed");
      setWs(null);
      setDownloading(false);
    };
  };

  const assembleAndSave = () => {
    if (buffersRef.current.length === 0) {
      addLog("No data to assemble", "error");
      setDownloading(false);
      return;
    }

    buffersRef.current.sort((a, b) => (a.partIndex - b.partIndex) || (a.offset - b.offset));
    
    const totalLen = buffersRef.current.reduce((s, b) => s + b.data.length, 0);
    const out = new Uint8Array(totalLen);
    let ptr = 0;
    
    buffersRef.current.forEach((b) => {
      out.set(b.data, ptr);
      ptr += b.data.length;
    });

    const blob = new Blob([out]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    
    try {
      const pathname = new URL(currentUrlRef.current).pathname;
      const name = pathname.split("/").pop() || "download.bin";
      a.download = name;
    } catch (e) {
      a.download = "download.bin";
    }
    
    a.click();
    URL.revokeObjectURL(url);
    
    addLog(`File saved successfully. Size: ${(totalLen / (1024 * 1024)).toFixed(2)} MB`, "success");
    setNotification({ type: "success", message: `Download complete! File saved (${(totalLen / (1024 * 1024)).toFixed(2)} MB)` });
    setDownloading(false);
  };

  const handleStartDownload = (url: string, partsCount: number) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setNotification({ type: "error", message: "WebSocket not connected. Please wait..." });
      return;
    }

    buffersRef.current = [];
    setTotalSize(0);
    setReceived(0);
    setParts(0);
    setProgress(0);
    setDownloading(true);
    setNotification(null);
    currentUrlRef.current = url;

    ws.send(JSON.stringify({ type: "download_request", url, parts: partsCount }));
    addLog(`Starting download: ${url} with ${partsCount} parts`);
  };

  useEffect(() => {
    connectWebSocket();
    
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl space-y-8">
        <header className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight">Parallel Download Accelerator</h1>
          <p className="text-[15px] leading-relaxed text-muted-foreground max-w-3xl">
            Speed up downloads by splitting files into concurrent ranged requests. Enter a direct file URL that supports range requests and choose the number of parallel segments to download simultaneously. <strong>Note:</strong> Some HTTPS URLs may fail due to SSL certificate issues - HTTP URLs work reliably.
          </p>
        </header>

        <div className="space-y-8">
          <DownloadForm
            onStart={handleStartDownload}
            disabled={downloading || connectionStatus !== "connected"}
          />

          {notification && (
            <Alert variant={notification.type === "error" ? "destructive" : "default"} data-testid={`alert-${notification.type}`}>
              {notification.type === "error" ? (
                <AlertCircle className="h-4 w-4" />
              ) : notification.type === "success" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : null}
              <AlertDescription>{notification.message}</AlertDescription>
            </Alert>
          )}

          {(totalSize > 0 || received > 0) && (
            <div className="space-y-6">
              <StatsDisplay
                totalSize={totalSize}
                received={received}
                parts={parts}
              />
              <ProgressBar value={progress} />
            </div>
          )}

          <ActivityLog logs={logs} connectionStatus={connectionStatus} />
        </div>

        <footer className="pt-6 text-sm text-muted-foreground border-t">
          <p>
            <strong>Educational prototype.</strong> Only download files you have the right to download. Performance may vary based on network conditions and server support for range requests.
          </p>
        </footer>
      </div>
    </div>
  );
}
