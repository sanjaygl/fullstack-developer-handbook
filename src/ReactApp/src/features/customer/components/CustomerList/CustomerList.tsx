import React from 'react';
import { DataTable, type DataTableColumn } from '@demo/platform-ui';
import type { Customer } from '../../model/customerTypes';
import './CustomerList.css';

interface CustomerListProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export default class CustomerList extends React.Component<CustomerListProps> {
  render() {
    const { customers, onEdit, onDelete } = this.props;

    const columns: DataTableColumn<Customer>[] = [
      { key: 'name', header: 'Name', render: (customer) => customer.name },
      { key: 'email', header: 'Email', render: (customer) => customer.email },
      { key: 'city', header: 'City', render: (customer) => customer.city },
      {
        key: 'segment',
        header: 'Segment',
        render: (customer) => customer.segment,
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (customer) => (
          <div className="customer-actions">
            <button
              type="button"
              onClick={() => onEdit(customer)}
              aria-label={`Edit ${customer.name}`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(customer)}
              aria-label={`Delete ${customer.name}`}
            >
              Delete
            </button>
          </div>
        ),
      },
    ];

    return (
      <DataTable
        columns={columns}
        rows={customers}
        getRowKey={(customer) => customer.id}
        emptyMessage="No customers yet."
      />
    );
  }
}
