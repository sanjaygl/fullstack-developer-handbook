import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideStore } from '@ngrx/store';
import { installDialogPolyfill } from '../../../shared/testing/dialog-polyfill';
import { provideCustomerFeature } from '../customer.providers';
import { CustomerPage } from './customer-page';

// Each test gets its own copy of the seed data, as a real HTTP response would.
const seed = () => [
  { id: 1, name: 'Asha', email: 'asha@example.com', city: 'Pune', segment: 'Gold' },
  { id: 2, name: 'Ben', email: 'ben@example.com', city: 'Leeds', segment: 'Silver' },
];

// The page uses the real store, effects and service. Only HTTP is mocked.
describe('CustomerPage', () => {
  let fixture: ComponentFixture<CustomerPage>;
  let http: HttpTestingController;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const rowNames = () =>
    Array.from(el().querySelectorAll('tbody tr td:first-child')).map((td) =>
      td.textContent?.trim(),
    );
  const button = (selector: string) => el().querySelector<HTMLButtonElement>(selector)!;
  const dialogOpen = () => el().querySelector('dialog.side-panel[open]') !== null;

  // Let the mock delay (300 ms) finish, then render.
  const settle = () => {
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
  };

  beforeAll(() => installDialogPolyfill());

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [CustomerPage],
      providers: [
        provideStore(),
        provideCustomerFeature(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CustomerPage);
    // ngOnInit dispatches the load, so the first detectChanges sends the request.
    fixture.detectChanges();
    http.expectOne('data/customers.json').flush(seed());
    settle();
  });

  afterEach(() => {
    http.verify();
    fixture.destroy();
    vi.useRealTimers();
  });

  it('loads and lists the customers when it appears', () => {
    expect(rowNames()).toEqual(['Asha', 'Ben']);
  });

  it('adds a customer from the side panel', () => {
    button('button.customer-add').click();
    fixture.detectChanges();
    expect(dialogOpen()).toBe(true);

    const type = (name: string, value: string) => {
      const input = el().querySelector<HTMLInputElement>(`input[formcontrolname="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    type('name', 'Chen');
    type('email', 'chen@example.com');
    el().querySelector('form')!.dispatchEvent(new Event('submit'));
    settle();

    expect(dialogOpen()).toBe(false);
    expect(rowNames()).toEqual(['Asha', 'Ben', 'Chen']);
  });

  it('edits a customer from the side panel', () => {
    button('button[aria-label="Edit Ben"]').click();
    fixture.detectChanges();
    expect(el().querySelector('h3')?.textContent?.trim()).toBe('Edit customer');

    const city = el().querySelector<HTMLInputElement>('input[formcontrolname="city"]')!;
    city.value = 'Bristol';
    city.dispatchEvent(new Event('input'));
    el().querySelector('form')!.dispatchEvent(new Event('submit'));
    settle();

    expect(dialogOpen()).toBe(false);
    const cities = Array.from(el().querySelectorAll('tbody tr')).map((tr) =>
      tr.querySelectorAll('td')[2].textContent?.trim(),
    );
    expect(cities).toEqual(['Pune', 'Bristol']);
  });

  it('deletes a customer after confirmation', () => {
    button('button[aria-label="Delete Asha"]').click();
    fixture.detectChanges();
    expect(el().querySelector('h3')?.textContent?.trim()).toBe('Delete customer');

    button('button.customer-delete-confirm').click();
    settle();

    expect(dialogOpen()).toBe(false);
    expect(rowNames()).toEqual(['Ben']);
  });

  it('keeps the customer when the delete is cancelled', () => {
    button('button[aria-label="Delete Asha"]').click();
    fixture.detectChanges();
    const cancel = Array.from(
      el().querySelectorAll<HTMLButtonElement>('.customer-delete button'),
    ).find((b) => b.textContent?.trim() === 'Cancel')!;
    cancel.click();
    settle();

    expect(dialogOpen()).toBe(false);
    expect(rowNames()).toEqual(['Asha', 'Ben']);
  });

  it('shows a validation error and keeps the panel open for an invalid form', () => {
    button('button.customer-add').click();
    fixture.detectChanges();
    el().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(dialogOpen()).toBe(true);
    expect(el().querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Enter a name and a valid email address.',
    );
  });
});
