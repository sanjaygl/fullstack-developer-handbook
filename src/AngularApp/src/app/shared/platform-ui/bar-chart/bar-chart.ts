import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface BarChartItem {
  label: string;
  value: number;
}

const WIDTH = 600;
const HEIGHT = 240;
const PAD = { top: 16, right: 16, bottom: 32, left: 40 };
const TICK_FRACTIONS = [0, 0.25, 0.5, 0.75, 1];
const MAX_VISIBLE_LABELS = 8;

export interface BarChartTick {
  y: number;
  text: string;
}

export interface BarChartBar {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  value: number;
  labelX: number;
  showLabel: boolean;
}

export interface BarChartModel {
  status: 'empty' | 'invalid' | 'chart';
  ticks: BarChartTick[];
  bars: BarChartBar[];
}

let nextId = 0;

// Responsive SVG chart with support for values on either side of zero.
// A visually hidden data list gives screen-reader users the exact values.
// The layout maths is computed once per input change, not in the template.
@Component({
  selector: 'app-bar-chart',
  templateUrl: './bar-chart.html',
  styleUrl: './bar-chart.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarChart {
  readonly data = input.required<readonly BarChartItem[]>();
  readonly title = input<string>();

  protected readonly dataId = `bar-chart-data-${nextId++}`;
  protected readonly viewBox = `0 0 ${WIDTH} ${HEIGHT}`;
  // Fixed positions for the grid lines, tick labels and category labels.
  protected readonly plot = {
    gridStart: PAD.left,
    gridEnd: WIDTH - PAD.right,
    tickX: PAD.left - 8,
    labelY: HEIGHT - 10,
  };
  protected readonly model = computed(() => buildModel(this.data()));
}

const buildModel = (data: readonly BarChartItem[]): BarChartModel => {
  if (data.length === 0) {
    return { status: 'empty', ticks: [], bars: [] };
  }
  if (data.some((item) => !Number.isFinite(item.value))) {
    return { status: 'invalid', ticks: [], bars: [] };
  }

  const min = Math.min(0, ...data.map((item) => item.value));
  const max = Math.max(1, 0, ...data.map((item) => item.value));
  const range = max - min;
  const innerWidth = WIDTH - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const slot = innerWidth / data.length;
  const barWidth = slot * 0.6;
  const yForValue = (value: number) => PAD.top + ((max - value) / range) * innerHeight;
  const zeroY = yForValue(0);
  const labelInterval = Math.max(1, Math.ceil(data.length / MAX_VISIBLE_LABELS));

  const ticks = TICK_FRACTIONS.map((fraction) => {
    const value = min + range * fraction;
    return { y: yForValue(value), text: String(Math.round(value)) };
  });

  const bars = data.map((item, index) => {
    const valueY = yForValue(item.value);
    const x = PAD.left + index * slot + (slot - barWidth) / 2;
    return {
      key: `${item.label}-${index}`,
      x,
      y: Math.min(valueY, zeroY),
      width: barWidth,
      height: Math.abs(valueY - zeroY),
      label: item.label,
      value: item.value,
      labelX: x + barWidth / 2,
      showLabel: index % labelInterval === 0 || index === data.length - 1,
    };
  });

  return { status: 'chart', ticks, bars };
};
