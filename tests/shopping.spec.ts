import { test, expect } from '../support/fixtures';
import { samsung, demoCustomer } from '../support/test-data';

test.beforeEach(async ({ shop }) => {
  await test.step('Select the product and create this test\'s cart item', async () => {
    await shop.product.openFromCatalogue(samsung);
    const alert = await shop.product.addToCart();
    expect(alert).toEqual({ type: 'alert', message: 'Product added' });
    await shop.cart.open();
    await expect(shop.cart.rows).toHaveCount(1);
  });
});

test('UI-01: selected product and price are preserved in cart', async ({ shop }) => {
  await test.step('Check product identity, individual price and cart total', async () => {
    const row = shop.cart.productRow(samsung.name);
    await expect(row).toHaveCount(1);
    await expect(row.getByRole('cell').nth(1)).toHaveText(samsung.name);
    await expect(row.getByRole('cell').nth(2)).toHaveText(String(samsung.price));
    await expect(shop.cart.total).toHaveText(String(samsung.price));
  });
});

test('UI-02: guest removes an item from the cart', async ({ shop }) => {
  await test.step('Remove the item and verify the empty cart', async () => {
    await shop.cart.remove(samsung.name);
    await expect(shop.cart.rows).toHaveCount(0);
    // Demoblaze represents an empty total as blank, not zero.
    await expect(shop.cart.total).toBeEmpty();
  });
});

test('UI-03: purchase confirmation contains the correct amount and customer', async ({ shop }) => {
  await test.step('Check the cart amount and submit synthetic customer details', async () => {
    await expect(shop.cart.total).toHaveText(String(samsung.price));
    await shop.cart.openCheckout();
    await shop.checkout.fill(demoCustomer);
    await shop.checkout.purchase();
  });
  await test.step('Verify the confirmation and cleared cart', async () => {
    await expect(shop.checkout.confirmation.getByRole('heading', {
      name: 'Thank you for your purchase!', exact: true,
    })).toBeVisible();
    await expect(shop.checkout.details).toContainText(`Amount: ${samsung.price} USD`);
    await expect(shop.checkout.details).toContainText(`Name: ${demoCustomer.name}`);
    await expect(shop.checkout.details).toHaveText(/Id:\s*\d+/);
    await shop.checkout.dismissConfirmation();
    await shop.cart.open();
    await expect(shop.cart.rows).toHaveCount(0);
  });
});

test('UI-04: checkout rejects missing required customer details', async ({ shop }) => {
  await test.step('Attempt checkout without filling the form', async () => {
    await shop.cart.openCheckout();
    const alert = await shop.checkout.purchaseExpectingAlert();
    expect(alert).toEqual({ type: 'alert', message: 'Please fill out Name and Creditcard.' });
  });
  await test.step('Verify checkout stays open and the cart item remains', async () => {
    await expect(shop.checkout.modal).toBeVisible();
    await expect(shop.checkout.confirmation).toBeHidden();
    await shop.checkout.modal.getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(shop.cart.productRow(samsung.name)).toHaveCount(1);
    await expect(shop.cart.total).toHaveText(String(samsung.price));
  });
});
