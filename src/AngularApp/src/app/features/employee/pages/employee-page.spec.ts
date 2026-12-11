import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { installDialogPolyfill } from '../../../shared/testing/dialog-polyfill';
import { EmployeePage } from './employee-page';

// Each test gets its own copy, as a real HTTP response would. The service edits its list in place.
const seed = () => [
  { id: 1, name: 'Asha', email: 'asha@example.com', department: 'Engineering', role: 'Lead' },
  { id: 2, name: 'Ben', email: 'ben@example.com', department: 'Sales', role: 'Rep' },
];

// The page uses the real resource, EmployeeData and EmployeeService. Only HTTP is mocked.
describe('EmployeePage', () => {
  let fixture: ComponentFixture<EmployeePage>;
  let http: HttpTestingController;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const rowNames = () =>
    Array.from(el().querySelectorAll('tbody tr td:first-child')).map((td) =>
      td.textContent?.trim(),
    );
  const button = (selector: string) => el().querySelector<HTMLButtonElement>(selector)!;

  // Let the mock delay (300 ms) and any pending promises finish, then render.
  const settle = async () => {
    await vi.advanceTimersByTimeAsync(1000);
    fixture.detectChanges();
  };

  beforeAll(() => installDialogPolyfill());

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [EmployeePage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(EmployeePage);
    fixture.detectChanges();
    http.expectOne('data/employees.json').flush(seed());
    await settle();
  });

  afterEach(() => {
    http.verify();
    fixture.destroy();
    vi.useRealTimers();
  });

  it('loads and lists the employees', () => {
    expect(rowNames()).toEqual(['Asha', 'Ben']);
  });

  it('adds an employee from the side panel and refreshes the list', async () => {
    button('button.employee-add').click();
    fixture.detectChanges();
    expect(el().querySelector('dialog.side-panel[open]')).not.toBeNull();

    const setValue = (name: string, value: string) => {
      const input = el().querySelector<HTMLInputElement>(`input[formcontrolname="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    setValue('name', 'Chen');
    setValue('email', 'chen@example.com');
    el().querySelector('form')!.dispatchEvent(new Event('submit'));

    await settle();
    expect(el().querySelector('dialog.side-panel')).toBeNull();
    expect(rowNames()).toEqual(['Asha', 'Ben', 'Chen']);
  });

  it('shows a validation error and keeps the panel open for an invalid form', async () => {
    button('button.employee-add').click();
    fixture.detectChanges();
    el().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(el().querySelector('dialog.side-panel')).not.toBeNull();
    expect(el().querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Enter a name and a valid email address.',
    );
    expect(rowNames()).toEqual(['Asha', 'Ben']);
  });

  it('edits an employee in the side panel', async () => {
    button('button[aria-label="Edit Ben"]').click();
    fixture.detectChanges();

    const role = el().querySelector<HTMLInputElement>('input[formcontrolname="role"]')!;
    expect(el().querySelector('h3')?.textContent?.trim()).toBe('Edit employee');
    role.value = 'Manager';
    role.dispatchEvent(new Event('input'));
    el().querySelector('form')!.dispatchEvent(new Event('submit'));

    await settle();
    expect(el().querySelector('dialog.side-panel')).toBeNull();
    const roles = Array.from(el().querySelectorAll('tbody tr')).map((tr) =>
      tr.querySelectorAll('td')[3].textContent?.trim(),
    );
    expect(roles).toEqual(['Lead', 'Manager']);
  });

  it('deletes an employee after confirmation', async () => {
    button('button[aria-label="Delete Asha"]').click();
    fixture.detectChanges();
    expect(el().querySelector('h3')?.textContent?.trim()).toBe('Delete employee');

    button('button.employee-delete-confirm').click();
    await settle();

    expect(el().querySelector('dialog.side-panel')).toBeNull();
    expect(rowNames()).toEqual(['Ben']);
  });

  it('keeps the employee when the delete is cancelled', async () => {
    button('button[aria-label="Delete Asha"]').click();
    fixture.detectChanges();

    const cancel = Array.from(
      el().querySelectorAll<HTMLButtonElement>('.employee-delete button'),
    ).find((b) => b.textContent?.trim() === 'Cancel')!;
    cancel.click();
    await settle();

    expect(el().querySelector('dialog.side-panel')).toBeNull();
    expect(rowNames()).toEqual(['Asha', 'Ben']);
  });
});
