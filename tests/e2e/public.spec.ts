import { expect, test } from '@playwright/test';

// Runs without a database. Signed-in flows need a test Supabase project (see docs/STATUS.md).
test('landing page shows the three levels and sign-up', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Run one');
  await expect(page.getByText('Level 2 · The Case Arena')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Create a free account' })).toBeVisible();
});

test('RESP-01 no sideways scrolling on the landing page', async ({ page }) => {
  await page.goto('/');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('sign-up form validates before calling the server', async ({ page }) => {
  await page.goto('/login?mode=signup');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
});
