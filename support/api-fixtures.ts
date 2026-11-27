import { randomUUID } from 'node:crypto';
import { test as base, expect } from '@playwright/test';
import { ContactsClient, type ContactInput } from '../api/ContactsClient';

export const contactData: Readonly<ContactInput> = {
  firstName: 'Test', lastName: 'Contact', birthdate: '1990-01-01',
  email: 'contact@example.com', phone: '2045550100', street1: '123 Test Street',
  street2: 'Unit A', city: 'Winnipeg', stateProvince: 'MB',
  postalCode: 'R3C1A1', country: 'Canada',
};

export const test = base.extend<{ contacts: ContactsClient }>({
  contacts: async ({ request }, use, testInfo) => {
    const registration = await request.post('/users', {
      data: {
        firstName: 'Automation', lastName: 'Test',
        email: `qa-${randomUUID()}@example.com`, password: `Demo-${randomUUID()}`,
      },
    });
    // Do not print registration bodies: they include bearer credentials.
    expect(registration.status(), 'Disposable test user registration').toBe(201);
    const account: { token: string } = await registration.json();
    expect(typeof account.token).toBe('string');
    expect(account.token.length).toBeGreaterThan(0);
    const contacts = new ContactsClient(request, account.token);

    try {
      await use(contacts);
    } finally {
      const errors: string[] = [];
      try {
        const list = await contacts.list();
        expect(list.status(), 'Cleanup contact listing').toBe(200);
        const items: Array<{ _id: string }> = await list.json();
        expect(Array.isArray(items)).toBe(true);
        for (const item of items) {
          const removed = await contacts.delete(item._id);
          expect(removed.status(), 'Cleanup contact deletion').toBe(200);
        }
      } catch {
        errors.push('Could not remove all contacts belonging to the disposable account.');
      }
      // Attempt user deletion even if contact cleanup fails.
      try {
        const removed = await request.delete('/users/me', {
          headers: { Authorization: `Bearer ${account.token}` },
        });
        expect(removed.status(), 'Cleanup disposable account deletion').toBe(200);
      } catch {
        errors.push('Could not remove the disposable account.');
      }
      if (errors.length) {
        await testInfo.attach('cleanup-error', { body: errors.join('\n'), contentType: 'text/plain' });
        if (testInfo.status === testInfo.expectedStatus) throw new Error(errors.join(' '));
      }
    }
  },
});
export { expect };
