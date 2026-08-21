export function Sparkline({
  values,
  width = 112,
  height = 36,
  tone = "gold",
}: {
  values: number[];
  width?: number;
  height?: number;
  tone?: "gold" | "approve" | "risk";
}) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const padX = 4;
  const padY = 4;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const coords = values.map((value, index) => {
    const x = padX + (index / (values.length - 1)) * innerW;
    const y = padY + (1 - (value - min) / span) * innerH;
    return { x, y };
  });
  const last = coords[coords.length - 1];
  const colors = {
    gold: "#c9b896",
    approve: "#7dcea0",
    risk: "#d98973",
  };
  const lastUp = values[values.length - 1] >= values[0];
  const color = tone === "gold" ? colors.gold : lastUp ? colors.approve : colors.risk;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="block overflow-hidden"
      aria-hidden
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.4"
        points={coords.map(({ x, y }) => `${x},${y}`).join(" ")}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={last.x} cy={last.y} r="2.2" fill={color} />
    </svg>
  );
}

export function ScoreBar({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[11px] text-muted">
        <span>{label}</span>
        <span className="num text-gold-2">{value.toFixed(1)}</span>
      </div>
      <div className="h-[3px] overflow-hidden rounded-full bg-white/6">
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold/50 to-gold-2"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}
