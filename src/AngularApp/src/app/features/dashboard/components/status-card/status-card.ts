import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Small presentational card. Its content is projected in, and it never reads the store.
@Component({
  selector: 'app-status-card',
  template: `
    <div class="status-card">
      <h3>{{ title() }}</h3>
      <ng-content />
    </div>
  `,
  styleUrl: './status-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusCard {
  readonly title = input.required<string>();
}
