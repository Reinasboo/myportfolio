import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.loader')).toHaveClass(/is-done/, { timeout: 20000 });
});

test('the entrance presents the headline and the way in', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Products are more');
  await expect(page.getByRole('button', { name: /Explore the museum/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Skip the experience/ })).toBeVisible();
});

test('every featured exhibit opens, pages, and closes with Escape restoring focus', async ({ page }) => {
  const card = page.locator('#work .card').first();
  await card.scrollIntoViewIfNeeded();
  await card.focus();
  await card.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { level: 2 })).toHaveText('Catalyst');
  await expect(dialog.getByRole('link', { name: /View source/ })).toHaveAttribute('href', /github\.com\/Reinasboo\/catalyst/);
  await dialog.getByRole('button', { name: /Next exhibit/ }).click();
  await expect(dialog.getByRole('heading', { level: 2 })).toHaveText('Sophia');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(card).toBeFocused();
});

test('archive projects open in the same dialog', async ({ page }) => {
  await page.locator('#archive button', { hasText: 'HolderProof' }).click();
  await expect(page.getByRole('dialog').getByRole('heading', { level: 2 })).toHaveText('HolderProof');
});

test('contact links are present', async ({ page }) => {
  await expect(page.locator('#contact a[href^="mailto:"]')).toHaveCount(1);
  await expect(page.locator('#contact a[href="https://github.com/Reinasboo"]')).toHaveCount(1);
});

test('no horizontal overflow', async ({ page }) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('reduced motion still renders the content', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#exhibit-1 h2')).toHaveText('Catalyst');
  await context.close();
});
