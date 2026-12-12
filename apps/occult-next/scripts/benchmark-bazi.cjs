const { chromium } = require('@playwright/test');
const fs = require('fs');
const base = process.env.BENCHMARK_BASE || 'http://127.0.0.1:5182';
const out = process.argv[2] || 'bazi-benchmark.json';
(async () => {
 const browser = await chromium.launch({executablePath:process.env.AVO_CHROME_PATH || undefined,args:['--no-sandbox']}); const raw={legacy:[],native:[]};
 for(let i=0;i<7;i++) for(const mode of ['legacy','native']) {
  const context=await browser.newContext({viewport:{width:1440,height:900},colorScheme:'light',acceptDownloads:true}); const page=await context.newPage(); const cdp=await context.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.addInitScript(()=>{window.__long=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__long.push(e.duration))).observe({type:'longtask',buffered:true});});
  const start=Date.now(); await page.goto(base+'/'+(mode==='legacy'?'legacy/bat-tu':'bat-tu'),{waitUntil:'networkidle'});
  if(mode==='legacy') await page.locator('[data-testid=bazi-calendar-header]').waitFor(); else await page.getByRole('button',{name:'Lập lá số',exact:true}).waitFor();
  const row={coldReadyMs:Date.now()-start};
  if(mode==='native') {
   let t=Date.now(); await page.getByRole('button',{name:'Lập lá số',exact:true}).click(); await page.getByRole('region',{name:'Tứ Trụ',exact:true}).waitFor(); row.firstChartMs=Date.now()-t;
   t=Date.now(); await page.getByRole('button',{name:'Cập nhật lá số',exact:true}).click(); await page.getByRole('region',{name:'Tứ Trụ',exact:true}).waitFor(); row.regenerateMs=Date.now()-t;
   t=Date.now(); await page.getByRole('button',{name:/Trụ Tháng/}).click(); await page.getByLabel('Chi tiết trụ').getByText('Trụ Tháng',{exact:false}).first().waitFor(); row.pillarSelectionMs=Date.now()-t;
   t=Date.now(); await page.getByRole('region',{name:'Đại Vận Bát Tự'}).locator('.bazi-timeline button').first().click(); row.luckSelectionMs=Date.now()-t;
   t=Date.now(); await page.getByRole('combobox',{name:'Chọn năm'}).selectOption({index:2}); row.annualSelectionMs=Date.now()-t;
   t=Date.now(); await page.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption('dark'); row.themeMs=Date.now()-t;
   for(const [name,key] of [['TXT','txtMs'],['PNG','pngMs']]) {t=Date.now(); const pending=page.waitForEvent('download'); await page.getByRole('button',{name,exact:true}).click(); await (await pending).path(); row[key]=Date.now()-t;}
  }
  row.longTasks=await page.evaluate(()=>window.__long); row.resources=await page.evaluate(()=>performance.getEntriesByType('resource').filter(x=>/\.(js|css)(\?|$)/.test(x.name)).map(x=>({name:new URL(x.name).pathname,transfer:x.transferSize,decoded:x.decodedBodySize})));
  let warmStart=Date.now(); await page.goto(base+'/'+(mode==='legacy'?'legacy/bat-tu':'bat-tu'),{waitUntil:'networkidle'}); row.warmReloadMs=Date.now()-warmStart;
  raw[mode].push(row); console.error(`bazi ${i+1}/7 ${mode}`); await context.close();
 }
 await browser.close(); fs.writeFileSync(out,JSON.stringify({note:'Lab: 4x CPU throttling, production image, loopback; wall-clock browser operations; coldReady workloads differ because React generates on load and native awaits explicit generation.',raw},null,2));
})().catch(e=>{console.error(e);process.exit(1)});
