import React from 'react';
import type { Customer } from '../../model/customerTypes';
import './CustomerDeleteConfirm.css';

interface CustomerDeleteConfirmProps {
  customer: Customer;
  error: string | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default class CustomerDeleteConfirm extends React.Component<CustomerDeleteConfirmProps> {
  render() {
    const { customer, error, isDeleting, onConfirm, onCancel } = this.props;

    return (
      <div className="customer-delete">
        <p>
          Delete <strong>{customer.name}</strong>? This cannot be undone.
        </p>

        {error && (
          <p role="alert" className="customer-delete-error">
            {error}
          </p>
        )}

        <div className="customer-delete-actions">
          <button
            type="button"
            className="customer-delete-confirm"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
          <button type="button" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </button>
        </div>
      </div>
    );
  }
}
