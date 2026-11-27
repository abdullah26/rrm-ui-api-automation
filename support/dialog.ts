import { type Page, type Dialog } from '@playwright/test';

export interface AlertResult { type: string; message: string }

export async function captureAlert(
  page: Page,
  trigger: () => Promise<void>,
): Promise<AlertResult> {
  const result = page.waitForEvent('dialog', { timeout: 10_000 });
  const accept = (dialog: Dialog) => dialog.accept();
  page.once('dialog', accept);
  try {
    // Observe both promises immediately: missing alerts and failed clicks must fail.
    const [dialog] = await Promise.all([result, trigger()]);
    return { type: dialog.type(), message: dialog.message() };
  } finally {
    page.off('dialog', accept);
  }
}
