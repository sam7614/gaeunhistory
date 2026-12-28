const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.join(__dirname,'dist');
const server=http.createServer((req,res)=>{let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(file===root+path.sep)file=path.join(root,'index.html');fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.jpg')?'image/jpeg':'text/html; charset=utf-8');res.end(data);});});
(async()=>{let browser;try{
 await new Promise((r,j)=>{server.once('error',j);server.listen(18768,'127.0.0.1',r);});
 browser=await chromium.launch({channel:'chrome',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto(process.env.CHECK_URL||'http://127.0.0.1:18768/');
 await page.getByRole('button',{name:'마인드맵으로 공부하기',exact:true}).click();
 assert.equal(await page.locator('[data-map-country]').count(),4);
 for(const [key,name] of [['three','삼국시대'],['goryeo','고려'],['joseon','조선'],['occupation','일제강점기']]){
  await page.getByRole('button',{name:`${name} 마인드맵`,exact:true}).click();
  assert.equal(await page.locator('[data-map-node]').count(),1);
  assert.equal(await page.locator('#map-stage img').count(),0,'Pictures stay hidden with their branches.');
  assert.equal(await page.evaluate(()=>MindmapUI.tree.map.chapter),key);
  await page.screenshot({path:path.join(__dirname,`../mindmap-${key}-root.png`),fullPage:true});
  const rootId=await page.evaluate(()=>MindmapUI.tree.root.id);
  await page.locator(`[data-map-node="${rootId}"]`).click();
  assert(await page.evaluate(()=>MindmapUI.tree.visible().every(n=>n.depth<=1)));
  assert.equal(await page.locator('.map-lines path').count(),await page.locator('[data-map-node]').count()-1);
  const before=await page.evaluate(()=>MindmapUI.tree.expanded.size);
  await page.keyboard.press('Space');
  assert.equal(await page.evaluate(()=>MindmapUI.tree.expanded.size),before+1,'Space expands one branch, without a second native click.');
  for(let i=0;i<3;i++)await page.keyboard.press('Space');
  assert(await page.evaluate(()=>MindmapUI.tree.visible().every(n=>n.chapter===selectedChapter)));
  assert(await page.evaluate(()=>{
   const nodes=[...document.querySelectorAll('[data-map-node]')];
   return nodes.every(el=>{const a=el.getBoundingClientRect();return a.width>0&&a.height>0&&Number.isFinite(a.left)&&Number.isFinite(a.top);});
  }));
  await page.screenshot({path:path.join(__dirname,`../mindmap-${key}-desktop.png`),fullPage:true});
  await page.keyboard.press('ArrowLeft');assert(await page.evaluate(()=>MindmapUI.tree.visible().some(n=>n.id===MindmapUI.tree.selected)));
  await page.getByRole('button',{name:'마인드맵 확대',exact:true}).click();assert.equal(await page.locator('#map-zoom-label').innerText(),'110%');
  await page.getByRole('button',{name:'기본 크기',exact:true}).click();assert.equal(await page.locator('#map-zoom-label').innerText(),'100%');
  await page.getByRole('button',{name:'처음부터 보기',exact:true}).click();assert.equal(await page.locator('[data-map-node]').count(),1);
  // All branches are revealed through individual user actions. Deep Three
  // Kingdoms country subtrees must still draw without clipping or overlap.
  let clicks=0;
  while(!await page.locator('#map-next').isDisabled()){
   await page.locator('#map-next').click();assert(++clicks<180);
  }
  assert.equal(await page.locator('[data-map-node]').count(),await page.evaluate(()=>MindmapUI.tree.byId.size));
  const pictures=page.locator('.map-photo-thumb');
  assert.equal(await pictures.count(),{three:43,goryeo:18,joseon:20,occupation:32}[key]);
  for(let i=0;i<await pictures.count();i++){
   const picture=pictures.nth(i);await picture.scrollIntoViewIfNeeded();
   await picture.evaluate(img=>img.decode());
   assert(await picture.evaluate(img=>img.complete&&img.naturalWidth>0));
  }
  const addedKey={three:'map-balhae-lantern',goryeo:'map-panjeon',joseon:'map-samjeondo',occupation:'celadon'}[key];
  await page.locator(`.map-photo-thumb[src$="/${addedKey}.jpg"]`).click();
  assert((await page.locator('#map-photo-full').getAttribute('src')).endsWith(`/${addedKey}.jpg`));
  await page.locator('#map-photo-full').evaluate(img=>img.decode());
  await page.screenshot({path:path.join(__dirname,`../mindmap-added-${key}.png`),fullPage:true});
  await page.keyboard.press('Escape');
  const firstPhoto=pictures.first();await firstPhoto.click();
  const dialog=page.locator('#map-photo-dialog');await dialog.waitFor({state:'visible'});
  assert.equal(await page.locator('#map-photo-full').getAttribute('src'),await firstPhoto.getAttribute('src'));
  await page.locator('#map-photo-full').evaluate(img=>img.decode());
  assert(await page.locator('#map-photo-title').innerText());
  assert((await page.locator('#map-photo-page').innerText()).includes('교과서'));
  const countBefore=await page.locator('[data-map-node]').count();
  const branchesBefore=await page.evaluate(()=>MindmapUI.tree.expanded.size);
  await dialog.focus();await page.keyboard.press('Space');
  assert(await dialog.isVisible());
  assert.equal(await page.evaluate(()=>MindmapUI.tree.expanded.size),branchesBefore,'Space in the picture viewer cannot expand background branches.');
  await page.screenshot({path:path.join(__dirname,`../mindmap-photo-${key}.png`),fullPage:true});
  await page.keyboard.press('Escape');assert(!await dialog.isVisible());
  assert.equal(await page.locator('[data-map-node]').count(),countBefore);
  assert(await page.evaluate(()=>Boolean(document.activeElement?.dataset.mapNode)),'Closing the viewer restores the selected node.');
  await page.keyboard.press('Enter');assert(await dialog.isVisible());
  await page.getByRole('button',{name:'사진 닫기',exact:true}).click();assert(!await dialog.isVisible());
  assert(await page.evaluate(()=>{
   const nodes=[...document.querySelectorAll('[data-map-node]')];
   return nodes.every((el,i)=>{const a=el.getBoundingClientRect();return nodes.slice(i+1).every(other=>{const b=other.getBoundingClientRect();return a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top;});});
  }));
  const pictureParent=await page.evaluate(()=>{const n=[...MindmapUI.tree.byId.values()].find(n=>n.image);return MindmapUI.tree.parents.get(n.id);});
  const pictureSource=await firstPhoto.getAttribute('src');
  await page.locator(`[data-map-node="${pictureParent}"]`).click();
  assert.equal(await page.locator(`.map-photo-thumb[src="${pictureSource}"]`).count(),0,'Collapsing a concept hides its pictures too.');
  await page.getByRole('button',{name:'처음부터 보기',exact:true}).click();
 }
 // Keyboard operates on the graph; Space on other controls keeps native meaning.
 await page.locator('#map-viewport').focus();await page.keyboard.press('Space');
 const expanded=await page.evaluate(()=>MindmapUI.tree.expanded.size);
 await page.getByRole('button',{name:'마인드맵 확대',exact:true}).focus();await page.keyboard.press('Space');
 assert.equal(await page.evaluate(()=>MindmapUI.tree.expanded.size),expanded);
 assert.equal(await page.locator('#map-zoom-label').innerText(),'110%');
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'고려 마인드맵',exact:true}).click();
 await page.keyboard.press('Space');await page.keyboard.press('Space');await page.keyboard.press('Space');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:path.join(__dirname,'../mindmap-mobile.png'),fullPage:true});
 let photoSteps=0;
 while(!await page.locator('.map-photo-thumb[src$="/g-teapot.jpg"]').count()){
  await page.locator('#map-next').click();assert(++photoSteps<100);
 }
 await page.locator('.map-photo-thumb[src$="/g-teapot.jpg"]').click();
 assert(await page.locator('#map-photo-dialog').isVisible());
 assert.equal(await page.locator('#map-photo-title').innerText(),'청자 어룡형 주전자');
 assert(await page.locator('#map-photo-dialog').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height<=innerHeight;}));
 await page.screenshot({path:path.join(__dirname,'../mindmap-photo-mobile.png'),fullPage:true});
 await page.getByRole('button',{name:'사진 닫기',exact:true}).click();
 await page.getByRole('button',{name:'퀴즈 선택으로 돌아가기',exact:true}).click();
 const y=await page.evaluate(()=>scrollY);await page.keyboard.press('Space');
 assert.equal(await page.evaluate(()=>phase),'home');
 await page.getByRole('button',{name:'새 시험 시작하기',exact:true}).click();assert.equal(await page.evaluate(()=>phase),'exam');
 await page.evaluate(()=>{submitExam();renderHome();});
 await page.getByRole('button',{name:'스피드 퀴즈 선택',exact:true}).click();
 assert.equal(await page.getByRole('heading',{name:'스피드 퀴즈',exact:true}).count(),1);
 assert.deepEqual(errors,[]);
 console.log('Mindmap UI passed: all eras, progressive expansion, 113 textbook photos loaded, matched enlarged images, keyboard/Escape/focus restore, mobile viewer, layout and quiz isolation.');
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
