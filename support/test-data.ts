export interface Product { name: string; price: number }
export interface Customer {
  name: string; country: string; city: string;
  card: string; month: string; year: string;
}
export const samsung: Readonly<Product> = { name: 'Samsung galaxy s6', price: 360 };
// Synthetic demo data only. Never use real payment information.
export const demoCustomer: Readonly<Customer> = {
  name: 'QA Demo Customer', country: 'Canada', city: 'Winnipeg',
  card: 'TEST-CARD-NOT-REAL', month: '12', year: '2030',
};
