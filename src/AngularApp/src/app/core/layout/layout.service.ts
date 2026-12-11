import { Injectable, signal } from '@angular/core';

// Layout state for the app frame. A signal is enough here; the chart and customer
// features use NgRx so the Redux style can be compared.
@Injectable({ providedIn: 'root' })
export class LayoutService {
  // Starts collapsed to the icon rail, as the React app does.
  readonly isSideNavOpen = signal(false);

  toggleSideNav(): void {
    this.isSideNavOpen.update((open) => !open);
  }
}
