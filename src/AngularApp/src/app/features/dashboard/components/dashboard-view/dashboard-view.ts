import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { StatusCard } from '../status-card/status-card';

// Page layout only. Data and request state arrive as inputs; refresh is reported as an output.
@Component({
  selector: 'app-dashboard-view',
  imports: [StatusCard],
  templateUrl: './dashboard-view.html',
  styleUrl: './dashboard-view.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardView {
  readonly chartTotal = input.required<number>();
  readonly chartError = input<string | null>(null);
  readonly isRefreshing = input.required<boolean>();

  readonly refresh = output<void>();
}
