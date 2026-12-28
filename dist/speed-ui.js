const SpeedUI=(()=>{
 let session=null,key='three',recognition=null,recognitionId=0,questionToken=0,interval=null,restartTimer=null,connectTimer=null;
 let running=false,voice=false,listening=false,connecting=false,notice='',lastTranscript='',muted=false,audio=null,lastBeat=-1,lastSecond=-1,restarts=0;
 let answerSeconds=5;
 const previousByChapter={};
 const Recognition=()=>window.SpeechRecognition??window.webkitSpeechRecognition;
 const bank=()=>key==='three'?{FACTS,makeBank,shortBank}:key==='goryeo'?GORYEO:key==='joseon'?JOSEON:OCCUPATION;
 const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function entry(){return `<section class="panel speed-entry" aria-label="스피드 퀴즈"><div><span class="eyebrow">새로운 도전 · 1단계</span><h2>말로 푸는 스피드 퀴즈</h2><p>선택한 시대의 단답형 25문제! 문제마다 5~15초 중 시간을 골라 정답을 말해 보세요.</p></div><button class="primary" id="speed-entry">스피드 퀴즈 선택</button></section>`;}
 function cleanupRecognition(){
  recognitionId++;clearTimeout(restartTimer);clearTimeout(connectTimer);restartTimer=null;connectTimer=null;
  const old=recognition;recognition=null;listening=false;connecting=false;
  if(old){old.onstart=old.onresult=old.onerror=old.onend=null;try{old.abort();}catch{}}
 }
 function stop(){running=false;clearInterval(interval);interval=null;cleanupRecognition();questionToken++;try{if(audio)void audio.suspend().catch(()=>{});}catch{}}
 function leave(){stop();session=null;phase='home';renderHome();window.scrollTo({top:0,behavior:'instant'});}
 function setup(chapterKey=selectedChapter){
  MindmapUI.stop();
  stop();session=null;key=chapterKey;selectedChapter=key;phase='speed-setup';updateChapterLabels();
  const supported=Boolean(Recognition())&&window.isSecureContext;
  app.innerHTML=`<div class="intro"><div><span class="eyebrow">1단계 · 단답형 25문제</span><h1 tabindex="-1" id="speed-title">스피드 퀴즈</h1><p class="sub">어느 시대에 도전할까요?</p></div></div><section class="panel speed-setup"><div class="speed-eras" role="group" aria-label="스피드 퀴즈 시대 선택">${Object.entries(CHAPTERS).map(([k,c])=>`<button class="secondary" data-speed-era="${k}" aria-pressed="${key===k}">${c.name}</button>`).join('')}</div><div class="speed-time-option"><label for="speed-time">문제마다 답할 시간</label><select id="speed-time">${Array.from({length:11},(_,i)=>i+5).map(n=>`<option value="${n}" ${n===answerSeconds?'selected':''}>${n}초</option>`).join('')}</select><p class="muted">오답을 말해도 시간이 남아 있으면 다시 답할 수 있어요. 띄어서 말해도 괜찮아요.</p></div><ol class="speed-rules"><li>선택한 시대의 1단계 내용으로만 25문제를 풀어요.</li><li>고른 시간 동안 낱말로 답하세요. (5~15초)</li><li>정답이면 다음 문제로 자동 이동해요. 못 맞힌 문제는 마지막에 다시 배워요.</li></ol><p class="speed-support" role="status">${supported?'마이크 사용을 허용해 주세요. 인식된 말이 화면에 보여요.':'이 브라우저에서는 음성인식을 사용할 수 없어요. 키보드로 풀거나 음성인식을 지원하는 브라우저에서 열어 주세요.'}</p><p class="muted">음성인식에는 인터넷 연결이 필요할 수 있어요. 앱은 음성 파일을 저장하지 않아요.</p><label class="speed-sound"><input id="speed-sound" type="checkbox" ${muted?'':'checked'}> 째깍째깍 시계 소리</label><div class="result-actions"><button class="primary" id="speed-voice-start" ${supported?'':'disabled'}>마이크 켜고 시작</button><button class="secondary" id="speed-type-start">키보드로 시작</button><button class="secondary" id="speed-home">일반 퀴즈로 돌아가기</button></div></section>`;
  app.querySelectorAll('[data-speed-era]').forEach(b=>b.onclick=()=>setup(b.dataset.speedEra));
  document.getElementById('speed-time').onchange=ev=>{answerSeconds=Number(ev.target.value);};
  document.getElementById('speed-sound').onchange=ev=>{muted=!ev.target.checked;};
  document.getElementById('speed-voice-start').onclick=()=>start(true);
  document.getElementById('speed-type-start').onclick=()=>start(false);
  document.getElementById('speed-home').onclick=leave;
  document.getElementById('speed-title').focus({preventScroll:true});
 }
 function initAudio(){
  if(muted)return;
  try{const Audio=window.AudioContext??window.webkitAudioContext;if(Audio){audio??=new Audio();void audio.resume().catch(()=>{});}}catch{}
 }
 function tickSound(){
  if(muted||!audio||audio.state!=='running')return;
  try{const osc=audio.createOscillator(),gain=audio.createGain();osc.type='triangle';osc.frequency.value=lastBeat%2===0?1050:800;gain.gain.setValueAtTime(.045,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.035);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.04);}catch{}
 }
 function start(useVoice){
  stop();running=true;voice=useVoice;notice='';lastTranscript='';restarts=0;
  const questions=SPEED.createQuiz(key,bank(),previousByChapter[key]??[]);
  previousByChapter[key]=questions.map(q=>q.id);session=new SPEED.Session(questions,{answerMs:answerSeconds*1000});
  phase='speed';initAudio();render();
  interval=setInterval(update,50);
  if(voice)connect();else beginQuestion();
 }
 function beginQuestion(){
  questionToken++;lastTranscript='';lastBeat=-1;lastSecond=-1;
  if(session.phase==='ready')session.start();
  render();
 }
 function receive(text,viaSpeech=false){
  if(!session||session.phase!=='question'||(voice&&!listening))return;
  lastTranscript=text;
  const correct=viaSpeech?session.hear(text):session.answer(text);
  if(viaSpeech)lastTranscript=session.spokenParts.join(' ');
  if(correct){
   // Abort this recognition session so a late result cannot answer the next question.
   questionToken++;cleanupRecognition();render();
  }else if(session.phase==='feedback'){cleanupRecognition();render();}
  else{const out=document.getElementById('speed-heard');if(out)out.textContent=lastTranscript?`들린 말: ${lastTranscript}`:'아직 들린 말이 없어요.';const status=document.getElementById('speed-message');if(status)status.textContent='다시 말해 보세요. 아직 시간이 남아 있어요.';}
 }
 function connect(){
  if(!voice||!session||!['ready','paused','question'].includes(session.phase))return;
  const Ctor=Recognition();if(!Ctor){micFailure('이 브라우저는 음성인식을 지원하지 않아요.');return;}
  cleanupRecognition();connecting=true;render();
  const id=recognitionId,index=session.index;
  let r;try{r=new Ctor();}catch{micFailure('마이크를 시작하지 못했어요.');return;}
  recognition=r;r.lang='ko-KR';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
  const current=()=>recognition===r&&id===recognitionId;
  r.onstart=()=>{
   if(!current())return;clearTimeout(connectTimer);connecting=false;listening=true;notice='';
   if(document.hidden){if(session.phase==='ready')session.start();session.pause();cleanupRecognition();notice='화면을 다시 열고 계속 풀어 주세요.';render();return;}
   if(session.phase==='ready')beginQuestion();else if(session.phase==='paused'){session.resume();render();}else render();
  };
  r.onresult=event=>{
   if(!current()||!listening||session.phase!=='question'||index!==session.index)return;
   for(let i=event.resultIndex??0;i<event.results.length;i++){
    const result=event.results[i];const best=result[0]?.transcript??'';
    // Final results only: interim guesses can still change or become a negative sentence.
    if(!result.isFinal){const el=document.getElementById('speed-heard');if(el)el.textContent=`듣는 중: ${best}`;continue;}
    receive(best,true);if(session.phase!=='question')break;
   }
  };
  r.onerror=event=>{
   if(!current())return;
   if(event.error==='aborted')return;
   if(event.error==='no-speech')return;
   const messages={'not-allowed':'마이크 사용이 허용되지 않았어요. 브라우저에서 마이크를 허용해 주세요.','service-not-allowed':'이 브라우저에서 음성인식 서비스를 쓸 수 없어요.','audio-capture':'마이크를 찾지 못했어요. 연결 상태를 확인해 주세요.','network':'음성인식 연결이 끊겼어요. 인터넷 연결을 확인해 주세요.','language-not-supported':'이 브라우저에서 한국어 음성인식을 사용할 수 없어요.'};
   micFailure(messages[event.error]??'음성인식이 멈췄어요. 다시 연결해 주세요.');
  };
  r.onend=()=>{
   if(!current())return;listening=false;connecting=false;
   if(!session||session.phase!=='question')return;
   session.pause();restarts++;notice='마이크를 다시 연결하고 있어요. 시간은 잠시 멈췄어요.';render();
   if(restarts>3){micFailure('마이크 연결이 자주 끊겨요. 다시 연결하거나 키보드로 풀어 주세요.');return;}
   restartTimer=setTimeout(connect,200);
  };
  connectTimer=setTimeout(()=>{if(current())micFailure('마이크 연결을 기다리고 있어요. 사용 권한을 확인하고 다시 연결해 주세요.');},12000);
  try{r.start();}catch{micFailure('마이크를 시작하지 못했어요. 다시 연결해 주세요.');}
 }
 function micFailure(message){
  if(session?.phase==='question')session.pause();cleanupRecognition();notice=message;render();
 }
 function pause(){if(!session)return;session.pause();cleanupRecognition();notice='잠깐 쉬고 있어요. 남은 시간은 그대로예요.';render();}
 function resume(){
  notice='';initAudio();
  if(session.phase==='ready'){if(voice)connect();else beginQuestion();}
  else if(session.phase==='paused'){if(voice&&session.resumePhase==='question')connect();else{session.resume();render();}}
 }
 function useKeyboard(){cleanupRecognition();voice=false;notice='';if(session.phase==='ready')beginQuestion();else{if(session.phase==='paused')session.resume();render();document.getElementById('speed-answer')?.focus();}}
 function update(){
  if(!session||!['question','feedback'].includes(session.phase))return;
  const oldPhase=session.phase,oldIndex=session.index;
  const changed=session.tick();
  if(changed){
   if(session.phase==='done'){stop();renderResult();return;}
   if(session.index!==oldIndex){questionToken++;lastTranscript='';lastBeat=-1;lastSecond=-1;restarts=0;
    if(voice){session.pause();connect();}else render();
   }else if(oldPhase==='question'){cleanupRecognition();render();}
  }
  paintClock();
 }
 function paintClock(){
  if(!session)return;
  const duration=session.answerMs;
  const remaining=session.deadline===null?session.phase==='paused'?session.remaining:duration:Math.max(0,session.deadline-session.now());
  const seconds=Math.ceil((remaining??duration)/1000),clock=document.getElementById('speed-clock');
  if(clock){clock.style.setProperty('--turn',`${((duration-(remaining??duration))/duration)*360}deg`);clock.classList.toggle('urgent',session.phase==='question'&&seconds<=2);}
  const out=document.getElementById('speed-seconds');if(out&&lastSecond!==seconds){out.textContent=session.phase==='feedback'?'정답':String(seconds);lastSecond=seconds;}
  if(session.phase==='question'&&!document.hidden){const beat=Math.floor((duration-(remaining??duration))/1000);if(beat!==lastBeat){lastBeat=beat;tickSound();}}
 }
 function render(){
  if(!session)return;
  const q=session.question,feedback=session.phase==='feedback',paused=session.phase==='paused',ready=session.phase==='ready',item=session.items.at(-1);
  const active=session.phase==='question';
  app.innerHTML=`<section class="speed-game"><div class="speed-top"><div><span class="eyebrow">${CHAPTERS[key].name} · 1단계 · 스피드 퀴즈</span><h1>${answerSeconds}초 안에 말해 보세요!</h1></div><button class="secondary" id="speed-exit">그만하기</button></div><div class="speed-progress"><span>문제 <strong id="speed-position">${session.index+1}</strong> / 25</span><span>${session.items.filter(x=>x.correct).length}개 정답</span></div><div class="progress"><div class="progress-fill" style="width:${session.items.length/25*100}%"></div></div><section class="panel speed-question-panel"><div class="speed-clock" id="speed-clock" role="img" aria-label="문제당 ${answerSeconds}초 시계"><span class="clock-mark at-twelve"></span><span class="clock-mark at-three"></span><span class="clock-mark at-six"></span><span class="clock-mark at-nine"></span><span class="clock-hand"></span><strong id="speed-seconds">${answerSeconds}</strong></div><p class="speed-timer-label">${feedback?'다음 문제로 자동 이동해요':paused?'타이머가 멈췄어요':ready||connecting?`마이크 연결 후 ${answerSeconds}초가 시작돼요`:`제한 시간 · ${answerSeconds}초`}</p><h2 id="speed-question" tabindex="-1">${escape(q.q)}</h2>${feedback?`<div class="speed-feedback ${item.correct?'correct':'missed'}" role="status"><strong>${item.correct?'정답이에요!':'정답을 알아볼까요?'}</strong><p>정답: ${escape(q.a)}</p></div>`:`<p class="speed-listening" role="status">${connecting?'마이크 연결 중…':paused?notice||'잠시 멈췄어요.':voice?'마이크로 듣고 있어요. 정답을 말해 주세요.':'빈칸에 답을 쓰고 확인을 눌러 주세요.'}</p><p id="speed-heard" class="speed-heard" aria-live="polite">${lastTranscript?`들린 말: ${escape(lastTranscript)}`:'아직 답하지 않았어요.'}</p><p id="speed-message" class="muted" aria-live="polite">${escape(notice)}</p><form id="speed-form" class="speed-answer-row"><label class="sr-only" for="speed-answer">스피드 퀴즈 답</label><input id="speed-answer" maxlength="120" autocomplete="off" placeholder="직접 입력해도 돼요" ${active?'':'disabled'}><button class="primary" ${active?'':'disabled'}>답 확인</button></form>`}<div class="speed-game-actions">${paused||ready?'<button class="primary" id="speed-resume">'+(voice?'마이크 다시 연결':'계속 풀기')+'</button>':active?'<button class="secondary" id="speed-pause">잠깐 멈추기</button>':''}${!feedback&&voice?'<button class="secondary" id="speed-keyboard">키보드로 계속</button>':''}${active?'<button class="secondary" id="speed-skip">모르겠어요</button>':''}<button class="secondary" id="speed-mute" aria-pressed="${muted}">${muted?'시계 소리 켜기':'시계 소리 끄기'}</button></div></section></section>`;
  document.getElementById('speed-exit').onclick=confirmExit;
  document.getElementById('speed-pause')?.addEventListener('click',pause);
  document.getElementById('speed-resume')?.addEventListener('click',resume);
  document.getElementById('speed-keyboard')?.addEventListener('click',useKeyboard);
  document.getElementById('speed-form')?.addEventListener('submit',ev=>{ev.preventDefault();const input=document.getElementById('speed-answer');const text=input.value;receive(text);if(session.phase==='question'){input.select();input.focus();}});
  document.getElementById('speed-skip')?.addEventListener('click',()=>{if(session.finish('skip')){cleanupRecognition();render();}});
  document.getElementById('speed-mute').onclick=()=>{muted=!muted;if(!muted)initAudio();const b=document.getElementById('speed-mute');b.textContent=muted?'시계 소리 켜기':'시계 소리 끄기';b.setAttribute('aria-pressed',String(muted));};
  lastSecond=-1;paintClock();
  if(active&&!connecting){if(voice)document.getElementById('speed-question').focus({preventScroll:true});else document.getElementById('speed-answer')?.focus({preventScroll:true});}
 }
 function confirmExit(){
  pause();const dialog=document.createElement('dialog');dialog.innerHTML='<h2>스피드 퀴즈를 그만할까요?</h2><p>지금까지의 결과를 보고 마치거나 계속 풀 수 있어요.</p><div class="dialog-actions"><button class="secondary" id="speed-continue">계속 풀기</button><button class="primary" id="speed-finish">결과 보고 마치기</button></div>';document.body.append(dialog);dialog.showModal();
  const close=()=>{dialog.close();dialog.remove();};
  dialog.querySelector('#speed-continue').onclick=()=>{close();resume();};
  dialog.querySelector('#speed-finish').onclick=()=>{close();stop();renderResult();};
  dialog.oncancel=()=>{dialog.remove();resume();};
 }
 function renderResult(){
  phase='speed-result';const count=session.items.filter(q=>q.correct).length;
  app.innerHTML=`<div class="intro"><div><span class="eyebrow">${CHAPTERS[key].name} · 1단계 · 문제당 ${answerSeconds}초</span><h1 tabindex="-1" id="speed-result-title">스피드 퀴즈 결과</h1><p class="sub">25문제 중 ${count}문제를 맞혔어요. ${session.items.length<25?`${session.items.length}문제를 풀고 마쳤어요.`:'끝까지 도전했어요!'}</p></div></div><section class="summary"><div class="score"><strong>${session.score()}</strong>점<small>한 문제에 4점 · 100점 만점</small></div><div><p>말이 잘못 인식됐거나 놓친 낱말을 풀이로 다시 배워요.</p><div class="result-actions"><button class="primary" id="speed-retry">새 스피드 퀴즈</button><button class="secondary" id="speed-change">다른 시대 선택</button><button class="secondary" id="speed-home">일반 퀴즈로 돌아가기</button></div></div></section><section><h2>정답과 풀이</h2><div class="reviews">${session.questions.map((q,i)=>{const item=session.items[i];return `<article class="panel review"><div class="question-top"><span class="qno">${i+1}번 · ${CHAPTERS[key].topics[q.topic]}</span><span class="status ${item?.correct?'':'wrong'}">${item?.correct?'정답':item?.reason==='timeout'?'시간 끝':item?'다시 살펴봐요':'풀지 않은 문제'}</span></div><h3>${escape(q.q)}</h3><p class="correct-answer review-answer"><strong>정답:</strong> ${escape(q.a)}</p><p class="explanation">${escape(q.why)}</p><span class="page">교과서 ${escape(q.page)}쪽</span></article>`;}).join('')}</div></section>`;
  document.getElementById('speed-retry').onclick=()=>setup(key);document.getElementById('speed-change').onclick=()=>setup(key);document.getElementById('speed-home').onclick=leave;
  window.scrollTo({top:0,behavior:'instant'});document.getElementById('speed-result-title').focus({preventScroll:true});
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&session&&['question','feedback'].includes(session.phase))pause();});
 window.addEventListener('pagehide',stop);
 return {entry,setup,stop,get session(){return session;}};
})();
