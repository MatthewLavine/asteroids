import { test, expect } from '@playwright/test';

test('renders game canvas without runtime or console errors', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];

  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // Avoid external analytics requests in CI
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1:4173')) {
      return route.continue();
    }
    return route.fulfill({ status: 204, body: '' });
  });

  await page.goto('/');
  await expect(page).toHaveTitle(/Asteroids/i);
  const canvas = page.locator('#gameCanvas');
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  expect(box && box.width > 0 && box.height > 0).toBe(true);

  expect(pageErrors, `pageerror(s): ${pageErrors.join('; ')}`).toEqual([]);
  expect(consoleErrors, `console.error(s): ${consoleErrors.join('; ')}`).toEqual([]);
});
