import { connect } from 'react-redux';
import CustomerPage from '../components/CustomerPage';
import {
  loadCustomers,
  openAddCustomer,
  openEditCustomer,
  openDeleteCustomer,
  closeCustomerPanel,
  saveCustomer,
  deleteCustomer,
} from '../store/customerActions';
import { getCustomerState, getPanelError } from '../store/customerSelectors';
import type { Customer, NewCustomer } from '../model/customerTypes';
import type { AppDispatch, RootState } from '../../../store/index';

// UI3 style: connect maps state to props and actions to callbacks. The page stays props-only.
const mapStateToProps = (state: RootState) => {
  const customerState = getCustomerState(state);
  return {
    customers: customerState.items,
    isLoading: customerState.isLoading,
    loadError: customerState.loadError,
    panel: customerState.panel,
    panelError: getPanelError(state),
    isSaving: customerState.isSaving,
    isDeleting: customerState.isDeleting,
  };
};

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onLoad: () => dispatch(loadCustomers()),
  onAdd: () => dispatch(openAddCustomer()),
  onEdit: (customer: Customer) => dispatch(openEditCustomer(customer)),
  onDelete: (customer: Customer) => dispatch(openDeleteCustomer(customer)),
  onClosePanel: () => dispatch(closeCustomerPanel()),
  onSave: (id: number | null, values: NewCustomer) =>
    dispatch(saveCustomer({ id, values })),
  onConfirmDelete: (id: number) => dispatch(deleteCustomer(id)),
});

export default connect(mapStateToProps, mapDispatchToProps)(CustomerPage);
