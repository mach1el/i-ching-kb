/** Lab timings only: both servers must serve production builds with the same synthetic default profile. */
import { chromium } from 'playwright';
import { performance } from 'node:perf_hooks';
import { writeFile } from 'node:fs/promises';
const options={headless:true,args:['--no-sandbox']};
if (process.env.AVO_CHROME_PATH) options.executablePath=process.env.AVO_CHROME_PATH;
const browser=await chromium.launch(options);
const output={browser:browser.version(),description:'Five cold contexts per build; 1440x900; CPU 4x; no network throttle; Playwright action-to-observable timings are not INP.',runs:{fe1:[],fe2:[]}};
for(let i=0;i<5;i++) for(const [name,port] of [['fe1',5182],['fe2',5183]]) {
 const ctx=await browser.newContext({viewport:{width:1440,height:900},colorScheme:'light'}); const page=await ctx.newPage();const cdp=await ctx.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await page.goto(`http://127.0.0.1:${port}/tu-vi`,{waitUntil:'networkidle'});let t=performance.now();
 await page.getByRole('button',{name:'Lập lá số'}).click();await page.locator('.palace').first().waitFor();const chart=performance.now()-t;
 t=performance.now();await page.locator('.palace').first().click();await page.locator('.palace').first().getAttribute('aria-pressed');const selection=performance.now()-t;
 t=performance.now();await page.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption('dark');await page.locator('html[data-theme="dark"]').waitFor();const theme=performance.now()-t;
 t=performance.now();const pending=page.waitForEvent('download');await page.getByRole('button',{name:'PNG'}).click();const file=await pending;const bytes=await file.createReadStream();for await(const _chunk of bytes){}const exportMs=performance.now()-t;
 output.runs[name].push({chart,selection,theme,exportMs});await ctx.close();
}
for(const name of ['fe1','fe2']) {output.runs[name+'_median']={};for(const k of ['chart','selection','theme','exportMs']) output.runs[name+'_median'][k]=output.runs[name].map(r=>r[k]).sort((a,b)=>a-b)[2];}
await browser.close();const json=JSON.stringify(output,null,2);await writeFile(process.argv[2]??'/tmp/avo-fe2-interactions.json',json+'\n');console.log(json);
