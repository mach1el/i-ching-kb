/** Local lab interaction timings; these include automation, scrolling, computation and paint. */
import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

const url = process.argv[2];
const output = process.argv[3];
if (!url || !output) throw new Error('usage: benchmark-analysis.mjs <base-url> <output.json>');
const browser = await chromium.launch({ executablePath: process.env.AVO_CHROME_PATH || undefined, args: ['--no-sandbox'] });
const runs = Number(process.env.RUNS ?? 7);
const raw = [];
for (let i = 0; i < runs; i++) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(`${url}/tu-vi`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Lập lá số' }).and(page.locator(':enabled')).click();
  await page.locator('.chart-grid .palace').first().waitFor();
  const timings = {};
  const resources = {};
  async function measure(name, action) {
    const started = performance.now();
    await action();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    timings[name] = +(performance.now() - started).toFixed(1);
  }
  const modules = [
    ['palace', 'Xem tổng quan cung', 'Tổng quan cung thử nghiệm'],
    ['annual', 'Xem sáu trục năm', 'Sáu trục năm'],
    ['major', 'Xem Đại Vận', 'Đại Vận'],
    ['monthly', 'Xem Lưu Nguyệt', 'Lưu Nguyệt'],
  ];
  for (const [key, button, region] of modules) {
    const before = await page.evaluate(() => performance.getEntriesByType('resource').length);
    await measure(`${key}FirstVisibleMs`, async () => {
      await page.getByRole('button', { name: button, exact: true }).click();
      const panel = page.getByRole('region', { name: region, exact: true });
      await panel.waitFor({ state: 'visible' });
      if (key === 'major' || key === 'monthly') await panel.locator('.timeline button').first().waitFor();
    });
    resources[key] = await page.evaluate(start => performance.getEntriesByType('resource').slice(start).map(entry => ({ name: new URL(entry.name).pathname, transferBytes: entry.transferSize })), before);
    if (key === 'major' || key === 'monthly') {
      const panel = page.getByRole('region', { name: region, exact: true });
      await measure(`${key}SelectionMs`, async () => { await panel.locator('.timeline button').first().click(); });
    }
  }
  await measure('cachedMajorSwitchMs', async () => { await page.getByRole('button', { name: 'Xem Đại Vận', exact: true }).click(); await page.getByRole('region', { name: 'Đại Vận', exact: true }).waitFor({ state: 'visible' }); });
  await measure('yearChangeMs', async () => { await page.getByRole('button', { name: 'Năm sau', exact: true }).click(); });
  timings.resourceBytes = await page.evaluate(() => performance.getEntriesByType('resource').reduce((sum, entry) => sum + entry.transferSize, 0));
  raw.push({ ...timings, resources });
  console.log(`analysis sample ${i + 1}/${runs}`);
  await context.close();
}
await browser.close();
const keys = Object.keys(raw[0]).filter(key => key !== 'resources');
const medians = Object.fromEntries(keys.map(key => {
  const sorted = raw.map(row => row[key]).sort((a, b) => a - b);
  return [key, sorted[Math.floor(sorted.length / 2)]];
}));
await writeFile(output, JSON.stringify({ note: '4x CPU, loopback Vite preview, uncompressed. End-to-end visible interaction times, not separate engine computation or field INP.', runs, medians, raw }, null, 2) + '\n');
console.table(medians);
