import { useId } from 'react';
import './BarChart.css';

export interface BarChartItem {
  label: string;
  value: number;
}

interface BarChartProps {
  data: BarChartItem[];
  title?: string;
}

const WIDTH = 600;
const HEIGHT = 240;
const PAD = { top: 16, right: 16, bottom: 32, left: 40 };
const TICK_FRACTIONS = [0, 0.25, 0.5, 0.75, 1];
const MAX_VISIBLE_LABELS = 8;

// Responsive SVG chart with support for values on either side of zero.
// A visually hidden data list gives screen-reader users the exact values.
export default function BarChart({ data, title }: BarChartProps) {
  const dataId = useId();

  if (data.length === 0) {
    return <p className="bar-chart-empty">No data to chart.</p>;
  }

  if (data.some((item) => !Number.isFinite(item.value))) {
    return (
      <p className="bar-chart-empty" role="alert">
        Chart values must be finite numbers.
      </p>
    );
  }

  const min = Math.min(0, ...data.map((item) => item.value));
  const max = Math.max(1, 0, ...data.map((item) => item.value));
  const range = max - min;
  const innerWidth = WIDTH - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const slot = innerWidth / data.length;
  const barWidth = slot * 0.6;
  const yForValue = (value: number) =>
    PAD.top + ((max - value) / range) * innerHeight;
  const zeroY = yForValue(0);
  const labelInterval = Math.max(
    1,
    Math.ceil(data.length / MAX_VISIBLE_LABELS),
  );

  return (
    <figure className="bar-chart">
      {title && <figcaption>{title}</figcaption>}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={title ?? 'Bar chart'}
        aria-describedby={dataId}
      >
        {TICK_FRACTIONS.map((fraction) => {
          const value = min + range * fraction;
          const y = yForValue(value);
          return (
            <g key={fraction}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={y}
                y2={y}
                className="bar-chart-grid"
              />
              <text
                x={PAD.left - 8}
                y={y + 4}
                textAnchor="end"
                className="bar-chart-tick"
              >
                {Math.round(value)}
              </text>
            </g>
          );
        })}

        {data.map((item, index) => {
          const valueY = yForValue(item.value);
          const y = Math.min(valueY, zeroY);
          const height = Math.abs(valueY - zeroY);
          const x = PAD.left + index * slot + (slot - barWidth) / 2;
          const showLabel =
            index % labelInterval === 0 || index === data.length - 1;

          return (
            <g key={`${item.label}-${index}`}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={height}
                rx={4}
                className="bar-chart-bar"
              >
                <title>{`${item.label}: ${item.value}`}</title>
              </rect>
              {showLabel && (
                <text
                  x={x + barWidth / 2}
                  y={HEIGHT - 10}
                  textAnchor="middle"
                  className="bar-chart-label"
                >
                  {item.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <ul id={dataId} className="bar-chart-sr-only">
        {data.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            {item.label}: {item.value}
          </li>
        ))}
      </ul>
    </figure>
  );
}
