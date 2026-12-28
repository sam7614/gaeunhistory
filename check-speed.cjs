const assert=require('node:assert/strict');
const speed=require('./dist/speed.js'),core=require('./dist/bank.js');
const banks={three:core,goryeo:require('./dist/goryeo.js'),joseon:require('./dist/joseon.js'),occupation:require('./dist/occupation.js')};
for(const [key,bank] of Object.entries(banks)){
 let previous=[];
 for(let i=0;i<25;i++){
  const qs=speed.createQuiz(key,bank,previous);
  assert.equal(qs.length,25);assert.equal(new Set(qs.map(q=>q.id)).size,25);
  assert(qs.every(q=>q.chapter===key&&q.type==='short'&&q.beginner&&!q.photo&&!q.cloze&&q.options.length===0));
  assert.deepEqual([0,1,2,3].map(t=>qs.filter(q=>q.topic===t).length),[7,6,6,6]);
  assert(qs.every(q=>!q.q.includes(q.a)));assert(qs.every(q=>!/^\d+년$/.test(q.a)));
  assert(!previous.length||qs.some(q=>!previous.includes(q.id)));
  for(const q of qs){assert(speed.checkSpeech(q,q.a));assert(speed.checkSpeech(q,'정답은 '+q.a+'입니다.'));assert(!speed.checkSpeech(q,q.a+'이 아닙니다'));}
  previous=qs.map(q=>q.id);
 }
 console.log(`${key}: 25 unique short first-stage questions, chapter isolation, four topics and repeated quiz variety passed.`);
}
const questions=speed.createQuiz('joseon',banks.joseon);
let now=0;const session=new speed.Session(questions,{now:()=>now});
assert(!session.answer(questions[0].a));session.start();assert.equal(session.deadline,5000);
assert(!session.answer('틀린 답'));assert.equal(session.phase,'question');
now=1200;assert(session.answer(questions[0].a));assert.equal(session.items.length,1);
assert(!session.answer(questions[0].a));now+=650;session.tick();assert.equal(session.index,1);
now+=1000;session.pause();const saved=session.remaining;now+=20000;session.tick();assert.equal(session.phase,'paused');session.resume();assert.equal(session.deadline,now+saved);
now=session.deadline;assert(!session.answer(session.question.a));assert.equal(session.items.at(-1).reason,'timeout');
now+=2000;session.tick();
while(session.phase!=='done'){if(session.phase==='question')assert(session.answer(session.question.a));now=session.deadline;session.tick();}
assert.equal(session.items.length,25);assert.equal(session.score(),96);
assert(speed.checkSpeech({type:'short',a:'훈민정음 언해본'},'훈민정음'));
assert(speed.checkSpeech({type:'short',a:'천인'},'천민입니다'));
assert(speed.checkSpeech({type:'short',a:'팔만대장경'},'8만 대장경'));
assert(speed.checkSpeech({type:'short',a:'4군 6진'},'사군 육진'));
assert(!speed.checkSpeech({type:'short',a:'천인'},'천인이 아니고 양반'));
assert.throws(()=>speed.createQuiz('other',banks.joseon));
console.log('5-second deadline, wrong/correct answers, duplicate results, pause/resume, timeout, 25-question completion, score and aliases passed.');
for(let seconds=5;seconds<=15;seconds++){
 let time=0;const game=new speed.Session(questions,{answerMs:seconds*1000,now:()=>time});game.start();
 const deadline=game.deadline;
 for(let i=1;i<=3;i++){time=i*1000;assert(!game.hear('틀린 답'));assert.equal(game.phase,'question');assert.equal(game.index,0);assert.equal(game.deadline,deadline);}
 time=deadline-1;assert(game.hear(game.question.a.split('').join(' ')));assert.equal(game.items[0].correct,true);
 time=game.deadline;game.tick();assert.equal(game.deadline,time+seconds*1000);assert.deepEqual(game.spokenParts,[]);
 time=game.deadline;assert(!game.hear(game.question.a));assert.equal(game.items[1].reason,'timeout');
}
for(const value of [4000,16000,5500,null,NaN])assert.throws(()=>new speed.Session(questions,{answerMs:value}));
let time=0;const fragmented=new speed.Session(questions.map((q,i)=>i===0?{...q,a:'청자 어룡형 주전자'}:q),{now:()=>time});fragmented.start();
assert(!fragmented.hear('청 자 어'));time=1000;assert(!fragmented.hear('룡 형'));time=2000;assert(fragmented.hear('주 전 자'));
assert.equal(fragmented.items.length,1);assert(!fragmented.hear('주전자'));
const longName='금동 연가 7년명 여래 입상';
const letters=new speed.Session(questions.map((q,i)=>i===0?{...q,a:longName}:q),{now:()=>time});letters.start();
const syllables=Array.from(longName.replaceAll(' ',''));
for(let i=0;i<syllables.length;i++)assert.equal(letters.hear(syllables[i]),i===syllables.length-1);
assert(speed.checkSpeech({type:'short',a:'천인'},'정 답 은 천 인 입 니 다'));
console.log('All 11 durations (5–15 seconds), repeated wrong attempts, final-millisecond answers, fragment joining and whitespace-insensitive grading passed.');
