import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BarChart, type BarChartItem } from '../../../../shared/platform-ui';

// Chart display and load buttons. Inputs and outputs only; it never reads the store.
@Component({
  selector: 'app-chart-card',
  imports: [BarChart],
  templateUrl: './chart-card.html',
  styleUrl: './chart-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartCard {
  readonly title = input.required<string>();
  readonly isLoading = input.required<boolean>();
  readonly total = input.required<number>();
  readonly bars = input.required<readonly BarChartItem[]>();
  readonly error = input<string | null>(null);

  // true = "Load with error" button, false = "Load data" button.
  readonly loadRequested = output<boolean>();
}
