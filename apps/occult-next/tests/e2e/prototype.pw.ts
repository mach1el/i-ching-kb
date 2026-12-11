import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

test('real charts, school switch, inspector, themes and PNG export', async ({ page }, testInfo) => {
 await page.goto('/');
 await expect(page.getByRole('heading', {level:1})).toContainText('câu chuyện');
 await page.getByRole('link',{name:'Khám phá lá số'}).click();
 await page.getByRole('button',{name:'Lập lá số'}).click();
 await expect(page.locator('.palace')).toHaveCount(12);
 await page.screenshot({path:testInfo.outputPath('desktop-chart.png'),fullPage:true,animations:'disabled'});
 await page.locator('.palace').first().click();
 await expect(page.locator('.inspector .inspector-content')).toBeVisible();
 await page.getByLabel('Trường phái').selectOption('trung-chau');
 await page.getByRole('button',{name:'Cập nhật lá số'}).click();
 await expect(page.locator('.chart-center')).toContainText('Trung Châu');
 await page.getByLabel('Giao diện', {exact:true}).selectOption('dark');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByRole('button',{name:'Lập lá số'}).click();
 const downloadPromise=page.waitForEvent('download');
 await page.getByRole('button',{name:'PNG'}).click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe('la-so-tu-vi.png');
 const bytes = await readFile((await download.path())!);
 expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
 expect(bytes.readUInt32BE(16)).toBeGreaterThan(500);
 expect(bytes.readUInt32BE(20)).toBeGreaterThan(500);
 expect(bytes.length).toBeGreaterThan(10000);
});

test('mobile chart and inspector have no page overflow', async ({page}, testInfo) => {
 await page.setViewportSize({width:390,height:844});
 await page.goto('/tu-vi');
 await page.getByRole('button',{name:'Lập lá số'}).click();
 await expect(page.locator('.palace')).toHaveCount(12);
 await page.locator('.palace').first().click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('mobile-inspector.png'),fullPage:true,animations:'disabled'});
 await page.getByRole('button',{name:'Đóng'}).click();
 await page.getByRole('button',{name:'Đọc từng cung'}).click();
 await expect(page.locator('.reading-list button')).toHaveCount(12);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('homepage automated accessibility smoke', async ({page}) => {
 await page.goto('/');
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(result.violations.map(v=>`${v.id}: ${v.description}`)).toEqual([]);
});

test('system appearance follows OS changes and handles storage errors', async ({page}) => {
 await page.emulateMedia({colorScheme:'light'});
 await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', {get(){throw new Error('disabled')}}); });
 await page.goto('/');
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.emulateMedia({colorScheme:'dark'});
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByRole('combobox',{name:'Giao diện'}).selectOption('light');
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('chart accessibility smoke', async ({page}) => {
 await page.goto('/tu-vi');
 await page.getByRole('button',{name:'Lập lá số'}).click();
 await expect(page.locator('.palace')).toHaveCount(12);
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(result.violations.map(v=>`${v.id}: ${v.description}`)).toEqual([]);
});
