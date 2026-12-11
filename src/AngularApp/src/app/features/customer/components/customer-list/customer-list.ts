import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DataTable, DataTableColumnDef } from '../../../../shared/platform-ui';
import type { Customer } from '../../model/customer.model';

// Table of customers with Edit and Delete buttons. It reports the row the user picked.
@Component({
  selector: 'app-customer-list',
  imports: [DataTable, DataTableColumnDef],
  templateUrl: './customer-list.html',
  styleUrl: './customer-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerList {
  readonly customers = input.required<readonly Customer[]>();

  readonly edit = output<Customer>();
  readonly remove = output<Customer>();

  protected readonly rowKey = (customer: Customer) => customer.id;
}
