import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const library = createRequire(import.meta.url).resolve('html-to-image/dist/html-to-image.js');
for (const appearance of ['dark', 'light']) {
  test(`Bát Tự PNG matches the complete reference render: ${appearance}`, async ({ page }) => {
    test.slow();
    await page.goto('/bat-tu'); await expect(page.getByRole('button', { name: 'Lập lá số', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
    await page.evaluate(() => new MutationObserver(() => { const holder = document.querySelector('.export-holder'); if (holder?.querySelector('.bazi-export')) (window as unknown as { holder: Node }).holder = holder.cloneNode(true); }).observe(document.body, { childList: true, subtree: true }));
    await page.getByRole('combobox', { name: 'Giao diện ảnh' }).selectOption(appearance);
    const pending = page.waitForEvent('download'); await page.getByRole('button', { name: 'PNG', exact: true }).click();
    const png = (await readFile((await (await pending).path())!)).toString('base64');
    await page.addScriptTag({ path: library });
    const result = await page.evaluate(async actual => {
      const holder = (window as unknown as { holder: HTMLElement }).holder; document.body.appendChild(holder);
      const frame = holder.querySelector<HTMLElement>('.bazi-export-frame')!; await document.fonts.ready;
      const render = (window as unknown as { htmlToImage: typeof import('html-to-image') }).htmlToImage;
      const reference = () => render.toCanvas(frame, { pixelRatio: 2, backgroundColor: getComputedStyle(frame).backgroundColor });
      let full = await reference(); let settled = false;
      for (let attempt = 0; attempt < 5; attempt++) { const next = await reference(); settled = next.toDataURL() === full.toDataURL(); full = next; if (settled) break; }
      const img = new Image(); img.src = `data:image/png;base64,${actual}`; await img.decode();
      const canvas = document.createElement('canvas'); canvas.width = img.naturalWidth; canvas.height = img.naturalHeight; canvas.getContext('2d')!.drawImage(img, 0, 0);
      const a = canvas.getContext('2d')!.getImageData(0,0,canvas.width,canvas.height).data; const b = full.getContext('2d')!.getImageData(0,0,full.width,full.height).data;
      let different = 0; for (let i=0; i<a.length; i+=4) if (a[i]!==b[i] || a[i+1]!==b[i+1] || a[i+2]!==b[i+2]) different++;
      holder.remove(); return { sameSize: canvas.width === full.width && canvas.height === full.height, settled, ratio: different / (a.length / 4) };
    }, png);
    expect(result.sameSize).toBe(true); expect(result.settled).toBe(true); expect(result.ratio).toBeLessThan(0.001);
  });
}
