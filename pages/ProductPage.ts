import { expect, type Page } from '@playwright/test';
import { captureAlert } from '../support/dialog';
import { type Product } from '../support/test-data';

export class ProductPage {
  constructor(private readonly page: Page) {}

  async openFromCatalogue(product: Product): Promise<void> {
    await this.page.goto('/');
    // Catalogue images arrive after the cards. Wait for their layout to settle
    // before clicking a link that can otherwise move during the interaction.
    await expect(this.page.locator('#tbodyid img').first()).toBeVisible();
    await expect.poll(() => this.page.locator('#tbodyid img').evaluateAll(images =>
      images.every(image => (image as HTMLImageElement).complete &&
        (image as HTMLImageElement).naturalWidth > 0)),
    { message: 'Catalogue images should finish loading before product selection' }).toBe(true);
    const link = this.page.getByRole('link', { name: product.name, exact: true });
    await link.scrollIntoViewIfNeeded();
    // The detail page renders after a separate asynchronous product request.
    const loaded = this.page.waitForResponse(response =>
      new URL(response.url()).pathname === '/view' &&
      response.request().method() === 'POST', { timeout: 20_000 });
    const [response] = await Promise.all([
      loaded,
      link.click(),
      this.page.waitForURL(/\/prod\.html\?idp_=\d+$/),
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
