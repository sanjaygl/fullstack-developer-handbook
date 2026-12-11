import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';
import { ProfileMenu } from './profile-menu/profile-menu';

// Top bar of the main column: search on the left, profile menu on the right.
// Search is not wired to data yet, so submitting does nothing for now.
// The logout request is passed up to the frame, which owns the session.
@Component({
  selector: 'app-header',
  imports: [ProfileMenu],
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  readonly logout = output<void>();

  protected readonly query = signal('');

  protected onSearchInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
  }
}
