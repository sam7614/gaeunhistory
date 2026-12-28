const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.join(__dirname,'dist');
const server=http.createServer((req,res)=>{let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(file===root+path.sep)file=path.join(root,'index.html');fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.jpg')?'image/jpeg':'text/html; charset=utf-8');res.end(data);});});
(async()=>{let browser;try{
 await new Promise((r,j)=>{server.once('error',j);server.listen(18769,'127.0.0.1',r);});
 browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto(process.env.CHECK_URL||'http://127.0.0.1:18769/');
 assert.equal(await page.getByRole('tab').count(),4);await page.getByRole('tab',{name:/일제강점기/}).click();
 assert((await page.locator('.scope').innerText()).includes('116~133'));assert((await page.locator('footer').innerText()).includes('일제의 침략과 광복을 위한 노력'));
 assert.deepEqual(await page.locator('.level small').allTextContents(),['설명과 사진 속 단서 찾기 · 50문제','설명과 이름의 관계 살피기 · 30문제','생활 속 상황에 개념 적용하기 · 30문제']);
 await page.screenshot({path:path.join(__dirname,'../occupation-home-desktop.png'),fullPage:true});
 for(const level of [1,2,3]){
  await page.locator(`[data-level="${level}"]`).click();await page.getByRole('button',{name:'새 시험 시작하기',exact:true}).click();
  const count=level===1?50:30;assert.equal(await page.locator('.number').count(),count);
  assert(await page.evaluate(()=>exam.every(q=>q.chapter==='occupation'&&Boolean(q.beginner)===(selectedLevel===1))));
  for(let i=0;i<count;i++){
   const q=await page.evaluate(()=>({a:exam[position].a,type:exam[position].type,cloze:exam[position].cloze,photo:exam[position].photo}));
   if(q.photo){await page.locator('.question-photo img').evaluate(img=>img.decode());assert(!(await page.locator('#written-help').innerText()).includes('도자기'));if(level===1)assert(!(await page.locator('#question-title').innerText()).includes('도자기'));}
   if(q.type==='short')await page.getByRole('textbox',{name:q.cloze?'빈칸 답안':'답을 직접 써 보세요.',exact:true}).fill(q.a.replaceAll(' ',''));
   else await page.getByRole('radio').filter({hasText:q.a}).click();
   if(i<count-1)await page.getByRole('button',{name:'다음 문제',exact:true}).click();
  }
  await page.getByRole('button',{name:'답안 제출하기',exact:true}).first().click();assert.equal(await page.locator('.score strong').innerText(),'100');
  if(level===1)await page.screenshot({path:path.join(__dirname,'../occupation-result.png'),fullPage:true});
  await page.getByRole('button',{name:'단원·난이도 다시 고르기',exact:true}).click();
 }
 await page.getByRole('button',{name:'스피드 퀴즈 선택',exact:true}).click();
 assert.equal(await page.getByRole('button',{name:'일제강점기',exact:true}).getAttribute('aria-pressed'),'true');
 await page.locator('#speed-time').selectOption('15');await page.getByRole('button',{name:'키보드로 시작',exact:true}).click();
 assert(await page.evaluate(()=>SpeedUI.session.questions.every(q=>q.chapter==='occupation'&&q.id.startsWith('speed-occupation-'))));
 assert.equal(await page.locator('#speed-seconds').innerText(),'15');
 await page.evaluate(()=>{SpeedUI.stop();renderHome();});
 await page.getByRole('button',{name:'마인드맵으로 공부하기',exact:true}).click();
 assert.equal(await page.locator('[data-map-node]').count(),1);assert.equal(await page.evaluate(()=>MindmapUI.tree.map.chapter),'occupation');
 let n=0;while(!await page.locator('#map-next').isDisabled()){await page.locator('#map-next').click();assert(++n<100);}
 const photos=page.locator('.map-photo-thumb');assert.equal(await photos.count(),32);
 for(let i=0;i<32;i++){await photos.nth(i).scrollIntoViewIfNeeded();await photos.nth(i).evaluate(img=>img.decode());}
 await page.locator('.map-photo-thumb[src$="/celadon.jpg"]').click();assert.equal(await page.locator('#map-photo-title').innerText(),'청자 모자원숭이모양 연적');
 await page.getByRole('button',{name:'사진 닫기',exact:true}).click();await page.getByRole('button',{name:'퀴즈 선택으로 돌아가기',exact:true}).click();
 await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:path.join(__dirname,'../occupation-home-mobile.png'),fullPage:true});
 await page.getByRole('tab',{name:/일제강점기/}).focus();await page.keyboard.press('Home');assert.equal(await page.getByRole('tab',{name:/삼국시대/}).getAttribute('aria-selected'),'true');
 await page.keyboard.press('End');assert.equal(await page.getByRole('tab',{name:/일제강점기/}).getAttribute('aria-selected'),'true');
 await page.getByRole('tab',{name:/조선/}).click();await page.getByRole('button',{name:'새 시험 시작하기',exact:true}).click();assert(await page.evaluate(()=>exam.every(q=>q.chapter==='joseon')));
 assert.deepEqual(errors,[]);console.log('Occupation UI passed: 4 tabs, 50/30/30 complete exams, blank/photo grading and results, era isolation, correct speed bank, all 32 study photos, viewer, keyboard and mobile.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
