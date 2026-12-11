import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideStore } from '@ngrx/store';
import { routes } from './app.routes';
import { AUTH_STORAGE_KEY } from './core/auth/auth-storage';
import { provideChartFeature } from './features/chart/chart.providers';
import { provideCustomerFeature } from './features/customer/customer.providers';

describe('routes', () => {
  const heading = (root: HTMLElement) => root.querySelector('h2')?.textContent?.trim();
  const loginButton = (root: HTMLElement) =>
    root.querySelector<HTMLButtonElement>('button.login-button');

  beforeEach(() => {
    sessionStorage.clear();
    // Most tests start with a saved session, so the frame pages can render.
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ name: 'Demo user' }));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore(),
        provideChartFeature(),
        provideCustomerFeature(),
      ],
    });
  });

  afterEach(() => sessionStorage.clear());

  it('renders the dashboard at the root path', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    expect(heading(harness.routeNativeElement as HTMLElement)).toBe('Dashboard');
  });

  it('renders the chart page at /chart', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/chart');
    expect(heading(harness.routeNativeElement as HTMLElement)).toBe('Chart');
  });

  it('renders the employees and customers pages', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/employees');
    expect(heading(harness.routeNativeElement as HTMLElement)).toBe('Employees');
    await harness.navigateByUrl('/customers');
    expect(heading(harness.routeNativeElement as HTMLElement)).toBe('Customers');
  });

  it('shows the not-found page for an unknown path', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/does-not-exist');
    expect(heading(harness.routeNativeElement as HTMLElement)).toBe('Page not found');
  });

  it('keeps the side navigation on every page', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/chart');
    const nav = (harness.routeNativeElement as HTMLElement).querySelector('nav.frame-sidenav');
    expect(nav).not.toBeNull();
  });

  it('sends a logged-out visitor from a frame page to the login page', async () => {
    sessionStorage.clear();
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/chart');
    expect(loginButton(harness.routeNativeElement as HTMLElement)).not.toBeNull();
    expect(heading(harness.routeNativeElement as HTMLElement)).toBeUndefined();
  });

  it('logs in from the login page and lands on the dashboard', async () => {
    sessionStorage.clear();
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/login');
    loginButton(harness.routeNativeElement as HTMLElement)?.click();
    await harness.fixture.whenStable();
    expect(heading(harness.routeNativeElement as HTMLElement)).toBe('Dashboard');
    expect(sessionStorage.getItem(AUTH_STORAGE_KEY)).not.toBeNull();
  });

  it('sends a logged-in user away from the login page', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/login');
    expect(heading(harness.routeNativeElement as HTMLElement)).toBe('Dashboard');
  });
});
