import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, fromEvent, merge, startWith, switchMap, timer } from 'rxjs';
import { AuthUser, loadAuth, saveAuth } from './auth-storage';

// Placeholder session for the learning app. It does not authenticate anyone.
// The real cookie login lives in src/app/auth/ and is wired in at the end (optional step).

// The session ends after this long without mouse or keyboard activity.
const SESSION_TIMEOUT_MS = 15 * 60 * 1000;
const ACTIVITY_EVENTS = [
  'mousemove',
  'keydown',
  'pointerdown',
  'touchstart',
  'wheel',
  'scroll',
] as const;
// Capture lets scroll events from nested scrollable areas reach the window; they do not bubble.
const ACTIVITY_OPTIONS: AddEventListenerOptions = { capture: true, passive: true };

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private inactivity: Subscription | null = null;

  // Restored from sessionStorage, so a refresh keeps the user logged in.
  readonly user = signal<AuthUser | null>(loadAuth());
  readonly isAuthenticated = computed(() => this.user() !== null);

  constructor() {
    if (this.user()) {
      this.startInactivityWatch();
    }
    this.destroyRef.onDestroy(() => this.stopInactivityWatch());
  }

  login(): void {
    const demoUser: AuthUser = { name: 'Demo user' };
    saveAuth(demoUser);
    this.user.set(demoUser);
    this.startInactivityWatch();
    void this.router.navigateByUrl('/');
  }

  logout(): void {
    this.stopInactivityWatch();
    saveAuth(null);
    this.user.set(null);
    void this.router.navigateByUrl('/login');
  }

  // Every activity event restarts the countdown (switchMap cancels the previous timer).
  // When the countdown finishes, the session ends.
  private startInactivityWatch(): void {
    this.stopInactivityWatch();
    const activity$ = merge(
      ...ACTIVITY_EVENTS.map((name) => fromEvent<Event>(window, name, ACTIVITY_OPTIONS)),
    );
    this.inactivity = activity$
      .pipe(
        startWith(undefined),
        switchMap(() => timer(SESSION_TIMEOUT_MS)),
      )
      .subscribe(() => this.logout());
  }

  private stopInactivityWatch(): void {
    this.inactivity?.unsubscribe();
    this.inactivity = null;
  }
}
