import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AppRoutes } from '../../core/routes';

// Presentational sidebar. Expanded it shows the logo, name and toggle; collapsed it shows
// the mark and toggle. It receives the state as an input and reports clicks as outputs.
@Component({
  selector: 'app-side-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './side-nav.html',
  styleUrl: './side-nav.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SideNav {
  readonly isOpen = input.required<boolean>();
  readonly toggleRequested = output<void>();

  protected readonly routes = AppRoutes;
}
