import type { RootState } from '../../../store/index';
import type { CustomerState } from './customerReducer';

export const getCustomerState = (state: RootState): CustomerState =>
  state.customer;

export const getCustomers = (state: RootState) => getCustomerState(state).items;

export const getCustomerPanel = (state: RootState) =>
  getCustomerState(state).panel;

// Each panel shows the error of the request it started.
export const getPanelError = (state: RootState): string | null => {
  const { panel, saveError, deleteError } = getCustomerState(state);
  if (panel.type === 'form') return saveError;
  if (panel.type === 'delete') return deleteError;
  return null;
};
