import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmployeeList } from './employee-list';
import { EmployeeDeleteConfirm } from '../employee-delete-confirm/employee-delete-confirm';
import type { Employee } from '../../model/employee.model';

const ROWS: Employee[] = [
  { id: 1, name: 'Asha', email: 'asha@example.com', department: 'Engineering', role: 'Lead' },
  { id: 2, name: 'Ben', email: 'ben@example.com', department: 'Sales', role: 'Rep' },
];

describe('EmployeeList', () => {
  let fixture: ComponentFixture<EmployeeList>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [EmployeeList] }).compileComponents();
    fixture = TestBed.createComponent(EmployeeList);
    fixture.componentRef.setInput('employees', ROWS);
    fixture.detectChanges();
  });

  it('renders the five columns and one row per employee', () => {
    const headers = Array.from(el().querySelectorAll('th')).map((th) => th.textContent?.trim());
    expect(headers).toEqual(['Name', 'Email', 'Department', 'Role', 'Actions']);
    expect(el().querySelectorAll('tbody tr').length).toBe(2);
    expect(el().querySelector('tbody tr td')?.textContent?.trim()).toBe('Asha');
  });

  it('emits the employee whose Edit button was clicked', () => {
    const emitted: Employee[] = [];
    fixture.componentInstance.edit.subscribe((e) => emitted.push(e));

    (el().querySelector('button[aria-label="Edit Ben"]') as HTMLButtonElement).click();
    expect(emitted).toEqual([ROWS[1]]);
  });

  it('emits the employee whose Delete button was clicked', () => {
    const emitted: Employee[] = [];
    fixture.componentInstance.remove.subscribe((e) => emitted.push(e));

    (el().querySelector('button[aria-label="Delete Asha"]') as HTMLButtonElement).click();
    expect(emitted).toEqual([ROWS[0]]);
  });

  it('shows the empty message when there are no employees', () => {
    fixture.componentRef.setInput('employees', []);
    fixture.detectChanges();
    expect(el().querySelector('p.data-table-empty')?.textContent?.trim()).toBe('No employees yet.');
  });
});

describe('EmployeeDeleteConfirm', () => {
  let fixture: ComponentFixture<EmployeeDeleteConfirm>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const buttons = () => Array.from(el().querySelectorAll<HTMLButtonElement>('button'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [EmployeeDeleteConfirm] }).compileComponents();
    fixture = TestBed.createComponent(EmployeeDeleteConfirm);
    fixture.componentRef.setInput('employee', ROWS[0]);
    fixture.componentRef.setInput('isDeleting', false);
    fixture.detectChanges();
  });

  it('names the employee being deleted', () => {
    expect(el().querySelector('strong')?.textContent).toBe('Asha');
  });

  it('emits confirm and cancel from the buttons', () => {
    let confirmed = 0;
    let cancelled = 0;
    fixture.componentInstance.confirm.subscribe(() => confirmed++);
    fixture.componentInstance.cancelled.subscribe(() => cancelled++);

    buttons()[0].click();
    buttons()[1].click();
    expect(confirmed).toBe(1);
    expect(cancelled).toBe(1);
  });

  it('disables both buttons while deleting', () => {
    fixture.componentRef.setInput('isDeleting', true);
    fixture.detectChanges();
    expect(buttons().every((b) => b.disabled)).toBe(true);
    expect(buttons()[0].textContent?.trim()).toBe('Deleting...');
  });
});
