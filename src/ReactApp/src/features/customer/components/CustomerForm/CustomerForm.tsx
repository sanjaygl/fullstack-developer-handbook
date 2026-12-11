import React, { type ChangeEvent, type FormEvent } from 'react';
import type { Customer, NewCustomer } from '../../model/customerTypes';
import './CustomerForm.css';

interface CustomerFormProps {
  customer: Customer | null;
  error: string | null;
  isSaving: boolean;
  onSubmit: (values: NewCustomer) => void;
  onCancel: () => void;
}

interface CustomerFormState {
  values: NewCustomer;
  validation: string | null;
}

const emptyValues: NewCustomer = {
  name: '',
  email: '',
  city: '',
  segment: '',
};

export default class CustomerForm extends React.Component<
  CustomerFormProps,
  CustomerFormState
> {
  constructor(props: CustomerFormProps) {
    super(props);
    const { customer } = props;
    this.state = {
      values: customer
        ? {
            name: customer.name,
            email: customer.email,
            city: customer.city,
            segment: customer.segment,
          }
        : { ...emptyValues },
      validation: null,
    };
  }

  handleChange =
    (field: keyof NewCustomer) => (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      this.setState((state) => ({
        values: { ...state.values, [field]: value },
        validation: null,
      }));
    };

  handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (this.props.isSaving) return;

    const { values } = this.state;
    const name = values.name.trim();
    const email = values.email.trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.setState({ validation: 'Enter a name and a valid email address.' });
      return;
    }

    this.setState({ validation: null });
    this.props.onSubmit({
      name,
      email,
      city: values.city.trim(),
      segment: values.segment.trim(),
    });
  };

  render() {
    const { customer, error, isSaving, onCancel } = this.props;
    const { values, validation } = this.state;
    const message = validation ?? error;

    return (
      <form className="customer-form" onSubmit={this.handleSubmit}>
        <label>
          Name
          <input
            name="name"
            autoFocus
            aria-describedby={message ? 'customer-form-error' : undefined}
            autoComplete="organization"
            value={values.name}
            onChange={this.handleChange('name')}
            required
            disabled={isSaving}
          />
        </label>
        <label>
          Email
          <input
            name="email"
            aria-describedby={message ? 'customer-form-error' : undefined}
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={this.handleChange('email')}
            required
            disabled={isSaving}
          />
        </label>
        <label>
          City
          <input
            name="city"
            value={values.city}
            onChange={this.handleChange('city')}
            disabled={isSaving}
          />
        </label>
        <label>
          Segment
          <input
            name="segment"
            value={values.segment}
            onChange={this.handleChange('segment')}
            disabled={isSaving}
          />
        </label>

        {message && (
          <p id="customer-form-error" role="alert" className="customer-error">
            {message}
          </p>
        )}

        <div className="customer-form-actions">
          <button type="submit" disabled={isSaving}>
            {isSaving
              ? 'Saving...'
              : customer
                ? 'Save changes'
                : 'Add customer'}
          </button>
          <button type="button" onClick={onCancel} disabled={isSaving}>
            Cancel
          </button>
        </div>
      </form>
    );
  }
}
