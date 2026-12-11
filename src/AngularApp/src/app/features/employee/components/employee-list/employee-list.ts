import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DataTable, DataTableColumnDef } from '../../../../shared/platform-ui';
import type { Employee } from '../../model/employee.model';

// Table of employees with Edit and Delete buttons. It reports the row the user picked.
@Component({
  selector: 'app-employee-list',
  imports: [DataTable, DataTableColumnDef],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeList {
  readonly employees = input.required<readonly Employee[]>();

  readonly edit = output<Employee>();
  readonly remove = output<Employee>();

  protected readonly rowKey = (employee: Employee) => employee.id;
}
