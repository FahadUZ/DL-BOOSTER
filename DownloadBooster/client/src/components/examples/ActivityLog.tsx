import ActivityLog from "../ActivityLog";

export default function ActivityLogExample() {
  const sampleLogs = [
    { timestamp: "12:34:56", message: "WebSocket connection established", type: "success" as const },
    { timestamp: "12:34:57", message: "Downloading https://example.com/file.zip with 4 parts" },
    { timestamp: "12:34:58", message: "Total size: 52.43 MB - parts: 4", type: "info" as const },
    { timestamp: "12:35:02", message: "Received chunk part 0 offset 0 len 65536" },
    { timestamp: "12:35:02", message: "Received chunk part 1 offset 13107200 len 65536" },
    { timestamp: "12:35:03", message: "Part 0 complete", type: "success" as const },
  ];

  return <ActivityLog logs={sampleLogs} connectionStatus="connected" />;
}
