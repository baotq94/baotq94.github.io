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
  await page.mouse.click(3, 3);
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.keyboard.press('Control+k');
  await query.fill('aaaa');
  await expect(query).toHaveAttribute('type', 'text');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button')).toHaveCount(1);
  await dialog.getByRole('button', { name: 'Close search' }).click();
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Control+k');
  await expect(query).toHaveValue('');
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
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/blog/passkeys-mobile-banking/');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 249)');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.reload();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(17, 17, 16)');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 249)');
  const open = page.getByRole('button', { name: 'Open table of contents' });
  const close = page.getByRole('button', { name: 'Close table of contents' });
  await expect(page.getByRole('dialog')).toBeHidden();
  await open.click();
  await expect(page.getByRole('dialog')).toHaveCSS('left', '0px');
  await close.click();
  await expect(open).toBeFocused();
  await open.focus();
  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await open.click();
  const link = page.locator('.toc-panel a').nth(2);
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/#/);
  await open.click();
  await expect(link).toHaveAttribute('aria-current', 'location');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('wheel scrolling beside the drawer follows the viewport mode', async ({ page }) => {
  await page.goto('/blog/passkeys-mobile-banking/');
  await page.getByRole('button', { name: 'Open table of contents' }).click();
  const wide = page.viewportSize()!.width >= 1024;
  const dialog = page.getByRole('dialog');
  expect(await dialog.evaluate((el) => el.matches(':modal'))).toBe(!wide);
  await expect(page.locator('html')).toHaveCSS('overflow', wide ? 'visible' : 'hidden');
  await page.mouse.move(page.viewportSize()!.width - 12, 380);
  await page.mouse.wheel(0, 640);
  if (wide) await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  else expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});
