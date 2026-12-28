const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const b=require('./dist/occupation'),core=require('./dist/bank'),easy=require('./dist/beginner'),speed=require('./dist/speed');
assert.equal(b.records.length,77);assert.equal(b.applications.length,24);assert.equal(b.photos.length,32);assert.equal(b.photoBank(2).length,11);
const allText=[...b.records,...b.applications].map(q=>[q.q,q.a,q.cloze,q.why,...q.wrong].join(' ')).join('\n');
assert(!/경국대전|왕건|세종|고구려|골품제|삼국 통일|1945|8·15|박물관|소장처/.test(allText),'Questions stay within the uploaded unit.');
for(const f of b.records){assert.equal(f.cloze.split('{{blank}}').length,2);assert(!f.cloze.includes(f.a));assert.equal(new Set([f.a,...f.wrong]).size,4);assert(f.q.length<95);}
for(const p of b.photos){assert(fs.existsSync(path.join(__dirname,'dist',p.image)));assert(+p.page>=117&&+p.page<=132);assert(p.source.startsWith('일제강점기/'));}
for(const level of [2,3,4]){
 let previous=[],seen=new Set();const plan=b.plan(level);
 for(let round=0;round<20;round++){
  const raw=b.createMixedExam(level,previous);const qs=level===2?raw.map(q=>easy.adapt(q,'occupation',b.records)):raw;
  assert.equal(qs.length,level===2?50:30);assert.equal(new Set(qs.map(q=>q.id)).size,qs.length);
  assert(qs.every(q=>q.chapter==='occupation'&&q.id.startsWith('o-')));
  for(let t=0;t<4;t++){
   assert.equal(qs.filter(q=>q.topic===t&&q.photo).length,plan.photo[t]);
   assert.equal(qs.filter(q=>q.topic===t&&q.cloze).length,plan.short[t]);
   assert.equal(qs.filter(q=>q.topic===t&&q.type==='choice').length,plan.choice[t]);
  }
  for(const q of qs){
   if(q.type==='choice'){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert(q.options.includes(q.a));}
   else {assert(core.isCorrect(q,q.a.replaceAll(' ','')));assert(core.isCorrect(q,q.a+'입니다.'));assert(!core.isCorrect(q,'모르겠어요'));}
   assert(+q.page.match(/\d+/)[0]>=118&&+q.page.match(/\d+/)[0]<=132);
  }
  assert.equal(core.gradeExam(qs,Object.fromEntries(qs.map(q=>[q.id,q.a])),b.topics).score,100);
  assert.equal(core.gradeExam(qs,{},b.topics).score,0);
  if(previous.length)assert(qs.some(q=>!previous.includes(q.id)));
  qs.forEach(q=>seen.add(q.id));previous=qs.map(q=>q.id);
 }
 console.log(`Occupation stage ${level-1}: counts, topic balance, cloze/photo names, grading, source scope and retry variety passed (${seen.size} sampled IDs).`);
}
for(const name of ['대중가요','교육']){
 const q={a:name,type:'short'};for(const text of [name,name+'입니다.',name+'예요'])assert(core.isCorrect(q,text));assert(!core.isCorrect(q,name.slice(0,-1)));assert(!core.isCorrect(q,name+'가 아닙니다'));
}
const celadon=b.photoBank(2).find(q=>q.key==='celadon');assert(core.isCorrect(celadon,'청자모자원숭이모양연적'));assert(!core.isCorrect(celadon,'청자'));
const speak=speed.createQuiz('occupation',b);assert.equal(speak.length,25);assert(speak.every(q=>q.chapter==='occupation'&&!q.q.includes(q.a)));
assert.throws(()=>b.createMixedExam(5));
console.log('Occupation source facts, 32 photos, natural words ending in 요, 25 first-stage speed questions and invalid stages passed.');
