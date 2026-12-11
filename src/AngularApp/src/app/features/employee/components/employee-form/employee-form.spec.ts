import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRef } from '@angular/core';
import { EmployeeForm } from './employee-form';
import type { Employee, NewEmployee } from '../../model/employee.model';

const ASHA: Employee = {
  id: 1,
  name: 'Asha',
  email: 'asha@example.com',
  department: 'Engineering',
  role: 'Lead',
};

describe('EmployeeForm', () => {
  let fixture: ComponentFixture<EmployeeForm>;
  let ref: ComponentRef<EmployeeForm>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const input = (name: string) =>
    el().querySelector<HTMLInputElement>(`input[formcontrolname="${name}"]`)!;
  const submit = () => {
    el().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  const create = (employee: Employee | null = null, error: string | null = null) => {
    fixture = TestBed.createComponent(EmployeeForm);
    ref = fixture.componentRef;
    ref.setInput('employee', employee);
    ref.setInput('error', error);
    ref.setInput('isSaving', false);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [EmployeeForm] }).compileComponents();
  });

  it('starts empty for a new employee and prefilled for an edit', () => {
    create();
    expect(input('name').value).toBe('');
    expect(el().querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Add employee');

    fixture.destroy();
    create(ASHA);
    expect(input('name').value).toBe('Asha');
    expect(input('department').value).toBe('Engineering');
    expect(el().querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Save changes');
  });

  it('shows the validation message and does not emit for an invalid email', () => {
    create();
    input('name').value = 'Chen';
    input('name').dispatchEvent(new Event('input'));
    input('email').value = 'not-an-email';
    input('email').dispatchEvent(new Event('input'));

    const emitted: NewEmployee[] = [];
    fixture.componentInstance.submitValues.subscribe((v) => emitted.push(v));
    submit();

    expect(emitted).toEqual([]);
    expect(el().querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Enter a name and a valid email address.',
    );
  });

  it('treats a whitespace-only name as missing', () => {
    create();
    input('name').value = '   ';
    input('name').dispatchEvent(new Event('input'));
    input('email').value = 'chen@example.com';
    input('email').dispatchEvent(new Event('input'));

    const emitted: NewEmployee[] = [];
    fixture.componentInstance.submitValues.subscribe((v) => emitted.push(v));
    submit();
    expect(emitted).toEqual([]);
  });

  it('emits trimmed values on a valid submit', () => {
    create();
    const set = (name: string, value: string) => {
      input(name).value = value;
      input(name).dispatchEvent(new Event('input'));
    };
    set('name', '  Chen  ');
    set('email', ' chen@example.com ');
    set('department', ' IT ');
    set('role', ' Dev ');

    const emitted: NewEmployee[] = [];
    fixture.componentInstance.submitValues.subscribe((v) => emitted.push(v));
    submit();

    expect(emitted).toEqual([
      { name: 'Chen', email: 'chen@example.com', department: 'IT', role: 'Dev' },
    ]);
  });

  it('shows a server error passed in as an input', () => {
    create(null, 'Could not save the employee.');
    expect(el().querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Could not save the employee.',
    );
  });

  it('disables the fields and buttons while saving', () => {
    create();
    ref.setInput('isSaving', true);
    fixture.detectChanges();
    expect(input('name').disabled).toBe(true);
    expect(el().querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Saving...');
  });

  it('emits cancel from the cancel button', () => {
    create();
    let cancelled = 0;
    fixture.componentInstance.cancelled.subscribe(() => cancelled++);
    (el().querySelector('button[type="button"]') as HTMLButtonElement).click();
    expect(cancelled).toBe(1);
  });
});
