import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';

// Profile button that opens a small menu. It owns only its open/closed state and
// reports the logout click as an output; it does not touch the session itself.
@Component({
  selector: 'app-profile-menu',
  templateUrl: './profile-menu.html',
  styleUrl: './profile-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileMenu {
  readonly logout = output<void>();

  protected readonly isOpen = signal(false);

  protected toggle(): void {
    this.isOpen.update((open) => !open);
  }

  protected close(): void {
    this.isOpen.set(false);
  }

  protected onLogout(): void {
    this.isOpen.set(false);
    this.logout.emit();
  }
}
