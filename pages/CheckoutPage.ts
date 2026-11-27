import { expect, type Page } from '@playwright/test';
import { captureAlert } from '../support/dialog';
import { type Customer } from '../support/test-data';

export class CheckoutPage {
  readonly modal;
  readonly confirmation;
  readonly details;
  constructor(private readonly page: Page) {
    this.modal = page.locator('#orderModal');
    this.confirmation = page.locator('.sweet-alert');
    this.details = this.confirmation.locator('p');
  }
  async fill(customer: Customer): Promise<void> {
    await this.modal.locator('#name').fill(customer.name);
    await this.modal.getByLabel('Country:', { exact: true }).fill(customer.country);
    await this.modal.getByLabel('City:', { exact: true }).fill(customer.city);
    await this.modal.getByLabel('Credit card:', { exact: true }).fill(customer.card);
    await this.modal.getByLabel('Month:', { exact: true }).fill(customer.month);
    await this.modal.getByLabel('Year:', { exact: true }).fill(customer.year);
  }
  async purchase(): Promise<void> {
    await this.modal.getByRole('button', { name: 'Purchase', exact: true }).click();
  }
  async purchaseExpectingAlert() {
    return captureAlert(this.page, () => this.purchase());
  }
  async dismissConfirmation(): Promise<void> {
    await this.confirmation.getByRole('button', { name: 'OK', exact: true }).click();
    await expect(this.confirmation).toBeHidden();
  }
}
