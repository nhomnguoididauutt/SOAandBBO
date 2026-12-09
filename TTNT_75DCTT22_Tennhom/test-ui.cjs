const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('../.qa/node_modules/playwright'));}
fs.mkdirSync(path.join(__dirname,'kiem-tra'),{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file:///'+path.join(__dirname,'index.html').replaceAll('\\','/'));
 await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.evaluate(()=>mode),'menu');assert.equal(await page.evaluate(()=>engine),null);assert.ok(await page.locator('#emptyState').isVisible());await page.screenshot({path:path.join(__dirname,'kiem-tra','trang-bat-dau.png'),fullPage:true});await page.locator('#start').click();
 assert.equal(await page.locator('.settings').getAttribute('open'),null);assert.deepEqual(await page.evaluate(()=>engine.population.map(a=>a.v.length)),[3,3,3,3]);assert.equal(await page.evaluate(()=>engine.problem.dimensions),3);
 await page.screenshot({path:path.join(__dirname,'kiem-tra','don-gian-desktop.png'),fullPage:true});
 await page.evaluate(()=>{$('speed').value=10;window.expected=new BBO.Engine(problem(),config());expected.step();});
 for(let i=0;i<4;i++){await page.locator('#next').click();await page.waitForFunction(()=>!busy);}
 assert.equal(await page.evaluate(()=>engine.generation),1);
 assert.ok(await page.evaluate(()=>JSON.stringify(engine.population)===JSON.stringify(expected.population)),'Minh họa rút gọn vẫn tính đúng toàn bộ sự kiện BBO');
 await page.screenshot({path:path.join(__dirname,'kiem-tra','don-gian-sau-mot-vong.png'),fullPage:true});
 await page.locator('#play').click();await page.waitForTimeout(100);await page.locator('#reset').click();await page.waitForTimeout(300);
 assert.deepEqual(await page.evaluate(()=>[engine,busy,running]),[null,false,false]);
 await page.locator('.settings>summary').click();await page.locator('#technical').check();assert.ok(await page.locator('#step').isVisible());
 assert.equal(await page.locator('#n').inputValue(),'4');assert.ok(await page.locator('#n').getAttribute('readonly')!==null);await page.locator('#start').click();assert.equal(await page.evaluate(()=>engine.population.length),4);
 await page.locator('#generations').fill('100');await page.locator('#generations').dispatchEvent('change');await page.locator('#start').click();
 await page.locator('.more:not(.settings)>summary').click();await page.locator('#compare').click();await page.waitForFunction(()=>!$('compare').disabled);assert.equal(await page.locator('#results tr').count(),4);
 const dp=page.waitForEvent('download');await page.locator('#png').click();await (await dp).saveAs(path.join(__dirname,'kiem-tra','don-gian-xuat.png'));
 await page.locator('.settings>summary').click();await page.locator('.more:not(.settings)>summary').click();
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({colorScheme:'dark'});await page.screenshot({path:path.join(__dirname,'kiem-tra','don-gian-mobile-toi.png'),fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.equal(await page.locator('#benchmarkMode').count(),0);
 assert.deepEqual(errors,[]);await browser.close();console.log('Đạt: mặc định đơn giản; 4 bước khớp BBO đầy đủ; hủy hoạt hình; tùy chọn nâng cao; 30 lần đối chứng; xuất PNG; mobile tối; chỉ có thực đơn.');
})().catch(e=>{console.error(e);process.exit(1);});
