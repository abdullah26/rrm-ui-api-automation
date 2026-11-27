import { type APIRequestContext, type APIResponse } from '@playwright/test';

export interface ContactInput {
  firstName: string;
  lastName: string;
  birthdate?: string;
  email?: string;
  phone?: string;
  street1?: string;
  street2?: string;
  city?: string;
  stateProvince?: string;
  postalCode?: string;
  country?: string;
}

export class ContactsClient {
  constructor(private readonly request: APIRequestContext, private readonly token: string) {}
  private get headers(): Record<string, string> {
    return { Authorization: `Bearer ${this.token}` };
  }
  create(contact: ContactInput): Promise<APIResponse> {
    return this.request.post('/contacts', { headers: this.headers, data: contact });
  }
  list(): Promise<APIResponse> {
    return this.request.get('/contacts', { headers: this.headers });
  }
  get(id: string): Promise<APIResponse> {
    return this.request.get(`/contacts/${id}`, { headers: this.headers });
  }
  replace(id: string, contact: ContactInput): Promise<APIResponse> {
    return this.request.put(`/contacts/${id}`, { headers: this.headers, data: contact });
  }
  update(id: string, changes: Partial<ContactInput>): Promise<APIResponse> {
    return this.request.patch(`/contacts/${id}`, { headers: this.headers, data: changes });
  }
  delete(id: string): Promise<APIResponse> {
    return this.request.delete(`/contacts/${id}`, { headers: this.headers });
  }
}
