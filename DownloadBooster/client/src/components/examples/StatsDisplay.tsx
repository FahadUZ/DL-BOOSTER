import StatsDisplay from "../StatsDisplay";

export default function StatsDisplayExample() {
  return (
    <StatsDisplay
      totalSize={52428800}
      received={26214400}
      parts={4}
      speed={2097152}
    />
  );
}
