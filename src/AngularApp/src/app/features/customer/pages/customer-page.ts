import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { CustomerView } from '../components/customer-view/customer-view';
import type { Customer, NewCustomer } from '../model/customer.model';
import {
  closeCustomerPanel,
  deleteCustomer,
  loadCustomers,
  openAddCustomer,
  openDeleteCustomer,
  openEditCustomer,
  saveCustomer,
} from '../store/customer.actions';
import {
  selectCustomerIsDeleting,
  selectCustomerIsLoading,
  selectCustomerIsSaving,
  selectCustomerLoadError,
  selectCustomerPanel,
  selectCustomerPanelError,
  selectCustomers,
} from '../store/customer.selectors';

// Smart page: the Angular counterpart of the React CustomerContainer. store.selectSignal plays the
// role of connect's mapStateToProps; the store.dispatch calls play the role of mapDispatchToProps.
@Component({
  selector: 'app-customer-page',
  imports: [CustomerView],
  template: `
    <app-customer-view
      [customers]="customers()"
      [isLoading]="isLoading()"
      [loadError]="loadError()"
      [panel]="panel()"
      [panelError]="panelError()"
      [isSaving]="isSaving()"
      [isDeleting]="isDeleting()"
      (add)="onAdd()"
      (edit)="onEdit($event)"
      (remove)="onDelete($event)"
      (closePanel)="onClosePanel()"
      (save)="onSave($event)"
      (confirmDelete)="onConfirmDelete()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerPage implements OnInit {
  private readonly store = inject(Store);

  protected readonly customers = this.store.selectSignal(selectCustomers);
  protected readonly isLoading = this.store.selectSignal(selectCustomerIsLoading);
  protected readonly loadError = this.store.selectSignal(selectCustomerLoadError);
  protected readonly panel = this.store.selectSignal(selectCustomerPanel);
  protected readonly panelError = this.store.selectSignal(selectCustomerPanelError);
  protected readonly isSaving = this.store.selectSignal(selectCustomerIsSaving);
  protected readonly isDeleting = this.store.selectSignal(selectCustomerIsDeleting);

  // The React componentDidMount: load once when the page appears.
  ngOnInit(): void {
    this.store.dispatch(loadCustomers());
  }

  protected onAdd(): void {
    this.store.dispatch(openAddCustomer());
  }

  protected onEdit(customer: Customer): void {
    this.store.dispatch(openEditCustomer(customer));
  }

  protected onDelete(customer: Customer): void {
    this.store.dispatch(openDeleteCustomer(customer));
  }

  protected onClosePanel(): void {
    this.store.dispatch(closeCustomerPanel());
  }

  protected onSave(values: NewCustomer): void {
    const panel = this.panel();
    const id = panel.type === 'form' && panel.customer ? panel.customer.id : null;
    this.store.dispatch(saveCustomer({ id, values }));
  }

  protected onConfirmDelete(): void {
    const panel = this.panel();
    if (panel.type === 'delete') {
      this.store.dispatch(deleteCustomer(panel.customer.id));
    }
  }
}
