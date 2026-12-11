export interface Customer {
  id: number;
  name: string;
  email: string;
  city: string;
  segment: string;
}

// A new customer has no id yet; the data service assigns one.
export type NewCustomer = Omit<Customer, 'id'>;

// Which side panel is open. Kept in the model so components can use it
// without importing the store.
export type CustomerPanel =
  | { type: 'closed' }
  | { type: 'form'; customer: Customer | null }
  | { type: 'delete'; customer: Customer };
