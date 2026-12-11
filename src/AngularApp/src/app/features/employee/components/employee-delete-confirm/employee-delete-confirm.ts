import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { Employee } from '../../model/employee.model';

// Delete confirmation in the side panel. Inputs and outputs only.
@Component({
  selector: 'app-employee-delete-confirm',
  templateUrl: './employee-delete-confirm.html',
  styleUrl: './employee-delete-confirm.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeDeleteConfirm {
  readonly employee = input.required<Employee>();
  readonly error = input<string | null>(null);
  readonly isDeleting = input.required<boolean>();

  readonly confirm = output<void>();
  readonly cancelled = output<void>();
}
