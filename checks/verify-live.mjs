import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const {SHIPSITE_URL:url,SHIPSITE_BROWSER:engine,SHIPSITE_FIXTURES:fixtures}=process.env
const browser=await ({chromium,webkit})[engine].launch(), origin=new URL(url).origin
const controls=[],downloads=[],overflow=[],failedRequests=[],consoleErrors=[],realInput=[]
const pass=(name,detail)=>controls.push({name,detail,ok:true})
try{for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile})
 if(mobile)await p.addInitScript(()=>{delete Navigator.prototype.gpu})
 p.on('console',m=>{if(m.type()==='error'&&!/\[Report Only\]|delivered in report-only mode/i.test(m.text()))consoleErrors.push(m.text())})
 p.on('pageerror',e=>consoleErrors.push(e.message))
 p.on('requestfailed',r=>{if(r.url().startsWith(origin+'/'))failedRequests.push(r.url())})
 p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin+'/'))failedRequests.push(r.url())})
 const width=async()=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))overflow.push(p.url())}
 const visit=async route=>{if(p.url()!=="about:blank"){await p.waitForTimeout(900);await p.waitForLoadState("networkidle")}await p.goto(origin+route,{waitUntil:'networkidle'});await width()}
 await visit('/')
 const job=async(file,w,h,edit)=>{
 await p.setInputFiles('#person',file);await p.setInputFiles('#garment','public/shirt.jpg');await p.waitForSelector('.outline');await p.waitForSelector('#tool .pair>div:nth-child(2) .still img')
 if(edit){await p.click('#tool summary');const sliders=await p.locator('.adjust input').all();assert.equal(sliders.length,7)
 for(const s of sliders){const v=Number(await s.inputValue());await s.press('ArrowRight');assert.equal(Number(await s.inputValue()),v+1);pass(await s.locator('..').innerText(),'incremented')}
 await p.click('.adjust button');assert.equal(await sliders[0].inputValue(),'50');await sliders[2].press('ArrowLeft');assert.equal(await sliders[2].inputValue(),'61');pass('reset','anchor restored, width changed')}
 await p.click('[data-tool-primary]');await p.waitForSelector('[data-tool-output][data-state=success]',{timeout:480000});await p.locator('.finished figure img').last().evaluate(i=>i.decode());await p.waitForTimeout(350);await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);await width()
 const bottoms=await p.locator('.slot,#tool summary,[data-tool-primary],.finished .save,[data-tool-output]').evaluateAll(ns=>ns.map(n=>Math.round(n.getBoundingClientRect().bottom)))
 assert(Math.max(...bottoms.slice(0,mobile?-1:undefined))<=(mobile?844:900),JSON.stringify(bottoms));pass('fit',bottoms.join(','))
 const dl=p.waitForEvent('download');await p.click('.finished .save');const bytes=fs.readFileSync(await (await dl).path());assert.equal(bytes.subarray(0,4).toString('hex'),'89504e47');assert(bytes.length>50000);const meta=await sharp(bytes).metadata();assert.deepEqual([meta.width,meta.height],[w,h]);downloads.push({name:'clothes.png',type:'PNG',bytes:bytes.length,ok:true})
 }
 if(!mobile&&engine==='chromium'){
 const m=JSON.parse(fixtures.trim().startsWith('{')?fixtures:fs.readFileSync(fixtures,'utf8')),id=m.assignments.find(a=>a.input==='person').fixture,f=m.fixtures[id],start=Date.now();await job(path.join(process.cwd(),m.dir,f.file),f.truth.width,f.truth.height,false);realInput.push({tool:'local-fit',fixtures:[id],ok:true,finished:true,seconds:(Date.now()-start)/1000,detail:`PNG ${f.truth.width}x${f.truth.height}`})}
 await job('public/model.jpg',900,1125,true)
 const sample=p.locator('.example input');await sample.press('ArrowRight');assert.equal(await sample.inputValue(),'60');await p.click('.example button');assert.equal(await sample.inputValue(),'59');await p.waitForSelector('.example figure:nth-child(3) img');pass('sample','width and reset')
 await visit('/');await p.click('[data-shipsite-example]');await p.waitForSelector('[data-tool-primary][aria-disabled=false]');await p.click('[data-tool-primary]');await p.waitForSelector('.finished .save');pass('editor sample','generated preview with export')
 await visit('/pricing/');for(const period of ['year','month']){await p.locator(`input[value=${period}]`).locator('..').click();assert.equal(await p.locator(`[data-billing=${period}]:visible`).count(),2);assert.equal(await p.locator('.ss-plan:visible').count(),3);await width();pass(period,'two tiers plus free')}
 for(const name of ['privacy','terms','refund','cookies','about','contact'])await visit('/'+name+'/')
 await p.fill('[name=email]','probe@example.org');await p.fill('textarea','QA probe: 验证换装联系表单，无需回复。');await p.click('form button[type=submit]');await p.getByText('留言已保存。',{exact:true}).waitFor();pass('contact','stored');await p.waitForTimeout(900);await p.close()
}}catch(e){controls.push({name:'flow',ok:false,detail:String(e).slice(0,500)});process.exitCode=1}finally{await browser.close()}
if(overflow.length+consoleErrors.length+failedRequests.length)process.exitCode=1
console.log('VERIFY_LIVE '+JSON.stringify({controls,downloads,overflow,consoleErrors,failedRequests,realInput}))
