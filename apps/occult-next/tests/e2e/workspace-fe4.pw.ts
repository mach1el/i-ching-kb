import { expect, test } from '@playwright/test';

test('keeps the generated chart separate from draft and restores both on navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByLabel('Trường phái').selectOption('nam-phai');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.chart-metadata').first()).toContainText('Nam Phái');
  await page.getByLabel('Trường phái').selectOption('trung-chau');
  await expect(page.getByText('Hồ sơ đã thay đổi nhưng chưa áp dụng.', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: /Trang chủ/ }).first().click();
  await page.getByRole('link', { name: 'Tử Vi', exact: true }).first().click();
  await expect(page.getByLabel('Trường phái')).toHaveValue('trung-chau');
  await expect(page.locator('.chart-metadata').first()).toContainText('Nam Phái');
  await expect(page.getByText('Hồ sơ đã thay đổi nhưng chưa áp dụng.', { exact: false })).toBeVisible();
});

test('navigates annual years and exposes authoritative related palaces', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tu-vi');
  await page.getByLabel('Năm xem').fill('2026');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await page.getByRole('button', { name: 'Năm sau' }).click();
  await expect(page.getByText(/Năm 2027 ·/).first()).toBeVisible();
  await page.getByRole('button', { name: /Tam phương tứ chính/ }).click();
  await expect(page.locator('.palace.related')).toHaveCount(3);
  await expect(page.getByText(/Xung chiếu:/)).toBeVisible();
});

for (const school of ['nam-phai', 'trung-chau']) {
  test(`loads released analysis for ${school} and clears it on annual-year changes`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/tu-vi');
    await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
    await page.getByLabel('Trường phái').selectOption(school);
    await page.getByRole('button', { name: 'Lập lá số' }).click();
    const annual = page.getByRole('button', { name: 'Xem sáu trục năm' });
    await expect(annual).toBeEnabled();
    await annual.click();
    await expect(page.getByRole('region', { name: 'Sáu trục năm' })).toContainText(school === 'nam-phai' ? '0.11.0' : '0.2.0');
    await page.getByRole('button', { name: 'Năm sau' }).click();
    await expect(page.getByRole('region', { name: 'Sáu trục năm' })).toHaveCount(0);
  });
}
