import { test as base, expect } from '@playwright/test';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

type Shop = { product: ProductPage; cart: CartPage; checkout: CheckoutPage };
export const test = base.extend<{ shop: Shop }>({
  shop: async ({ page }, use, testInfo) => {
    const shop = {
      product: new ProductPage(page), cart: new CartPage(page),
      checkout: new CheckoutPage(page),
    };
    await use(shop);
    // Save the failure screen before cleanup navigates elsewhere.
    if (testInfo.status !== testInfo.expectedStatus && !page.isClosed()) {
      await testInfo.attach('before-cleanup', {
        body: await page.screenshot(), contentType: 'image/png',
      });
    }
    try {
      await page.goto('/');
      await shop.cart.open();
      await shop.cart.clear();
    } catch (error) {
      await testInfo.attach('cleanup-error', { body: String(error), contentType: 'text/plain' });
      // Preserve an original failure; fail a successful test on cleanup error.
      if (testInfo.status === testInfo.expectedStatus) throw error;
    }
  },
});
export { expect };
