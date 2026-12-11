import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SidePanel } from '../../../../shared/platform-ui';
import type { Customer, CustomerPanel, NewCustomer } from '../../model/customer.model';
import { CustomerDeleteConfirm } from '../customer-delete-confirm/customer-delete-confirm';
import { CustomerForm } from '../customer-form/customer-form';
import { CustomerList } from '../customer-list/customer-list';

// Presentational customer page, the counterpart of the React CustomerPage class. It renders the state
// it is given and reports user actions. It never touches the store.
@Component({
  selector: 'app-customer-view',
  imports: [SidePanel, CustomerList, CustomerForm, CustomerDeleteConfirm],
  templateUrl: './customer-view.html',
  styleUrl: './customer-view.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerView {
  readonly customers = input.required<readonly Customer[]>();
  readonly isLoading = input.required<boolean>();
  readonly loadError = input<string | null>(null);
  readonly panel = input.required<CustomerPanel>();
  readonly panelError = input<string | null>(null);
  readonly isSaving = input.required<boolean>();
  readonly isDeleting = input.required<boolean>();

  readonly add = output<void>();
  readonly edit = output<Customer>();
  readonly remove = output<Customer>();
  readonly closePanel = output<void>();
  readonly save = output<NewCustomer>();
  readonly confirmDelete = output<void>();
}
