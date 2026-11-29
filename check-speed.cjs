const assert=require('node:assert/strict');
const speed=require('./dist/speed.js'),core=require('./dist/bank.js');
const banks={three:core,goryeo:require('./dist/goryeo.js'),joseon:require('./dist/joseon.js')};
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
