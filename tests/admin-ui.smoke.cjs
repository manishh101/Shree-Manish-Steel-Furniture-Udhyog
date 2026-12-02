// Read-only browser review. API traffic uses fixtures; all API mutations return 409.
// Requires the dev server and Chromium. Optional: ADMIN_BASE_URL, ADMIN_BROWSER, ADMIN_REVIEW_ROUTES.
const fs=require('fs');
const puppeteer=require(process.cwd()+'/node_modules/puppeteer-core');
const out='/tmp/admin-ui-review';fs.mkdirSync(out,{recursive:true});
const fixtures=require('./fixtures/admin.cjs');
const routes=(process.env.ADMIN_REVIEW_ROUTES ? process.env.ADMIN_REVIEW_ROUTES.split(',') : ['dashboard','products','categories','inquiries','custom-orders','homepage','gallery','blogs','about','services','faq','contact','performance','seo','seo-settings','seo-tools','settings']);
let browser;
(async()=>{
 browser=await puppeteer.launch({executablePath:process.env.ADMIN_BROWSER || '/snap/bin/chromium',headless:true,args:['--no-sandbox','--disable-gpu'],timeout:30000});
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setRequestInterception(true);
 page.on('request',request=>{const url=new URL(request.url());if(url.pathname.startsWith('/api/')){const fixture=fixtures[url.pathname];return request.respond({status:request.method()==='GET'?200:409,contentType:'application/json',body:JSON.stringify(request.method()==='GET'?(fixture||{}):{error:'Read-only UI review'})});}return request.continue();});
 const results=[];
 for(const route of routes){
  await page.setViewport({width:1440,height:1000});
  await page.goto(`${process.env.ADMIN_BASE_URL || 'http://127.0.0.1:3000'}/admin/${route}`,{waitUntil:'networkidle2',timeout:60000});
  await page.waitForSelector('.admin-page-heading',{timeout:30000});
  const inspect=()=>page.evaluate(()=>({heading:document.querySelector('.admin-page-heading h1')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth+1,activeLinks:document.querySelectorAll('nav[aria-label="Main navigation"] [aria-current="page"]').length,unnamedButtons:[...document.querySelectorAll('main button')].filter(e=>e.getClientRects().length&&!e.innerText.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('title')).map(e=>e.outerHTML.slice(0,180)),unlabeledFields:[...document.querySelectorAll('main input, main select, main textarea')].filter(e=>e.getClientRects().length&&!['hidden','submit','button','checkbox','radio','file','color'].includes(e.type)&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.labels?.length).map(e=>({tag:e.tagName,placeholder:e.placeholder,name:e.name,html:e.outerHTML.slice(0,180)}))}));
  const desktop=await inspect();await page.screenshot({path:`${out}/${route}-desktop.png`,fullPage:true});
  const sections=await page.$$('.admin-tabs button');
  for(let index=0;index<sections.length;index++){const controls=await page.$$('.admin-tabs button');await controls[index].click();await new Promise(r=>setTimeout(r,80));const check=await inspect();if(check.overflow||check.unnamedButtons.length||check.unlabeledFields.length)results.push({route,tab:index,layout:'tab',...check});await page.setViewport({width:390,height:844});const narrow=await inspect();if(narrow.overflow||narrow.unnamedButtons.length||narrow.unlabeledFields.length)results.push({route,tab:index,layout:'mobile-tab',...narrow});await page.setViewport({width:1440,height:1000});}
  await page.setViewport({width:390,height:844});const mobile=await inspect();await page.screenshot({path:`${out}/${route}-mobile.png`,fullPage:true});results.push({route,desktop,mobile});
  const clickText = async text => { for (const button of await page.$$('main button')) { if (await button.evaluate((element, name) => element.getClientRects().length && element.textContent.trim() === name, text)) { await button.click(); return button; } } throw new Error(`Missing action: ${route}/${text}`); };
  const modalAction = { products: 'Add Product', categories: 'Add Category', gallery: 'Settings', 'custom-orders': 'View details' }[route];
  if (modalAction) {
    const launcher = await clickText(modalAction);
    await page.waitForSelector('[role="dialog"]');
    await new Promise(resolve => setTimeout(resolve, 400));
    const tabs = await page.$$('[role="dialog"] :is(.admin-tabs button,.product-detail-toggle)');
    for (let i=0;i<Math.max(1,tabs.length);i++) { if(tabs.length) await (await page.$$('[role="dialog"] :is(.admin-tabs button,.product-detail-toggle)'))[i].click(); const check=await inspect(); results.push({route,layout:'mobile-dialog',tab:i,...check}); }
    await page.screenshot({path:`${out}/${route}-dialog-mobile.png`,fullPage:true});
    await page.evaluate(() => { const dialog=document.querySelector('[role="dialog"]'); const items=[...dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')].filter(element=>element.getClientRects().length); items.at(-1)?.focus(); });
    await page.keyboard.press('Tab');
    const focusTrapped=await page.evaluate(()=>document.querySelector('[role="dialog"]').contains(document.activeElement));
    await page.keyboard.press('Escape'); await page.waitForSelector('[role="dialog"]',{hidden:true});
    const focusRestored=await launcher.evaluate(element=>element===document.activeElement);
    results.push({route,layout:'dialog-keyboard',focusTrapped,focusRestored});
  }
  if(route==='blogs'||route==='services') { await clickText(route==='blogs'?'Edit article':'Add Service'); await new Promise(resolve=>setTimeout(resolve,200)); const check=await inspect();results.push({route,layout:'mobile-editor',...check});await page.screenshot({path:`${out}/${route}-editor-mobile.png`,fullPage:true});if(route==='blogs'){await clickText('Preview');results.push({route,layout:'mobile-preview',...await inspect()});}}
  if(route==='inquiries') { await page.click('[role="button"][id^="inquiry-"]'); await page.waitForSelector('[aria-label="Inquiry details"]');results.push({route,layout:'mobile-details',...await inspect()});await page.screenshot({path:`${out}/inquiries-details-mobile.png`,fullPage:true});await clickText('Back'); }
  const sectionLinks=await page.$$('.admin-section-nav a');
  for(const link of sectionLinks){const target=await link.evaluate(element=>element.hash.slice(1));await link.click();const exists=await page.evaluate(id=>!!document.getElementById(id),target);if(!exists)throw new Error(`Broken section link ${route}/${target}`);}
  console.log(route,JSON.stringify({desktopOverflow:desktop.overflow,mobileOverflow:mobile.overflow,unnamed:desktop.unnamedButtons.length,fields:desktop.unlabeledFields.length}));
 }
 await page.click('button[aria-label="Open navigation"]');await page.type('input[aria-label="Find an admin page"]','product');const filtered=await page.$$eval('nav[aria-label="Main navigation"] a',links=>links.map(a=>a.textContent));await page.keyboard.press('Escape');
 const failures=results.flatMap(result=>result.desktop?[result.desktop,result.mobile]:[result]).filter(result=>result.overflow||result.unnamedButtons?.length||result.unlabeledFields?.length||result.focusTrapped===false||result.focusRestored===false);await page.click('button[aria-label="Open navigation"]');await page.click('nav[aria-label="Main navigation"] a[href="/admin/products"]');await page.waitForFunction(()=>location.pathname==='/admin/products');
 fs.writeFileSync(`${out}/results.json`,JSON.stringify({results,errors,navigationSearch:filtered,failures},null,2));await browser.close();console.log('REVIEW COMPLETE',out,'errors',errors.length,'failures',failures.length);if(errors.length||failures.length)process.exitCode=1;
})().catch(async error => { console.error(error); if (browser) await browser.close().catch(() => {}); process.exitCode = 1; });
