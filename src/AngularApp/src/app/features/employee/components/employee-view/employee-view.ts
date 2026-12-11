import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SidePanel } from '../../../../shared/platform-ui';
import type { Employee, EmployeePanel, NewEmployee } from '../../model/employee.model';
import { EmployeeDeleteConfirm } from '../employee-delete-confirm/employee-delete-confirm';
import { EmployeeForm } from '../employee-form/employee-form';
import { EmployeeList } from '../employee-list/employee-list';

// Presentational employee page. It renders the state it is given and reports user actions.
// It never calls the data layer, so the same view works with any data source.
@Component({
  selector: 'app-employee-view',
  imports: [SidePanel, EmployeeList, EmployeeForm, EmployeeDeleteConfirm],
  templateUrl: './employee-view.html',
  styleUrl: './employee-view.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeView {
  readonly employees = input.required<readonly Employee[]>();
  readonly isLoading = input.required<boolean>();
  readonly loadError = input<string | null>(null);
  readonly panel = input.required<EmployeePanel>();
  readonly panelError = input<string | null>(null);
  readonly isSaving = input.required<boolean>();
  readonly isDeleting = input.required<boolean>();

  readonly add = output<void>();
  readonly edit = output<Employee>();
  readonly remove = output<Employee>();
  readonly closePanel = output<void>();
  readonly save = output<NewEmployee>();
  readonly confirmDelete = output<void>();
}
