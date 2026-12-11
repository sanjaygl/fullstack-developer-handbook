// Framework-independent customer contracts: no Angular or NgRx imports.
export interface Customer {
  id: number;
  name: string;
  email: string;
  city: string;
  segment: string;
}

// A new customer has no id yet; the data service assigns one.
export type NewCustomer = Omit<Customer, 'id'>;

// Which side panel is open. The state lives in the store; components receive it as an input.
export type CustomerPanel =
  | { type: 'closed' }
  | { type: 'form'; customer: Customer | null }
  | { type: 'delete'; customer: Customer };
