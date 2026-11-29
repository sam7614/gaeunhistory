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
 assert.equal(await page.locator('[data-map-country]').count(),3);
 for(const [key,name] of [['three','삼국시대'],['goryeo','고려'],['joseon','조선']]){
  await page.getByRole('button',{name:`${name} 마인드맵`,exact:true}).click();
  assert.equal(await page.locator('[data-map-node]').count(),1);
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
  assert(await page.evaluate(()=>{
   const nodes=[...document.querySelectorAll('[data-map-node]')];
   return nodes.every((el,i)=>{const a=el.getBoundingClientRect();return nodes.slice(i+1).every(other=>{const b=other.getBoundingClientRect();return a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top;});});
  }));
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
 await page.getByRole('button',{name:'퀴즈 선택으로 돌아가기',exact:true}).click();
 const y=await page.evaluate(()=>scrollY);await page.keyboard.press('Space');
 assert.equal(await page.evaluate(()=>phase),'home');
 await page.getByRole('button',{name:'새 시험 시작하기',exact:true}).click();assert.equal(await page.evaluate(()=>phase),'exam');
 await page.evaluate(()=>{submitExam();renderHome();});
 await page.getByRole('button',{name:'스피드 퀴즈 선택',exact:true}).click();
 assert.equal(await page.getByRole('heading',{name:'스피드 퀴즈',exact:true}).count(),1);
 assert.deepEqual(errors,[]);
 console.log('Mindmap UI passed: folder selection, root-only start, click/Space progressive expansion, all branches, collapse/reset, keyboard navigation, zoom, deep layouts, mobile and quiz isolation.');
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
