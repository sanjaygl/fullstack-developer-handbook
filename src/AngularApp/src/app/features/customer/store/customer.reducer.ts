import type { Customer, CustomerPanel } from '../model/customer.model';
import {
  CLOSE_CUSTOMER_PANEL,
  DELETE_CUSTOMER_FAILURE,
  DELETE_CUSTOMER_START,
  DELETE_CUSTOMER_SUCCESS,
  type CustomerAction,
  LOAD_CUSTOMERS_FAILURE,
  LOAD_CUSTOMERS_START,
  LOAD_CUSTOMERS_SUCCESS,
  OPEN_ADD_CUSTOMER,
  OPEN_DELETE_CUSTOMER,
  OPEN_EDIT_CUSTOMER,
  SAVE_CUSTOMER_FAILURE,
  SAVE_CUSTOMER_START,
  SAVE_CUSTOMER_SUCCESS,
} from './customer.actions';

export interface CustomerState {
  items: Customer[];
  isLoading: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  loadError: string | null;
  saveError: string | null;
  deleteError: string | null;
  panel: CustomerPanel;
}

const closedPanel: CustomerPanel = { type: 'closed' };

export const initialCustomerState: CustomerState = {
  items: [],
  isLoading: false,
  isSaving: false,
  isDeleting: false,
  loadError: null,
  saveError: null,
  deleteError: null,
  panel: closedPanel,
};

// Each helper returns a new state object. The reducer never changes state in place.
const loadStart = (state: CustomerState): CustomerState => ({
  ...state,
  isLoading: true,
  loadError: null,
});

const loadSuccess = (state: CustomerState, customers: Customer[]): CustomerState => ({
  ...state,
  isLoading: false,
  items: customers,
});

const loadFailure = (state: CustomerState, message: string): CustomerState => ({
  ...state,
  isLoading: false,
  loadError: message,
});

const saveStart = (state: CustomerState): CustomerState => ({
  ...state,
  isSaving: true,
  saveError: null,
});

// A saved customer replaces the matching row, or is added. The panel closes here.
const saveSuccess = (state: CustomerState, customer: Customer): CustomerState => {
  const exists = state.items.some((item) => item.id === customer.id);
  return {
    ...state,
    isSaving: false,
    saveError: null,
    items: exists
      ? state.items.map((item) => (item.id === customer.id ? customer : item))
      : [...state.items, customer],
    panel: closedPanel,
  };
};

const saveFailure = (state: CustomerState, message: string): CustomerState => ({
  ...state,
  isSaving: false,
  saveError: message,
});

const deleteStart = (state: CustomerState): CustomerState => ({
  ...state,
  isDeleting: true,
  deleteError: null,
});

const deleteSuccess = (state: CustomerState, id: number): CustomerState => ({
  ...state,
  isDeleting: false,
  deleteError: null,
  items: state.items.filter((item) => item.id !== id),
  panel: closedPanel,
});

const deleteFailure = (state: CustomerState, message: string): CustomerState => ({
  ...state,
  isDeleting: false,
  deleteError: message,
});

const openPanel = (state: CustomerState, panel: CustomerPanel): CustomerState => ({
  ...state,
  panel,
  saveError: null,
  deleteError: null,
});

// Closing is ignored while a save or delete is running, as in the React version.
const closePanel = (state: CustomerState): CustomerState =>
  state.isSaving || state.isDeleting
    ? state
    : { ...state, panel: closedPanel, saveError: null, deleteError: null };

// The classic reducer: a switch on the action type. TypeScript narrows action.data in each case.
export function customerReducer(
  state: CustomerState = initialCustomerState,
  action: CustomerAction,
): CustomerState {
  switch (action.type) {
    case LOAD_CUSTOMERS_START:
      return loadStart(state);
    case LOAD_CUSTOMERS_SUCCESS:
      return loadSuccess(state, action.data);
    case LOAD_CUSTOMERS_FAILURE:
      return loadFailure(state, action.data);

    case SAVE_CUSTOMER_START:
      return saveStart(state);
    case SAVE_CUSTOMER_SUCCESS:
      return saveSuccess(state, action.data);
    case SAVE_CUSTOMER_FAILURE:
      return saveFailure(state, action.data);

    case DELETE_CUSTOMER_START:
      return deleteStart(state);
    case DELETE_CUSTOMER_SUCCESS:
      return deleteSuccess(state, action.data);
    case DELETE_CUSTOMER_FAILURE:
      return deleteFailure(state, action.data);

    case OPEN_ADD_CUSTOMER:
      return openPanel(state, { type: 'form', customer: null });
    case OPEN_EDIT_CUSTOMER:
      return openPanel(state, { type: 'form', customer: action.data });
    case OPEN_DELETE_CUSTOMER:
      return openPanel(state, { type: 'delete', customer: action.data });
    case CLOSE_CUSTOMER_PANEL:
      return closePanel(state);

    default:
      return state;
  }
}
