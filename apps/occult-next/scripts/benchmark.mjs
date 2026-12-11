import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
const options = {headless:true};
if (process.env.AVO_CHROME_PATH) options.executablePath=process.env.AVO_CHROME_PATH;
options.args=['--no-sandbox'];
const browser=await chromium.launch(options);
const results={ note:'Lab only: five cold homepage visits, mobile 390x844, 4x CPU, no network throttle, separate Python static servers and clean contexts. Feature sets differ; not field INP or a migration decision.', browser:browser.version(), runs:{} };
for (const [name,url] of Object.entries({react:'http://127.0.0.1:5177/',svelte:'http://127.0.0.1:5178/'})) {
 results.runs[name]=[];
 for(let i=0;i<5;i++) {
  const context=await browser.newContext({viewport:{width:390,height:844}}); const page=await context.newPage(); const cdp=await context.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.addInitScript(()=>{window.__measure={lcp:0,cls:0};new PerformanceObserver(list=>{for(const e of list.getEntries())window.__measure.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__measure.cls+=e.value}).observe({type:'layout-shift',buffered:true});});
  await page.goto(url,{waitUntil:'networkidle'}); await page.waitForTimeout(1000);
  results.runs[name].push(await page.evaluate(()=>({lcp:window.__measure.lcp,cls:window.__measure.cls,requests:performance.getEntriesByType('resource').length,transferBytes:performance.getEntriesByType('resource').reduce((sum,e)=>sum+e.transferSize,0)})));
  await context.close();
 }
}
for (const name of Object.keys(results.runs)) {const v=results.runs[name]; results.runs[name+'_median']={};for(const key of ['lcp','cls','requests','transferBytes'])results.runs[name+'_median'][key]=v.map(r=>r[key]).sort((a,b)=>a-b)[2];}
await browser.close();const output=JSON.stringify(results,null,2);console.log(output);await writeFile(process.argv[2]??'/tmp/avo-fe-benchmark.json',output+'\n');
