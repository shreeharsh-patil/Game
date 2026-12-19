
const {chromium}=require(process.env.PROBE_MODULE||'playwright');
const path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const origin=process.env.ARENA_URL||'http://127.0.0.1:4187';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PROBE_CHROME,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
 try{
  const context=await browser.newContext({viewport:{width:1120,height:720}});
  const outside=[],errors=[];
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():(outside.push(r.request().url()),r.abort()));
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin,{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'PRESS ENTER / CLICK TO START'}).click();
  await p.waitForFunction(()=>document.querySelector('main')?.dataset.models==='deepam,shade',{},{timeout:30000});
  assert.equal(await p.locator('[data-fighter]').count(),9);
  assert.equal(await p.locator('[data-stage]').count(),4);
  await p.screenshot({path:path.join(os.tmpdir(),'arena-standalone-select.png')});
  await p.getByRole('button',{name:'LOCAL 2P'}).click();await p.getByRole('button',{name:'FIGHT!',exact:true}).click();
  await p.locator('[data-phase=fight]').waitFor();
  await p.keyboard.down('d');await p.waitForTimeout(1550);await p.keyboard.up('d');
  const hp=async()=>parseFloat(await p.locator('.stat.right .health i').evaluate(n=>n.style.width));
  const meter=async()=>parseFloat(await p.locator('.stat.left .meter i').evaluate(n=>n.style.width));
  for(let i=0;i<12&&await meter()<100;i++){
   await p.keyboard.down('d');await p.waitForTimeout(360);await p.keyboard.up('d');
   await p.keyboard.press('j');await p.waitForTimeout(900);
  }
  assert.equal(await meter(),100,'Super meter should fill from real hits');
  const pre=await hp();assert(pre<100&&pre>=30);
  await p.waitForFunction(()=>document.querySelector('.stat.left')?.dataset.motion==='idle');
  await p.keyboard.press('l');await p.locator('.super-banner').getByText('Book Barrage').waitFor();
  await p.screenshot({path:path.join(os.tmpdir(),'arena-standalone-super.png')});
  await p.locator('.super-banner').waitFor({state:'hidden',timeout:30000});
  const post=await hp();assert.equal(pre-post,30,'Book Barrage should inflict 30 damage');
  await p.keyboard.press('Escape');await p.getByRole('dialog',{name:'Pause'}).waitFor();
  await p.getByRole('button',{name:'QUIT TO SELECT'}).click();
  await p.getByRole('tab',{name:/FIGHT AGAINST/}).click();
  await p.getByRole('button',{name:'Dhruv',exact:true}).click();
  await p.waitForFunction(()=>document.querySelector('main')?.dataset.models==='deepam,dhruv',{},{timeout:30000});
  await p.getByRole('button',{name:'VS CPU'}).click();
  await p.getByRole('button',{name:'FIGHT!',exact:true}).click();
  await p.waitForFunction(()=>parseFloat(document.querySelector('.stat.left .health i')?.style.width)<100,{},{timeout:30000});
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
  console.log('Desktop: nine fighters, four stages, real hits, Book Barrage 30 damage, pause, CPU damage; no external requests or page errors.');
  const mobile=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:844,height:390}});
  const m=await mobile.newPage();const mobileErrors=[];m.on('pageerror',e=>mobileErrors.push(e.message));
  await m.goto(origin);await m.getByRole('button',{name:'PRESS ENTER / CLICK TO START'}).tap();
  assert.equal(await m.locator('[data-fighter]').count(),9);
  await m.getByRole('button',{name:'FIGHT!',exact:true}).tap();
  await m.locator('[data-phase=fight]').waitFor();
  const mobileHP = async()=>parseFloat(await m.locator('.stat.right .health i').evaluate(n=>n.style.width));
  for(let i=0;i<11&&await mobileHP()===100;i++){
    await m.getByRole('button',{name:'Kick',exact:true}).tap();
    await m.waitForTimeout(930);
  }
  assert((await mobileHP())<100,'Mobile touch kick should deal damage');
  await m.screenshot({path:path.join(os.tmpdir(),'arena-standalone-mobile.png')});
  assert.deepEqual(mobileErrors,[]);
  console.log('Mobile: landscape selection, match HUD and a touch kick dealt damage without browser errors.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
