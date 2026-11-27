import { expect, type Page } from '@playwright/test';
import { captureAlert } from '../support/dialog';
import { type Product } from '../support/test-data';

export class ProductPage {
  constructor(private readonly page: Page) {}

  async openFromCatalogue(product: Product): Promise<void> {
    await this.page.goto('/');
    // The detail page renders after a separate asynchronous product request.
    const loaded = this.page.waitForResponse(response =>
      new URL(response.url()).pathname === '/view' &&
      response.request().method() === 'POST', { timeout: 20_000 });
    const [response] = await Promise.all([
      loaded,
      this.page.getByRole('link', { name: product.name, exact: true }).click(),
    ]);
    expect(response.ok(), 'Product detail service should load successfully').toBeTruthy();
    await expect(this.page.getByRole('heading', { name: product.name, exact: true }))
      .toBeVisible();
    await expect(this.page.getByRole('heading', {
      name: `$${product.price} *includes tax`, exact: true,
    })).toBeVisible();
  }
  async addToCart() {
    return captureAlert(this.page, () =>
      this.page.getByRole('link', { name: 'Add to cart', exact: true }).click());
  }
}
