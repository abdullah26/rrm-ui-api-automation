import { test, expect, contactData } from '../../support/api-fixtures';

test('API-01: create, read, replace and delete a contact', async ({ contacts }) => {
  let id = '';
  await test.step('Create a contact and verify its fields and generated ID', async () => {
    const response = await contacts.create(contactData);
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body).toMatchObject(contactData);
    expect(body._id).toMatch(/^[a-f0-9]{24}$/);
    id = body._id;
  });
  await test.step('Read the saved contact and find it in the list', async () => {
    const response = await contacts.get(id);
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ ...contactData, _id: id });
    const list = await contacts.list();
    expect(list.status()).toBe(200);
    expect(await list.json()).toEqual([expect.objectContaining({ _id: id, ...contactData })]);
  });
  await test.step('Replace contact details and verify persistence with another GET', async () => {
    const replacement = { ...contactData, firstName: 'Updated', city: 'Brandon' };
    const response = await contacts.replace(id, replacement);
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ ...replacement, _id: id });
    const saved = await contacts.get(id);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ ...replacement, _id: id });
  });
  await test.step('Delete and verify absence through detail and list reads', async () => {
    const response = await contacts.delete(id);
    expect(response.status()).toBe(200);
    expect(await response.text()).toBe('Contact deleted');
    expect((await contacts.get(id)).status()).toBe(404);
    const list = await contacts.list();
    expect(list.status()).toBe(200);
    expect(await list.json()).toEqual([]);
  });
});

test('API-02: partial update preserves fields that were not changed', async ({ contacts }) => {
  const created = await contacts.create(contactData);
  expect(created.status()).toBe(201);
  const { _id: id } = await created.json();
  await test.step('Change only the first name with PATCH', async () => {
    const response = await contacts.update(id, { firstName: 'Patched' });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ ...contactData, firstName: 'Patched', _id: id });
  });
  await test.step('Read again to check persistence and unchanged values', async () => {
    const response = await contacts.get(id);
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ ...contactData, firstName: 'Patched', _id: id });
  });
});

test('API-03: missing required last name is rejected without creating a contact', async ({ contacts }) => {
  await test.step('Submit invalid data and verify the validation response', async () => {
    const response = await contacts.create({ ...contactData, lastName: '' });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.errors.lastName.kind).toBe('required');
  });
  await test.step('Verify rejected data was not saved', async () => {
    const response = await contacts.list();
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});

test('API-04: unauthenticated reads are rejected and do not alter saved contacts', async ({ contacts, request }) => {
  const created = await contacts.create(contactData);
  expect(created.status()).toBe(201);
  const { _id: id } = await created.json();
  await test.step('Attempt list and detail reads without a bearer token', async () => {
    expect((await request.get('/contacts')).status()).toBe(401);
    expect((await request.get(`/contacts/${id}`)).status()).toBe(401);
  });
  await test.step('Verify the owner can still read the unchanged contact', async () => {
    const response = await contacts.get(id);
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ ...contactData, _id: id });
  });
});
