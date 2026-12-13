import { expect, test } from '@playwright/test';

test('keyboard search opens the selected book and survives a direct visit', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto('/');
  expect(
    await page.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => r.name.includes('/pagefind/')),
    ),
  ).toBe(false);
  await page.keyboard.press('Control+k');
  const query = page.getByRole('searchbox');
  await expect(query).toBeFocused();
  await query.fill('Hoàng Tử Bé');
  const result = page.locator('#search-results a[href="/books/#hoang-tu-be"]');
  await expect(result).toContainText('Hoàng Tử Bé');
  await result.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#hoang-tu-be')).toHaveAttribute('open', '');
  await page.reload();
  await expect(page.locator('#hoang-tu-be')).toHaveAttribute('open', '');
  await page.keyboard.press('Meta+k');
  await query.fill('passkeys');
  await expect(
    page.locator('#search-results a[href="/blog/passkeys-mobile-banking/"]'),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(errors).toEqual([]);
});

test('theme preference persists and the section menu supports keyboard navigation', async ({
  page,
}, info) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/blog/passkeys-mobile-banking/');
  const theme = page.getByRole('button', { name: 'Choose theme' });
  await theme.click();
  await page.getByRole('radio', { name: 'Light' }).check();
  await page.reload();
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
  await theme.click();
  await page.getByRole('radio', { name: 'System' }).check();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(17, 17, 16)');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 249)');
  const open = page.getByRole('button', { name: 'Open table of contents' });
  const close = page.getByRole('button', { name: 'Close table of contents' });
  if (Number(info.project.name) < 1200) await open.click();
  await close.click();
  await page.reload();
  await expect(open).toBeVisible();
  await open.focus();
  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await open.click();
  const link = page.locator('.toc-panel a').nth(2);
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(link).toHaveAttribute('aria-current', 'location');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
