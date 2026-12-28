const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.join(__dirname,'dist');
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');let file=path.join(root,decodeURIComponent(url.pathname));if(url.pathname==='/')file=path.join(root,'index.html');fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.jpg')?'image/jpeg':file.endsWith('.png')?'image/png':'text/html; charset=utf-8');res.end(data);});});
(async()=>{let browser;try{
 await new Promise((r,j)=>{server.once('error',j);server.listen(18766,'127.0.0.1',r);});
 browser=await chromium.launch({channel:'chrome',headless:true});
 const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto(process.env.CHECK_URL||'http://127.0.0.1:18766/');
 assert.equal(await page.getByRole('tab').count(),4);
 await page.getByRole('tab',{name:/고려/}).click();await page.keyboard.press('ArrowRight');
 assert.equal(await page.getByRole('tab',{name:/조선/}).getAttribute('aria-selected'),'true');
 await page.keyboard.press('End');assert.equal(await page.getByRole('tab',{name:/일제강점기/}).getAttribute('aria-selected'),'true');
 await page.keyboard.press('ArrowRight');assert.equal(await page.getByRole('tab',{name:/삼국시대/}).getAttribute('aria-selected'),'true');
 await page.getByRole('tab',{name:/조선/}).click();
 assert((await page.locator('.scope').innerText()).includes('72~85, 87~91'));
 assert.deepEqual(await page.locator('.level small').allTextContents(),['설명과 사진 속 단서 찾기 · 50문제','설명과 이름의 관계 살피기 · 30문제','생활 속 상황에 개념 적용하기 · 30문제']);
 for(const level of [2,3,1]){
  await page.locator(`[data-level="${level}"]`).click();
  assert.equal(await page.locator('.stamp strong').innerText(),`${level===1?50:30}문제`);
 }
 await page.screenshot({path:path.join(__dirname,'../joseon-home-desktop.png'),fullPage:true});
 // Solve every question via its real input in each stage, including the 50th question.
 for(const level of [1,2,3]){
  if(level!==1){await page.getByRole('button',{name:'단원·난이도 다시 고르기',exact:true}).click();await page.locator(`[data-level="${level}"]`).click();}
  await page.getByRole('button',{name:'새 시험 시작하기',exact:true}).click();
  const count=level===1?50:30;
  assert(await page.evaluate(()=>exam.every(q=>Boolean(q.beginner)===(selectedLevel===1))));
  assert.equal(await page.locator('.number').count(),count);
  assert.equal(await page.locator('[role=progressbar]').getAttribute('aria-valuemax'),String(count));
  assert.equal(await page.locator('#done-text').innerText(),`0 / ${count} 완료`);
  for(let i=0;i<count;i++){
   const q=await page.evaluate(()=>({a:exam[position].a,type:exam[position].type,cloze:exam[position].cloze,photo:exam[position].photo}));
   if(q.photo){await page.locator('.question-photo img').evaluate(img=>img.decode());assert(await page.locator('.question-photo img').evaluate(img=>img.naturalWidth>0));}
   if(q.type==='short')await page.getByRole('textbox',{name:q.cloze?'빈칸 답안':'답을 직접 써 보세요.',exact:true}).fill(q.a.replaceAll(' ',''));
   else await page.getByRole('radio').filter({hasText:q.a}).click();
   if(i<count-1)await page.getByRole('button',{name:'다음 문제',exact:true}).click();
  }
  assert.equal(await page.locator('#done-text').innerText(),`${count} / ${count} 완료`);
  await page.locator('#last-submit').click();
  assert.equal(await page.locator('.score>strong').innerText(),'100');
  assert.equal(await page.locator('.review').count(),count);
  assert.equal(await page.locator('.cloze-review').count(),level===1?18:12);
  if(level===1)await page.screenshot({path:path.join(__dirname,'../joseon-result-desktop.png'),fullPage:false});
 }
 // Every photo loads, the ceramic full name is required, and spacing is ignored.
 await page.evaluate(()=>{startExam(1);exam=JOSEON.photoBank(2).map(q=>({...q,options:[]}));position=0;answers={};renderExam();});
 for(let i=0;i<15;i++){
  const q=await page.evaluate(()=>exam[position]);
  await page.locator('.question-photo img').evaluate(img=>img.decode());
  assert(await page.locator('.question-photo img').evaluate(img=>img.naturalWidth>0));
  await page.getByRole('textbox',{name:'답을 직접 써 보세요.',exact:true}).fill(q.a.replaceAll(' ',''));
  if(i<14)await page.getByRole('button',{name:'다음 문제',exact:true}).click();
 }
 await page.locator('#last-submit').click();assert.equal(await page.locator('.score>strong').innerText(),'100');
 await page.getByRole('button',{name:'같은 단계로 새 시험',exact:true}).click();
 const first=await page.evaluate(()=>exam.map(q=>q.id));
 await page.locator('#submit').click();await page.locator('#keep-solving').click();
 await page.locator('#submit').click();await page.locator('#submit-anyway').click();
 assert.equal(await page.locator('.score>strong').innerText(),'0');
 await page.getByRole('button',{name:'같은 단계로 새 시험',exact:true}).click();
 assert(await page.evaluate(ids=>exam.some(q=>!ids.includes(q.id)),first));
 await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>{position=49;renderExam();});
 assert.equal(await page.locator('.qno').first().innerText(),'문제 50 / 50');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:path.join(__dirname,'../joseon-fifty-mobile.png'),fullPage:true});
 await page.evaluate(()=>{position=exam.findIndex(q=>q.cloze);renderExam();});
 await page.getByRole('textbox',{name:'빈칸 답안',exact:true}).fill('임시 답안');
 await page.getByRole('button',{name:'다음 문제',exact:true}).click();
 await page.evaluate(()=>{position=exam.findIndex(q=>q.cloze);renderExam();});
 assert.equal(await page.getByRole('textbox',{name:'빈칸 답안',exact:true}).inputValue(),'임시 답안');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:path.join(__dirname,'../joseon-cloze-mobile.png'),fullPage:true});
 await page.evaluate(()=>{submitExam();renderHome();});
 await page.getByRole('tab',{name:/고려/}).click();await page.getByRole('button',{name:'새 시험 시작하기',exact:true}).click();
 assert.equal(await page.locator('.number').count(),30);assert.equal(await page.locator('#done-text').innerText(),'0 / 30 완료');
 assert(await page.evaluate(()=>exam.every(q=>q.chapter==='goryeo')));
 assert.deepEqual(errors,[]);
 console.log('Joseon UI passed: four tabs, keyboard navigation, counts 50/30/30, full answer flow, all 15 images, grading, explanations, empty submission, retries, mobile and chapter isolation.');
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
