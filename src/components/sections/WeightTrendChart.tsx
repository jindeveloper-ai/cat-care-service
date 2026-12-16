import type { WeightPoint } from "../../lib/report";

interface WeightTrendChartProps {
  points: WeightPoint[];
  targetWeightKg: number | null;
  unitLabel: "일평균" | "월평균" | "체중 기록";
}

export function WeightTrendChart({
  points,
  targetWeightKg,
  unitLabel,
}: WeightTrendChartProps) {
  const width = 320;
  const height = 132;
  const padX = 24;
  const padY = 18;
  const weights = points.map((point) => point.weightKg);
  const values = targetWeightKg == null ? weights : [...weights, targetWeightKg];
  const minVal = Math.min(...values) - 0.15;
  const maxVal = Math.max(...values) + 0.15;
  const span = Math.max(0.2, maxVal - minVal);
  const toX = (index: number) =>
    points.length === 1
      ? width / 2
      : padX + (index / (points.length - 1)) * (width - padX * 2);
  const toY = (value: number) => padY + ((maxVal - value) / span) * (height - padY * 2 - 14);
  const targetY = targetWeightKg == null ? null : toY(targetWeightKg);
  const polyline = points
    .map((point, index) => `${toX(index).toFixed(1)},${toY(point.weightKg).toFixed(1)}`)
    .join(" ");
  const lastWeight = points[points.length - 1]?.weightKg;
  const ariaLabel = [
    `체중 추이 그래프, 최근 ${lastWeight?.toFixed(2)}kg`,
    targetWeightKg == null ? null : `목표 ${targetWeightKg.toFixed(2)}kg`,
  ]
    .filter(Boolean)
    .join(", ");
  const labelInterval = Math.ceil(points.length / 6);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="report-chart"
      role="img"
      aria-label={ariaLabel}
    >
      {targetWeightKg != null && targetY != null && (
        <>
          <line
            x1={padX}
            y1={targetY}
            x2={width - padX}
            y2={targetY}
            stroke="#12B886"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text
            x={width - padX}
            y={Math.max(12, targetY - 5)}
            textAnchor="end"
            className="report-chart__target"
          >
            목표 {targetWeightKg.toFixed(2)}kg
          </text>
        </>
      )}

      {points.length >= 2 && (
        <polyline
          fill="none"
          stroke="#E86A17"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
      )}

      {points.map((point, index) => {
        const cx = toX(index);
        const cy = toY(point.weightKg);
        const firstOfDate = index === 0 || point.label !== points[index - 1]?.label;
        const showDateLabel =
          firstOfDate &&
          (points.length <= 8 || index === points.length - 1 || index % labelInterval === 0);
        const showWeightLabel = points.length <= 8 || index === 0 || index === points.length - 1;

        return (
          <g key={point.key}>
            <circle cx={cx} cy={cy} r="4" fill="#FFFFFF" stroke="#E86A17" strokeWidth="2.5">
              <title>{`${point.tooltipLabel ?? point.label}: ${unitLabel} ${point.weightKg.toFixed(2)}kg (${point.sampleCount}회)`}</title>
            </circle>
            {showWeightLabel && (
              <text
                x={cx}
                y={Math.max(12, cy - 8)}
                textAnchor="middle"
                className="report-chart__axis"
              >
                {point.weightKg.toFixed(2)}kg
              </text>
            )}
            {showDateLabel && (
              <text
                x={cx}
                y={height - 4}
                textAnchor="middle"
                className="report-chart__axis"
              >
                {point.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
