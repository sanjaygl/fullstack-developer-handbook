import { createFeatureSelector, createSelector } from '@ngrx/store';
import type { CustomerState } from './customer.reducer';

// The feature slice is registered under the key 'customer' in provideCustomerFeature().
export const selectCustomerState = createFeatureSelector<CustomerState>('customer');

export const selectCustomers = createSelector(selectCustomerState, (state) => state.items);
export const selectCustomerIsLoading = createSelector(
  selectCustomerState,
  (state) => state.isLoading,
);
export const selectCustomerLoadError = createSelector(
  selectCustomerState,
  (state) => state.loadError,
);
export const selectCustomerPanel = createSelector(selectCustomerState, (state) => state.panel);
export const selectCustomerIsSaving = createSelector(
  selectCustomerState,
  (state) => state.isSaving,
);
export const selectCustomerIsDeleting = createSelector(
  selectCustomerState,
  (state) => state.isDeleting,
);

// Each panel shows the error of the request it started.
export const selectCustomerPanelError = createSelector(selectCustomerState, (state) => {
  if (state.panel.type === 'form') return state.saveError;
  if (state.panel.type === 'delete') return state.deleteError;
  return null;
});
