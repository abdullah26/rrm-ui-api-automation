import { expect, type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly rows: Locator;
  readonly total: Locator;
  constructor(private readonly page: Page) {
    this.rows = page.getByRole('table').getByRole('row').filter({
      has: page.getByRole('link', { name: 'Delete', exact: true }),
    });
    this.total = page.locator('#totalp');
  }
  async open(): Promise<void> {
    // A zero-row check alone can pass before the async cart finishes loading.
    const loaded = this.page.waitForResponse(response =>
      new URL(response.url()).pathname === '/viewcart' &&
      response.request().method() === 'POST', { timeout: 20_000 });
    const [response] = await Promise.all([
      loaded,
      this.page.goto('/cart.html'),
    ]);
    expect(response.ok(), 'Cart service should load successfully').toBeTruthy();
    await expect(this.page).toHaveURL(/\/cart\.html$/);
    const body: { Items: unknown[] } = await response.json();
    expect(Array.isArray(body.Items), 'Cart response should contain an Items array').toBe(true);
    await expect(this.rows).toHaveCount(body.Items.length);
  }
  productRow(name: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('cell', { name, exact: true }) });
  }
  async remove(name: string): Promise<void> {
    const row = this.productRow(name);
    await expect(row).toHaveCount(1);
    await row.getByRole('link', { name: 'Delete', exact: true }).click();
    await expect(row).toHaveCount(0);
  }
  async openCheckout(): Promise<void> {
    await this.page.getByRole('button', { name: 'Place Order', exact: true }).click();
    await expect(this.page.locator('#orderModal')).toBeVisible();
  }
  async clear(): Promise<void> {
    while (await this.rows.count() > 0) {
      const count = await this.rows.count();
      await this.rows.first().getByRole('link', { name: 'Delete', exact: true }).click();
      await expect(this.rows).toHaveCount(count - 1);
    }
  }
}
