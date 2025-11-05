import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";

async function probe(targetUrl: string) {
  const resp = await fetch(targetUrl, { method: "HEAD" });
  if (!resp.ok && resp.status !== 200) throw new Error(`HEAD failed: ${resp.status}`);
  const length = resp.headers.get("content-length");
  const acceptRanges = resp.headers.get("accept-ranges") || "";
  return { length: length ? parseInt(length, 10) : null, acceptRanges };
}

async function rangedFetchToWS(
  targetUrl: string,
  rangeStart: number | null,
  rangeEnd: number | null,
  ws: WebSocket,
  partIndex: number
) {
  const headers: Record<string, string> = {};
  if (rangeStart !== null) {
    headers.Range = `bytes=${rangeStart}-${rangeEnd === null ? "" : rangeEnd}`;
  }
  
  const res = await fetch(targetUrl, { headers });
  if (!res.ok && res.status !== 206 && res.status !== 200) {
    ws.send(JSON.stringify({ type: "error", message: `Range fetch failed: ${res.status}`, partIndex }));
    return;
  }
  
  if (!res.body) {
    ws.send(JSON.stringify({ type: "error", message: "No response body", partIndex }));
    return;
  }
  
  const reader = res.body.getReader();
  let offset = rangeStart || 0;
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const meta = JSON.stringify({ type: "chunk", partIndex, offset, len: value.length });
    ws.send(meta);
    ws.send(value);
    offset += value.length;
  }
  
  ws.send(JSON.stringify({ type: "part_complete", partIndex }));
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  
  console.log("[WebSocket] Server created on path /ws");

  wss.on("connection", (ws) => {
    console.log("[WebSocket] Client connected");
    let isAlive = true;
    
    ws.on("pong", () => {
      isAlive = true;
    });

    ws.on("message", async (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch (e) {
        return;
      }
      
      if (msg.type === "download_request") {
        const targetUrl = msg.url;
        const parts = Math.max(1, Math.min(16, parseInt(msg.parts || 4, 10)));
        
        console.log(`[WebSocket] Download request for: ${targetUrl} with ${parts} parts`);
        
        try {
          new URL(targetUrl);
        } catch (e) {
          console.error("[WebSocket] Invalid URL:", e);
          ws.send(JSON.stringify({ type: "error", message: "Invalid URL" }));
          return;
        }

        try {
          console.log(`[WebSocket] Probing ${targetUrl}...`);
          const info = await probe(targetUrl);
          console.log(`[WebSocket] Probe result: length=${info.length}, acceptRanges=${info.acceptRanges}`);
          
          if (!info.length) {
            ws.send(JSON.stringify({ type: "info", note: "No content-length; falling back to single stream" }));
            await rangedFetchToWS(targetUrl, null, null, ws, 0);
            ws.send(JSON.stringify({ type: "download_complete" }));
            return;
          }
          
          if (!/bytes/i.test(info.acceptRanges) || parts === 1) {
            ws.send(JSON.stringify({ 
              type: "info", 
              note: `Range not supported or single part. Fetching single stream (${(info.length / (1024 * 1024)).toFixed(2)} MB).` 
            }));
            await rangedFetchToWS(targetUrl, 0, info.length - 1, ws, 0);
            ws.send(JSON.stringify({ type: "download_complete", totalSize: info.length }));
            return;
          }

          const chunkSize = Math.floor(info.length / parts);
          const ranges: Array<{ start: number; end: number }> = [];
          
          for (let i = 0; i < parts; i++) {
            const start = i * chunkSize;
            const end = i === parts - 1 ? info.length - 1 : (i + 1) * chunkSize - 1;
            ranges.push({ start, end });
          }

          ws.send(JSON.stringify({ type: "info", totalSize: info.length, parts }));

          const promises = ranges.map((r, i) => rangedFetchToWS(targetUrl, r.start, r.end, ws, i));
          await Promise.all(promises);
          ws.send(JSON.stringify({ type: "download_complete", totalSize: info.length }));
        } catch (err) {
          console.error("[WebSocket] Download error:", err);
          ws.send(JSON.stringify({ type: "error", message: (err as Error).message }));
        }
      }
    });

    ws.on("close", () => {
      console.log("[WebSocket] Client disconnected");
    });
    
    ws.on("error", (error) => {
      console.error("[WebSocket] Error:", error);
    });
  });

  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      const extWs = ws as WebSocket & { isAlive?: boolean };
      if (extWs.isAlive === false) return ws.terminate();
      extWs.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(interval);
  });

  return httpServer;
}
