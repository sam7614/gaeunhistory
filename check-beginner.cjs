const assert=require('node:assert/strict');
const core=require('./dist/bank.js'),goryeo=require('./dist/goryeo.js'),joseon=require('./dist/joseon.js'),beginner=require('./dist/beginner.js');
for(const [key,b] of [['three',core],['goryeo',goryeo],['joseon',joseon],['occupation',require('./dist/occupation')]]){
 const sources=b.FACTS??b.records;
 // Check the full first-stage pool, not just one random exam.
 for(const raw of [...b.makeBank(2).map(q=>({...q,type:'choice',cloze:undefined,options:[q.a,...q.wrong]})),...b.shortBank(2),...b.photoBank(2)]){
  const before=JSON.stringify(raw),q=beginner.adapt(raw,key,sources);
  assert.equal(JSON.stringify(raw),before,'The source used by other stages must stay unchanged.');
  assert(q.beginner);assert.equal(q.id,raw.id);assert.equal(q.page,raw.page);
  for(const text of [q.q,q.cloze,q.why,...q.options])assert(!/현존하는|편찬한|도읍|기행문|달나라|남극/.test(text??''),q.id);
  if(q.photo){assert.equal(q.a,raw.a);assert.equal(q.image,raw.image);assert.equal(q.exactName,raw.exactName);}
  if(q.cloze){assert.equal(q.cloze.split('{{blank}}').length,2);assert(!q.cloze.includes(q.a));assert.equal(q.q,'문장의 빈칸에 알맞은 말을 쓰세요.');}
  if(q.type==='choice'){assert.equal(q.options.length,4);assert(q.options.includes(q.a));assert.equal(new Set(q.options).size,4);assert(q.q.length<95,q.q);}
  assert(core.isCorrect(q,q.a));
 }
 for(let round=0;round<10;round++){
  const raw=b.createMixedExam(2),exam=raw.map(q=>beginner.adapt(q,key,sources));
  assert.equal(exam.length,['joseon','occupation'].includes(key)?50:30);assert(exam.every(q=>q.chapter===key));
  const answers=Object.fromEntries(exam.map(q=>[q.id,q.type==='short'?q.a.replaceAll(' ','')+'입니다.':q.a]));
  assert.equal(core.gradeExam(exam,answers,b.topics??b.TOPICS).score,100);
 }
 console.log(`${key}: complete beginner pool, short sentences, plain vocabulary, textbook names, original-data immutability and grading passed.`);
}
const record=core.FACTS.find(q=>q.a==='왕오천축국전');
assert.equal(beginner.adapt({...record,id:'c-'+record.id,type:'choice'},'three',core.FACTS).q,'혜초가 인도와 서역을 여행하고 쓴 책은 무엇인가요?');
const port=goryeo.records.find(q=>q.a==='벽란도');
assert.equal(beginner.adapt({...port,type:'choice'},'goryeo',goryeo.records).q,'여러 나라 상인들이 드나들며 물건을 사고판 항구는 어디인가요?');
