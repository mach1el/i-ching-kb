/**
 * Lab benchmark for matched production builds. Not field Core Web Vitals and not INP.
 *
 *   node scripts/benchmark.mjs out.json fe1=http://127.0.0.1:5181 fe2=http://127.0.0.1:5182
 *
 * Builds are visited round-robin so machine drift spreads evenly across them.
 * RUNS (default 7), CPU_RATE (default 4) and TRACE_DIR (Chromium traces of the
 * first run) are environment variables.
 */
import { chromium } from '@playwright/test';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const [outFile, ...pairs] = process.argv.slice(2);
if (!outFile || !pairs.length) throw new Error('usage: benchmark.mjs <out.json> label=url [label=url…]');
const builds = pairs.map((pair) => { const at = pair.indexOf('='); return [pair.slice(0, at), pair.slice(at + 1)]; });
const runs = Number(process.env.RUNS ?? 7);
const rate = Number(process.env.CPU_RATE ?? 4);
const traceDir = process.env.TRACE_DIR;
if (traceDir) await mkdir(traceDir, { recursive: true });

const browser = await chromium.launch({ args: ['--no-sandbox'], executablePath: process.env.AVO_CHROME_PATH || undefined });

const observers = () => {
  window.__m = { lcp: 0, cls: 0, longTasks: [], downloads: 0 };
  // Exports finish when the app clicks its temporary download link.
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function (...args) { if (this.download) window.__m.downloads++; return click.apply(this, args); };
  const watch = (type, handle) => new PerformanceObserver((list) => list.getEntries().forEach(handle)).observe({ type, buffered: true });
  watch('largest-contentful-paint', (e) => { window.__m.lcp = e.startTime; });
  watch('layout-shift', (e) => { if (!e.hadRecentInput) window.__m.cls += e.value; });
  watch('longtask', (e) => { window.__m.longTasks.push([e.startTime, e.duration]); });
};

async function open(viewport) {
  const context = await browser.newContext({ viewport, colorScheme: 'light', acceptDownloads: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await page.addInitScript(observers);
  return { context, page };
}

/** Time from a DOM action until `done` holds and the following frame has been produced. */
function timed(page, action, done) {
  return page.evaluate(async ([action, done]) => {
    const settled = new Function(`return (${done})`);
    const mark = window.__m.longTasks.length;
    const start = performance.now();
    new Function(action)();
    while (!settled()) await new Promise((resolve) => requestAnimationFrame(resolve));
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
    const ms = performance.now() - start;
    await new Promise((resolve) => setTimeout(resolve, 100));
    const blocking = window.__m.longTasks.slice(mark).reduce((sum, [, d]) => sum + Math.max(0, d - 50), 0);
    return { ms, blocking };
  }, [action, done]);
}

const buttonByText = (text) => `[...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(${JSON.stringify(text)}))`;

async function homepage(url) {
  const { context, page } = await open({ width: 390, height: 844 });
  await page.goto(`${url}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const cold = await page.evaluate(() => {
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0;
    const resources = performance.getEntriesByType('resource');
    return {
      lcp: window.__m.lcp,
      cls: window.__m.cls,
      tbt: window.__m.longTasks.filter(([s]) => s >= fcp).reduce((sum, [, d]) => sum + Math.max(0, d - 50), 0),
      requests: resources.length,
      transferBytes: resources.reduce((sum, e) => sum + e.transferSize, 0),
    };
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  cold.warmLcp = await page.evaluate(() => window.__m.lcp);
  const nav = await timed(page, `document.querySelector('a[href="/tu-vi"]').click()`, `[...document.querySelectorAll('button')].some((b) => /Lập lá số/.test(b.textContent) && !b.disabled)`);
  cold.navToChartRoute = nav.ms;
  await context.close();
  return cold;
}

async function interactions(url, trace) {
  const { context, page } = await open({ width: 1440, height: 900 });
  await page.goto(`${url}/tu-vi`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Lập lá số' }).and(page.locator(':enabled')).waitFor();
  if (trace) await browser.startTracing(page, { path: trace, categories: ['devtools.timeline', 'v8.execute', 'blink.user_timing', 'disabled-by-default-devtools.timeline', 'disabled-by-default-v8.cpu_profiler'] });
  const out = {};
  out.chart = await timed(page, `${buttonByText('Lập lá số')}.click()`, `document.querySelectorAll('.chart-grid .palace').length === 12`);
  out.chartAgain = await timed(page, `${buttonByText('Cập nhật lá số')}.click()`, `document.querySelectorAll('.chart-grid .palace').length === 12`);
  out.selection = await timed(page, `document.querySelectorAll('.chart-grid .palace')[3].click()`, `document.querySelectorAll('.chart-grid .palace')[3].getAttribute('aria-pressed') === 'true'`);
  out.theme = await timed(page, `const s = document.querySelector('select[aria-label="Giao diện"]'); s.value = 'dark'; s.dispatchEvent(new Event('change', { bubbles: true }));`, `document.documentElement.dataset.theme === 'dark'`);
  for (const [index, key] of ['export', 'exportAgain'].entries()) {
    const download = page.waitForEvent('download', { timeout: 120000 });
    const [file, result] = await Promise.all([download, timed(page, `${buttonByText('PNG')}.click()`, `window.__m.downloads === ${index + 1}`)]);
    await file.path();
    out[key] = result;
    await page.getByRole('button', { name: 'PNG' }).and(page.locator(':enabled')).waitFor();
  }
  if (trace) await browser.stopTracing();
  await context.close();
  return out;
}

const median = (values) => { const s = [...values].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const flatten = (row) => Object.fromEntries(Object.entries(row).flatMap(([k, v]) => typeof v === 'object' ? [[`${k}.ms`, v.ms], [`${k}.blocking`, v.blocking]] : [[k, v]]));

const raw = Object.fromEntries(builds.map(([label]) => [label, []]));
for (let i = 0; i < runs; i++) {
  for (const [label, url] of builds) {
    const home = await homepage(url);
    const chart = await interactions(url, traceDir && i === 0 ? join(traceDir, `${label}.json`) : null);
    raw[label].push(flatten({ ...home, ...chart }));
    process.stderr.write(`run ${i + 1}/${runs} ${label}\n`);
  }
}
const medians = Object.fromEntries(Object.entries(raw).map(([label, rows]) => [label, Object.fromEntries(Object.keys(rows[0]).map((k) => [k, Math.round(median(rows.map((r) => r[k])) * 1000) / 1000]))]));
const output = {
  note: 'Lab only. Playwright Chromium, CPU throttled, loopback gzip server, no network throttle. Not INP and not field data.',
  browser: browser.version(), cpuRate: rate, runs, medians, raw,
};
await browser.close();
await writeFile(outFile, `${JSON.stringify(output, null, 2)}\n`);
console.table(medians);
