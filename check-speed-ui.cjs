const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.join(__dirname,'dist');
const server=http.createServer((req,res)=>{let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(file===root+path.sep)file=path.join(root,'index.html');fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.jpg')?'image/jpeg':'text/html; charset=utf-8');res.end(data);});});
(async()=>{let browser;try{
 await new Promise((r,j)=>{server.once('error',j);server.listen(18767,'127.0.0.1',r);});
 browser=await chromium.launch({channel:'chrome',headless:true});
 const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.addInitScript(()=>{
  window.__speechMode='ok';window.__speechInstances=[];
  class FakeSpeech{
   constructor(){window.__speechInstances.push(this);}
   start(){window.__speech=this;setTimeout(()=>{if(window.__speechMode==='deny')this.onerror?.({error:'not-allowed'});else this.onstart?.();},0);}
   abort(){}stop(){this.onend?.();}
   say(text,final=true){const result=[{transcript:text,confidence:.95}];result.isFinal=final;this.onresult?.({resultIndex:0,results:[result]});}
  }
  window.SpeechRecognition=FakeSpeech;window.webkitSpeechRecognition=FakeSpeech;
 });
 await page.clock.install();
 await page.goto(process.env.CHECK_URL||'http://127.0.0.1:18767/');
 await page.getByRole('button',{name:'스피드 퀴즈 선택',exact:true}).click();
 assert.equal(await page.getByRole('heading',{name:'스피드 퀴즈',exact:true}).count(),1);
 assert.deepEqual(await page.locator('#speed-time option').allTextContents(),Array.from({length:11},(_,i)=>`${i+5}초`));
 for(const [key,name] of [['three','삼국시대'],['goryeo','고려'],['joseon','조선'],['occupation','일제강점기']]){
  await page.getByRole('button',{name,exact:true}).click();
  await page.getByRole('button',{name:'마이크 켜고 시작',exact:true}).click();await page.clock.runFor(10);
  assert(await page.evaluate(k=>SpeedUI.session.questions.every(q=>q.chapter===k&&q.type==='short'&&q.beginner),key));
  assert.equal(await page.locator('#speed-position').innerText(),'1');
  assert.equal(await page.locator('#speed-seconds').innerText(),'5');
  assert.equal(await page.evaluate(()=>window.__speech.lang),'ko-KR');
  // An interim guess must not be graded before the recognizer commits it.
  await page.evaluate(()=>window.__speech.say(SpeedUI.session.question.a,false));
  assert.equal(await page.evaluate(()=>SpeedUI.session.items.length),0);
  await page.evaluate(()=>window.__speech.say('틀린 답'));
  assert.equal(await page.locator('#speed-position').innerText(),'1');
  await page.clock.runFor(1050);assert.equal(await page.locator('#speed-seconds').innerText(),'4');
  assert(await page.locator('.clock-mark.at-twelve').evaluate(el=>el.getBoundingClientRect().width<=4));
  await page.getByRole('button',{name:'잠깐 멈추기',exact:true}).click();
  const beforePause=await page.evaluate(()=>SpeedUI.session.remaining);
  await page.clock.runFor(10000);
  assert.equal(await page.evaluate(()=>SpeedUI.session.phase),'paused');
  await page.getByRole('button',{name:'마이크 다시 연결',exact:true}).click();await page.clock.runFor(10);
  assert(Math.abs((await page.evaluate(()=>SpeedUI.session.deadline-performance.now()))-beforePause)<200);
  if(key==='joseon')await page.screenshot({path:path.join(__dirname,'../speed-quiz-desktop.png'),fullPage:true});
  for(let i=0;i<25;i++){
   await page.evaluate(()=>{
    const q=SpeedUI.session.question;
    const answer=q.a==='천인'?'천민':q.a==='훈민정음'?'훈민정음 언해본':q.a;
    window.__staleSpeech=window.__speech.onresult;
    window.__speech.say('정답은 '+answer+'입니다.');
   });
   assert.equal(await page.evaluate(()=>SpeedUI.session.items.length),i+1);
   assert.equal(await page.evaluate(()=>SpeedUI.session.phase),'feedback');
   await page.clock.runFor(700);
   if(i<24){
    assert.equal(await page.locator('#speed-position').innerText(),String(i+2));
    const answered=await page.evaluate(()=>SpeedUI.session.items.length);
    await page.evaluate(()=>{const result=[{transcript:SpeedUI.session.question.a}];result.isFinal=true;window.__staleSpeech?.({resultIndex:0,results:[result]});});
    assert.equal(await page.evaluate(()=>SpeedUI.session.items.length),answered,'Old recognition events must not answer a new question.');
   }
  }
  assert.equal(await page.getByRole('heading',{name:'스피드 퀴즈 결과',exact:true}).count(),1);
  assert.equal(await page.locator('.score strong').innerText(),'100');
  assert.equal(await page.locator('.review').count(),25);
  await page.getByRole('button',{name:'다른 시대 선택',exact:true}).click();
 }
 // Permissions are not counted as answering time; denied mic supports a keyboard fallback.
 // A 15-second question keeps listening after repeated wrong answers, joins
 // separately finalized speech fragments, and uses the selected time next round.
 await page.locator('#speed-time').selectOption('15');
 await page.getByRole('button',{name:'마이크 켜고 시작',exact:true}).click();await page.clock.runFor(10);
 assert.equal(await page.locator('#speed-seconds').innerText(),'15');
 assert.equal(await page.evaluate(()=>SpeedUI.session.answerMs),15000);
 await page.evaluate(()=>{SpeedUI.session.questions[0]={...SpeedUI.session.questions[0],a:'훈민정음 언해본'};});
 for(let i=0;i<3;i++){await page.evaluate(()=>window.__speech.say('틀린 답'));await page.clock.runFor(1000);assert.equal(await page.locator('#speed-position').innerText(),'1');}
 await page.evaluate(()=>{const r=[{transcript:'틀린 답'},{transcript:'훈민정음 언해본'}];r.isFinal=true;window.__speech.onresult({resultIndex:0,results:[r]});});
 assert.equal(await page.evaluate(()=>SpeedUI.session.items.length),0,'A lower-ranked recognition alternative must not override the words shown.');
 await page.evaluate(()=>window.__speech.say('훈 민'));await page.clock.runFor(1000);
 assert.equal(await page.locator('#speed-position').innerText(),'1');
 await page.evaluate(()=>window.__speech.say('정 음'));await page.clock.runFor(700);
 assert.equal(await page.locator('#speed-position').innerText(),'2');
 assert.equal(await page.locator('#speed-seconds').innerText(),'15');
 await page.setViewportSize({width:390,height:844});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:path.join(__dirname,'../speed-time-mobile.png'),fullPage:true});
 await page.getByRole('button',{name:'그만하기',exact:true}).click();await page.locator('#speed-finish').click();
 await page.getByRole('button',{name:'새 스피드 퀴즈',exact:true}).click();assert.equal(await page.locator('#speed-time').inputValue(),'15');
 await page.getByRole('button',{name:'고려',exact:true}).click();assert.equal(await page.locator('#speed-time').inputValue(),'15');
 await page.screenshot({path:path.join(__dirname,'../speed-time-setup-mobile.png'),fullPage:true});
 await page.setViewportSize({width:1280,height:1000});
 await page.locator('#speed-time').selectOption('5');
 await page.evaluate(()=>{window.__speechMode='deny';});
 await page.getByRole('button',{name:'마이크 켜고 시작',exact:true}).click();await page.clock.runFor(10);
 await page.clock.runFor(6000);assert.equal(await page.evaluate(()=>SpeedUI.session.items.length),0);
 assert((await page.locator('#speed-message').innerText()).includes('허용되지'));
 await page.getByRole('button',{name:'키보드로 계속',exact:true}).click();
 await page.clock.runFor(5050);assert.equal(await page.evaluate(()=>SpeedUI.session.items[0].reason),'timeout');
 assert.equal(await page.locator('#speed-position').innerText(),'1');
 await page.clock.runFor(2050);assert.equal(await page.locator('#speed-position').innerText(),'2');
 await page.locator('#speed-answer').fill(await page.evaluate(()=>SpeedUI.session.question.a));
 await page.getByRole('button',{name:'답 확인',exact:true}).click();await page.clock.runFor(700);
 await page.getByRole('button',{name:'그만하기',exact:true}).click();
 await page.locator('#speed-finish').click();assert.equal(await page.locator('.score strong').innerText(),'4');
 await page.getByRole('button',{name:'새 스피드 퀴즈',exact:true}).click();
 // Recognition network errors pause the current question instead of burning its 5 seconds.
 await page.evaluate(()=>{window.__speechMode='ok';});
 await page.getByRole('button',{name:'마이크 켜고 시작',exact:true}).click();await page.clock.runFor(10);
 await page.evaluate(()=>window.__speech.onerror({error:'network'}));
 await page.clock.runFor(10000);assert.equal(await page.evaluate(()=>SpeedUI.session.phase),'paused');
 assert.equal(await page.evaluate(()=>SpeedUI.session.items.length),0);
 await page.getByRole('button',{name:'마이크 다시 연결',exact:true}).click();await page.clock.runFor(10);
 const remaining=await page.evaluate(()=>SpeedUI.session.deadline-performance.now());
 await page.evaluate(()=>window.__speech.onend());await page.clock.runFor(250);
 assert.equal(await page.evaluate(()=>SpeedUI.session.phase),'question');
 assert(Math.abs((await page.evaluate(()=>SpeedUI.session.deadline-performance.now()))-remaining)<100);
 // Backgrounding a tab must stop the clock and microphone.
 await page.evaluate(()=>{window.__hidden=true;Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__hidden});document.dispatchEvent(new Event('visibilitychange'));});
 await page.clock.runFor(6000);assert.equal(await page.evaluate(()=>SpeedUI.session.phase),'paused');
 await page.evaluate(()=>{window.__hidden=false;});
 await page.getByRole('button',{name:'마이크 다시 연결',exact:true}).click();await page.clock.runFor(10);
 await page.setViewportSize({width:390,height:844});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:path.join(__dirname,'../speed-quiz-mobile.png'),fullPage:true});
 await page.getByRole('button',{name:'그만하기',exact:true}).click();await page.locator('#speed-finish').click();
 await page.getByRole('button',{name:'일반 퀴즈로 돌아가기',exact:true}).click();
 // No speech API: provide an explicit message and a working alternative.
 await page.evaluate(()=>{window.SpeechRecognition=undefined;window.webkitSpeechRecognition=undefined;});
 await page.getByRole('button',{name:'스피드 퀴즈 선택',exact:true}).click();
 assert(await page.getByRole('button',{name:'마이크 켜고 시작',exact:true}).isDisabled());
 assert((await page.locator('.speed-support').innerText()).includes('사용할 수 없어요'));
 await page.getByRole('button',{name:'일반 퀴즈로 돌아가기',exact:true}).click();
 await page.getByRole('button',{name:'새 시험 시작하기',exact:true}).click();
 assert.equal(await page.evaluate(()=>phase),'exam');await page.clock.runFor(20000);
 await page.evaluate(()=>{window.__hidden=true;document.dispatchEvent(new Event('visibilitychange'));});
 assert.equal(await page.evaluate(()=>phase),'exam');
 assert.deepEqual(errors,[]);
 console.log('Speed UI passed: all 4 eras, 25 speech answers each, 5-second clock, wrong/interim/late events, pause, permission denial, timeouts, keyboard, network error, hidden tab, mobile, results and regular-exam isolation. Speech API was mocked; physical microphone recognition needs user testing.');
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
