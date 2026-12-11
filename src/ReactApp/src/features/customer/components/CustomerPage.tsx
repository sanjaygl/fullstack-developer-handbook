import React from 'react';
import type {
  Customer,
  CustomerPanel,
  NewCustomer,
} from '../model/customerTypes';
import { SidePanel } from '@demo/platform-ui';
import CustomerList from './CustomerList/CustomerList';
import CustomerForm from './CustomerForm/CustomerForm';
import CustomerDeleteConfirm from './CustomerDeleteConfirm/CustomerDeleteConfirm';
import './CustomerPage.css';

interface CustomerPageProps {
  customers: Customer[];
  isLoading: boolean;
  loadError: string | null;
  panelError: string | null;
  panel: CustomerPanel;
  isSaving: boolean;
  isDeleting: boolean;
  onLoad: () => void;
  onAdd: () => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  onClosePanel: () => void;
  onSave: (id: number | null, values: NewCustomer) => void;
  onConfirmDelete: (id: number) => void;
}

// Presentational page: everything it shows and every callback arrives through props.
export default class CustomerPage extends React.Component<CustomerPageProps> {
  // Load once when the page appears. The middleware ignores a second request while one runs.
  componentDidMount() {
    this.props.onLoad();
  }

  render() {
    const {
      customers,
      isLoading,
      loadError,
      panelError,
      panel,
      isSaving,
      isDeleting,
      onAdd,
      onEdit,
      onDelete,
      onClosePanel,
      onSave,
      onConfirmDelete,
    } = this.props;

    return (
      <section className="customer-page">
        <div className="customer-page-header">
          <h2>Customers</h2>
          <button type="button" className="customer-add" onClick={onAdd}>
            Add customer
          </button>
        </div>

        {loadError && (
          <p role="alert" className="customer-error">
            {loadError}
          </p>
        )}

        {isLoading ? (
          <p className="customer-status" role="status">
            Loading...
          </p>
        ) : (
          <CustomerList
            customers={customers}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        )}

        {panel.type === 'form' && (
          <SidePanel
            title={panel.customer ? 'Edit customer' : 'Add customer'}
            onClose={onClosePanel}
          >
            <CustomerForm
              customer={panel.customer}
              error={panelError}
              isSaving={isSaving}
              onSubmit={(values) =>
                onSave(panel.customer ? panel.customer.id : null, values)
              }
              onCancel={onClosePanel}
            />
          </SidePanel>
        )}

        {panel.type === 'delete' && (
          <SidePanel title="Delete customer" onClose={onClosePanel}>
            <CustomerDeleteConfirm
              customer={panel.customer}
              error={panelError}
              isDeleting={isDeleting}
              onConfirm={() => onConfirmDelete(panel.customer.id)}
              onCancel={onClosePanel}
            />
          </SidePanel>
        )}
      </section>
    );
  }
}
