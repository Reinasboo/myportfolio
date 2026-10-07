import { test, expect } from '@playwright/test';
import { allProjects, projects } from '../lib/projects';

test('exploration, source links, dialog navigation and keyboard return', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ideas into systems.' })).toBeVisible();
  expect(await page.evaluate(() => Math.abs(window.visualViewport!.width - document.documentElement.clientWidth) < 2)).toBeTruthy();
  await page.getByRole('button', { name: 'Explore the work' }).click();
  await page.getByRole('button', { name: /01 OPEN-SOURCE INTELLIGENCE Catalyst/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Catalyst', exact: true })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'View source' })).toHaveAttribute('href', 'https://github.com/Reinasboo/catalyst');
  await dialog.getByRole('button', { name: 'Next system' }).click();
  await expect(dialog.getByRole('heading', { name: 'Sophia', exact: true })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Visit project' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('button', { name: /01 OPEN-SOURCE INTELLIGENCE Catalyst/ })).toBeFocused();
  await page.getByRole('button', { name: 'Index +' }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: /Make contact/ }).click();
  await expect(page.getByRole('heading', { name: 'Let’s build something.' })).toBeInViewport();
  await expect(page.getByRole('link', { name: 'Start a conversation' })).toHaveAttribute('href', 'https://x.com/sharpmetaa');
  await expect(page.getByRole('link', { name: 'Write an email' })).toHaveAttribute('href', 'mailto:spectrolite.praise@gmail.com');
  await expect(page.getByRole('button', { name: /Sound off/ })).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy();
});

test('all project destinations retain evidence and keyboard return when WebGL is unavailable', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
      if (kind === 'webgl' || kind === 'webgl2') return null;
      return Reflect.apply(original, this, [kind, ...args]);
    } as typeof original;
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ideas into systems.' })).toBeVisible();
  await expect(page.locator('.fallback-sculpture')).toHaveCount(1);
  await expect(page.locator('.project-row')).toHaveCount(projects.length);
  for (const project of allProjects) {
    const row = page.locator(project.featured ? '.project-row' : '.repository-row').filter({ has: page.locator('strong', { hasText: new RegExp(`^${project.title}$`) }) });
    await row.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: project.title, exact: true })).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'View source' })).toHaveAttribute('href', project.github);
    await expect(dialog.locator('.architecture li')).toHaveCount(project.architecture.length);
    await expect(dialog.locator('.implementation-evidence a')).toHaveCount(project.evidence.length);
    if (project.id === 'solana-stack') await expect(dialog.locator('.project-notes')).toContainText('no submitted bundle signature landed');
    await page.keyboard.press('Escape');
    await expect(row).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy();
  }
  await page.getByRole('button', { name: 'Index +' }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: /Product lab/ }).click();
  await expect(page.locator('.persistent-footer')).toContainText('EXPLORATION 03 / 06');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
});

test('no-JavaScript visitors retain project content and contact', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Praise Ajayi', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Catalyst', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start a conversation' })).toBeVisible();
  await context.close();
});
