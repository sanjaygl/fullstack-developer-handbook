import { customerReducer, initialCustomerState, type CustomerState } from './customer.reducer';
import * as actions from './customer.actions';
import type { Customer } from '../model/customer.model';

const ASHA: Customer = {
  id: 1,
  name: 'Asha',
  email: 'asha@example.com',
  city: 'Pune',
  segment: 'Gold',
};
const BEN: Customer = {
  id: 2,
  name: 'Ben',
  email: 'ben@example.com',
  city: 'Leeds',
  segment: 'Silver',
};

// Runs a list of actions through the reducer, starting from the given state.
const run = (state: CustomerState, ...list: actions.CustomerAction[]) =>
  list.reduce((current, action) => customerReducer(current, action), state);

describe('customerReducer (classic switch reducer)', () => {
  it('returns the same state for an unknown action', () => {
    const unknown = { type: 'SOMETHING_ELSE', data: undefined, error: false, meta: {} } as never;
    expect(customerReducer(initialCustomerState, unknown)).toBe(initialCustomerState);
  });

  it('loads: start clears the error, success stores the list, failure records the message', () => {
    const failed = run(initialCustomerState, actions.loadCustomersFailure('boom'));
    expect(failed.loadError).toBe('boom');

    const started = run(failed, actions.loadCustomersStart());
    expect(started.isLoading).toBe(true);
    expect(started.loadError).toBeNull();

    const done = run(started, actions.loadCustomersSuccess([ASHA]));
    expect(done.isLoading).toBe(false);
    expect(done.items).toEqual([ASHA]);
  });

  it('save success adds a new customer and closes the panel', () => {
    const state = run(
      initialCustomerState,
      actions.openAddCustomer(),
      actions.saveCustomerStart(),
      actions.saveCustomerSuccess(ASHA),
    );
    expect(state.items).toEqual([ASHA]);
    expect(state.panel).toEqual({ type: 'closed' });
    expect(state.isSaving).toBe(false);
  });

  it('save success replaces an existing customer', () => {
    const loaded = run(initialCustomerState, actions.loadCustomersSuccess([ASHA, BEN]));
    const updated = { ...ASHA, city: 'Mumbai' };
    const state = run(loaded, actions.saveCustomerSuccess(updated));
    expect(state.items.map((c) => c.city)).toEqual(['Mumbai', 'Leeds']);
  });

  it('save failure keeps the panel open and records the message', () => {
    const state = run(
      initialCustomerState,
      actions.openEditCustomer(ASHA),
      actions.saveCustomerStart(),
      actions.saveCustomerFailure('Could not save the customer.'),
    );
    expect(state.panel).toEqual({ type: 'form', customer: ASHA });
    expect(state.saveError).toBe('Could not save the customer.');
    expect(state.isSaving).toBe(false);
  });

  it('delete success removes the customer and closes the panel', () => {
    const state = run(
      initialCustomerState,
      actions.loadCustomersSuccess([ASHA, BEN]),
      actions.openDeleteCustomer(ASHA),
      actions.deleteCustomerStart(),
      actions.deleteCustomerSuccess(ASHA.id),
    );
    expect(state.items).toEqual([BEN]);
    expect(state.panel).toEqual({ type: 'closed' });
  });

  it('delete failure keeps the panel open and records the message', () => {
    const state = run(
      initialCustomerState,
      actions.openDeleteCustomer(ASHA),
      actions.deleteCustomerStart(),
      actions.deleteCustomerFailure('Could not delete the customer.'),
    );
    expect(state.panel.type).toBe('delete');
    expect(state.deleteError).toBe('Could not delete the customer.');
  });

  it('opening a panel clears the save and delete errors', () => {
    const failed = run(initialCustomerState, actions.saveCustomerFailure('bad'));
    const opened = run(failed, actions.openAddCustomer());
    expect(opened.saveError).toBeNull();
    expect(opened.panel).toEqual({ type: 'form', customer: null });
  });

  it('closing is ignored while a save or delete is running', () => {
    const saving = run(
      initialCustomerState,
      actions.openEditCustomer(ASHA),
      actions.saveCustomerStart(),
    );
    expect(customerReducer(saving, actions.closeCustomerPanel()).panel.type).toBe('form');

    const deleting = run(
      initialCustomerState,
      actions.openDeleteCustomer(ASHA),
      actions.deleteCustomerStart(),
    );
    expect(customerReducer(deleting, actions.closeCustomerPanel()).panel.type).toBe('delete');
  });

  it('closing when idle resets the panel and its errors', () => {
    const state = run(
      initialCustomerState,
      actions.openEditCustomer(ASHA),
      actions.saveCustomerFailure('bad'),
      actions.closeCustomerPanel(),
    );
    expect(state.panel).toEqual({ type: 'closed' });
    expect(state.saveError).toBeNull();
  });
});
