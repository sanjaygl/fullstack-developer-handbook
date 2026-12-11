import { Injectable, type WritableSignal, inject, resource, signal } from '@angular/core';
import { EmployeeService } from '../api/employee.service';
import type { Employee, NewEmployee } from '../model/employee.model';

// The RTK Query counterpart. It owns the employee list (a resource, which caches the result)
// and the create, update and delete mutations. Each mutation reloads the list afterwards,
// which is the same as RTK Query invalidating the 'Employee' tag and refetching.
@Injectable({ providedIn: 'root' })
export class EmployeeData {
  private readonly service = inject(EmployeeService);

  readonly list = resource({
    loader: () => this.service.fetchEmployees(),
  });

  readonly isSaving = signal(false);
  readonly isDeleting = signal(false);

  async create(input: NewEmployee): Promise<void> {
    await this.mutate(this.isSaving, () => this.service.addEmployee(input));
  }

  async update(employee: Employee): Promise<void> {
    await this.mutate(this.isSaving, () => this.service.editEmployee(employee));
  }

  async remove(id: number): Promise<void> {
    await this.mutate(this.isDeleting, () => this.service.removeEmployee(id));
  }

  // Runs one mutation. The list reloads only when it succeeds; errors reach the caller.
  private async mutate(
    pending: WritableSignal<boolean>,
    action: () => Promise<unknown>,
  ): Promise<void> {
    pending.set(true);
    try {
      await action();
      this.list.reload();
    } finally {
      pending.set(false);
    }
  }
}
