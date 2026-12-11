import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { EmployeeData } from '../data/employee-data';
import { EmployeeView } from '../components/employee-view/employee-view';
import type { Employee, EmployeePanel, NewEmployee } from '../model/employee.model';

const errorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return fallback;
};

// Smart page: owns the panel state and the request handling, and passes plain inputs to EmployeeView.
// Like the React container, it closes the panel only after a save or delete succeeds.
@Component({
  selector: 'app-employee-page',
  imports: [EmployeeView],
  template: `
    <app-employee-view
      [employees]="employees()"
      [isLoading]="isLoading()"
      [loadError]="loadError()"
      [panel]="panel()"
      [panelError]="panelError()"
      [isSaving]="isSaving()"
      [isDeleting]="isDeleting()"
      (add)="openAdd()"
      (edit)="openEdit($event)"
      (remove)="openDelete($event)"
      (closePanel)="closePanel()"
      (save)="save($event)"
      (confirmDelete)="confirmDelete()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeePage {
  private readonly data = inject(EmployeeData);

  protected readonly panel = signal<EmployeePanel>({ type: 'closed' });
  protected readonly panelError = signal<string | null>(null);

  protected readonly employees = computed(() => this.data.list.value() ?? []);
  // Show "Loading..." only for the first load, so a refresh does not blank the table.
  protected readonly isLoading = computed(
    () => this.data.list.isLoading() && this.data.list.value() === undefined,
  );
  protected readonly loadError = computed(() => {
    const error = this.data.list.error();
    return error ? errorMessage(error, 'Could not load employees.') : null;
  });
  protected readonly isSaving = this.data.isSaving.asReadonly();
  protected readonly isDeleting = this.data.isDeleting.asReadonly();

  protected openAdd(): void {
    this.panelError.set(null);
    this.panel.set({ type: 'form', employee: null });
  }

  protected openEdit(employee: Employee): void {
    this.panelError.set(null);
    this.panel.set({ type: 'form', employee });
  }

  protected openDelete(employee: Employee): void {
    this.panelError.set(null);
    this.panel.set({ type: 'delete', employee });
  }

  protected closePanel(): void {
    if (this.isSaving() || this.isDeleting()) return;
    this.panel.set({ type: 'closed' });
    this.panelError.set(null);
  }

  protected async save(values: NewEmployee): Promise<void> {
    const current = this.panel();
    if (current.type !== 'form' || this.isSaving()) return;

    try {
      if (current.employee) {
        await this.data.update({ ...values, id: current.employee.id });
      } else {
        await this.data.create(values);
      }
      this.panel.set({ type: 'closed' });
      this.panelError.set(null);
    } catch (error: unknown) {
      this.panelError.set(errorMessage(error, 'Could not save the employee.'));
    }
  }

  protected async confirmDelete(): Promise<void> {
    const current = this.panel();
    if (current.type !== 'delete' || this.isDeleting()) return;

    try {
      await this.data.remove(current.employee.id);
      this.panel.set({ type: 'closed' });
      this.panelError.set(null);
    } catch (error: unknown) {
      this.panelError.set(errorMessage(error, 'Could not delete the employee.'));
    }
  }
}
