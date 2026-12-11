import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { Customer } from '../../model/customer.model';

// Delete confirmation in the side panel. Inputs and outputs only.
@Component({
  selector: 'app-customer-delete-confirm',
  templateUrl: './customer-delete-confirm.html',
  styleUrl: './customer-delete-confirm.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerDeleteConfirm {
  readonly customer = input.required<Customer>();
  readonly error = input<string | null>(null);
  readonly isDeleting = input.required<boolean>();

  readonly confirm = output<void>();
  readonly cancelled = output<void>();
}
