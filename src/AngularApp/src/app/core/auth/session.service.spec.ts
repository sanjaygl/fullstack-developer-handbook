import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AUTH_STORAGE_KEY } from './auth-storage';
import { SessionService } from './session.service';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

describe('SessionService', () => {
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => {
    vi.useRealTimers();
    sessionStorage.clear();
  });

  it('starts logged out when nothing is saved', () => {
    const session = TestBed.inject(SessionService);
    expect(session.isAuthenticated()).toBe(false);
  });

  it('restores a saved session on startup', () => {
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ name: 'Demo user' }));
    const session = TestBed.inject(SessionService);
    expect(session.isAuthenticated()).toBe(true);
    expect(session.user()?.name).toBe('Demo user');
  });

  it('login saves the user, signs in and opens the dashboard', () => {
    const session = TestBed.inject(SessionService);
    session.login();
    expect(session.isAuthenticated()).toBe(true);
    expect(sessionStorage.getItem(AUTH_STORAGE_KEY)).not.toBeNull();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('logout clears the saved user and sends the visitor to login', () => {
    const session = TestBed.inject(SessionService);
    session.login();
    session.logout();
    expect(session.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(router.navigateByUrl).toHaveBeenLastCalledWith('/login');
  });

  it('logs out after 15 minutes without activity', () => {
    const session = TestBed.inject(SessionService);
    session.login();

    vi.advanceTimersByTime(FIFTEEN_MINUTES - 1);
    expect(session.isAuthenticated()).toBe(true);

    vi.advanceTimersByTime(1);
    expect(session.isAuthenticated()).toBe(false);
  });

  it('restarts the countdown on user activity', () => {
    const session = TestBed.inject(SessionService);
    session.login();

    vi.advanceTimersByTime(FIFTEEN_MINUTES - 60_000);
    window.dispatchEvent(new Event('mousemove'));

    vi.advanceTimersByTime(FIFTEEN_MINUTES - 1);
    expect(session.isAuthenticated()).toBe(true);

    vi.advanceTimersByTime(1);
    expect(session.isAuthenticated()).toBe(false);
  });

  it('does not run the inactivity timer while logged out', () => {
    const session = TestBed.inject(SessionService);
    session.login();
    session.logout();
    session.login();
    session.logout();

    // A stale timer from an earlier session must not end a later one.
    expect(session.isAuthenticated()).toBe(false);
    vi.advanceTimersByTime(FIFTEEN_MINUTES * 2);
    expect(router.navigateByUrl).toHaveBeenCalled();
    expect(session.isAuthenticated()).toBe(false);
  });
});
