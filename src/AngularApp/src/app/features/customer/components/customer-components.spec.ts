import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRef } from '@angular/core';
import { CustomerList } from './customer-list/customer-list';
import { CustomerForm } from './customer-form/customer-form';
import { CustomerDeleteConfirm } from './customer-delete-confirm/customer-delete-confirm';
import type { Customer, NewCustomer } from '../model/customer.model';

const ASHA: Customer = {
  id: 1,
  name: 'Asha',
  email: 'asha@example.com',
  city: 'Pune',
  segment: 'Gold',
};
const BEN: Customer = {
  id: 2,
  name: 'Ben',
  email: 'ben@example.com',
  city: 'Leeds',
  segment: 'Silver',
};

describe('CustomerList', () => {
  let fixture: ComponentFixture<CustomerList>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CustomerList] }).compileComponents();
    fixture = TestBed.createComponent(CustomerList);
    fixture.componentRef.setInput('customers', [ASHA, BEN]);
    fixture.detectChanges();
  });

  it('renders the five columns and one row per customer', () => {
    const headers = Array.from(el().querySelectorAll('th')).map((th) => th.textContent?.trim());
    expect(headers).toEqual(['Name', 'Email', 'City', 'Segment', 'Actions']);
    expect(el().querySelectorAll('tbody tr').length).toBe(2);
  });

  it('emits the customer whose Edit or Delete button was clicked', () => {
    const edited: Customer[] = [];
    const removed: Customer[] = [];
    fixture.componentInstance.edit.subscribe((c) => edited.push(c));
    fixture.componentInstance.remove.subscribe((c) => removed.push(c));

    (el().querySelector('button[aria-label="Edit Ben"]') as HTMLButtonElement).click();
    (el().querySelector('button[aria-label="Delete Asha"]') as HTMLButtonElement).click();
    expect(edited).toEqual([BEN]);
    expect(removed).toEqual([ASHA]);
  });

  it('shows the empty message when there are no customers', () => {
    fixture.componentRef.setInput('customers', []);
    fixture.detectChanges();
    expect(el().querySelector('p.data-table-empty')?.textContent?.trim()).toBe('No customers yet.');
  });
});

describe('CustomerForm', () => {
  let fixture: ComponentFixture<CustomerForm>;
  let ref: ComponentRef<CustomerForm>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const input = (name: string) =>
    el().querySelector<HTMLInputElement>(`input[formcontrolname="${name}"]`)!;
  const type = (name: string, value: string) => {
    input(name).value = value;
    input(name).dispatchEvent(new Event('input'));
  };
  const submit = () => {
    el().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  const create = (customer: Customer | null = null, error: string | null = null) => {
    fixture = TestBed.createComponent(CustomerForm);
    ref = fixture.componentRef;
    ref.setInput('customer', customer);
    ref.setInput('error', error);
    ref.setInput('isSaving', false);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CustomerForm] }).compileComponents();
  });

  it('starts empty for a new customer and prefilled for an edit', () => {
    create();
    expect(input('name').value).toBe('');
    expect(el().querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Add customer');

    fixture.destroy();
    create(ASHA);
    expect(input('city').value).toBe('Pune');
    expect(el().querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Save changes');
  });

  it('shows the validation message and does not emit for an invalid email', () => {
    create();
    type('name', 'Chen');
    type('email', 'not-an-email');
    const emitted: NewCustomer[] = [];
    fixture.componentInstance.submitValues.subscribe((v) => emitted.push(v));
    submit();

    expect(emitted).toEqual([]);
    expect(el().querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Enter a name and a valid email address.',
    );
  });

  it('emits trimmed values on a valid submit', () => {
    create();
    type('name', '  Chen  ');
    type('email', ' chen@example.com ');
    type('city', ' Oslo ');
    type('segment', ' New ');

    const emitted: NewCustomer[] = [];
    fixture.componentInstance.submitValues.subscribe((v) => emitted.push(v));
    submit();

    expect(emitted).toEqual([
      { name: 'Chen', email: 'chen@example.com', city: 'Oslo', segment: 'New' },
    ]);
  });

  it('disables the fields and buttons while saving', () => {
    create();
    ref.setInput('isSaving', true);
    fixture.detectChanges();
    expect(input('name').disabled).toBe(true);
    expect(el().querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Saving...');
  });

  it('shows a server error and emits cancel', () => {
    create(null, 'Could not save the customer.');
    expect(el().querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Could not save the customer.',
    );

    let cancelled = 0;
    fixture.componentInstance.cancelled.subscribe(() => cancelled++);
    (el().querySelector('button[type="button"]') as HTMLButtonElement).click();
    expect(cancelled).toBe(1);
  });
});

describe('CustomerDeleteConfirm', () => {
  let fixture: ComponentFixture<CustomerDeleteConfirm>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const buttons = () => Array.from(el().querySelectorAll<HTMLButtonElement>('button'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CustomerDeleteConfirm] }).compileComponents();
    fixture = TestBed.createComponent(CustomerDeleteConfirm);
    fixture.componentRef.setInput('customer', ASHA);
    fixture.componentRef.setInput('isDeleting', false);
    fixture.detectChanges();
  });

  it('names the customer being deleted', () => {
    expect(el().querySelector('strong')?.textContent).toBe('Asha');
  });

  it('emits confirm and cancel, and disables both while deleting', () => {
    let confirmed = 0;
    let cancelled = 0;
    fixture.componentInstance.confirm.subscribe(() => confirmed++);
    fixture.componentInstance.cancelled.subscribe(() => cancelled++);
    buttons()[0].click();
    buttons()[1].click();
    expect(confirmed).toBe(1);
    expect(cancelled).toBe(1);

    fixture.componentRef.setInput('isDeleting', true);
    fixture.detectChanges();
    expect(buttons().every((b) => b.disabled)).toBe(true);
    expect(buttons()[0].textContent?.trim()).toBe('Deleting...');
  });
});
