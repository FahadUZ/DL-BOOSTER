import ConnectionBadge from "../ConnectionBadge";

export default function ConnectionBadgeExample() {
  return (
    <div className="flex gap-3">
      <ConnectionBadge status="connected" />
      <ConnectionBadge status="connecting" />
      <ConnectionBadge status="disconnected" />
    </div>
  );
}
