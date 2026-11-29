const assert=require('node:assert/strict');
const fs=require('node:fs');
const core=require('./dist/bank.js');
const b=require('./dist/joseon.js');
assert.deepEqual(b.records.reduce((a,q)=>(a[q.topic]++,a),[0,0,0,0]),[24,19,18,19]);
for(const stage of [1,2,3]){
 const level=stage+1,p=b.plan(level),seen=new Set();let previous=[];
 for(let round=0;round<60;round++){
  const exam=b.createMixedExam(level,previous),count=stage===1?50:30;
  assert.equal(exam.length,count);assert.equal(new Set(exam.map(q=>q.id)).size,count);
  assert(exam.every(q=>q.chapter==='joseon'&&q.id.startsWith('j-')));
  for(let t=0;t<4;t++)for(const [key,test] of [['short',q=>q.cloze],['choice',q=>q.type==='choice'],['photo',q=>q.photo]])assert.equal(exam.filter(q=>q.topic===t&&test(q)).length,p[key][t]);
  for(const q of exam){
   seen.add(q.id);assert(q.why&&q.page&&!q.page.split(/[,~]/).includes('86'));
   if(q.cloze){assert.equal(q.cloze.split('{{blank}}').length,2);assert(!q.cloze.includes(q.a));assert(!exam.some(other=>other.id===q.sourceId));}
   if(q.type==='choice'){assert(q.options.includes(q.a));assert.equal(new Set(q.options).size,4);assert(!q.cloze);}
   if(q.photo){assert(q.exactName);assert.equal(q.type,'short');assert(fs.existsSync('dist/'+q.image));}
  }
  const answers=Object.fromEntries(exam.map(q=>[q.id,q.type==='short'?q.a.replaceAll(' ','')+'입니다.':q.a]));
  assert.equal(core.gradeExam(exam,answers,b.topics).score,100);
  delete answers[exam[0].id];assert.equal(core.gradeExam(exam,answers,b.topics).score,Math.round((count-1)/count*100));
  assert.equal(core.gradeExam(exam,{},b.topics).score,0);
  assert(!previous.length||!exam.every(q=>previous.includes(q.id)));
  previous=exam.map(q=>q.id);
 }
 console.log(`Joseon stage ${stage}: ${p.count} questions, types, topics, unique IDs, retry variety and grading passed (${seen.size} different questions sampled).`);
}
for(const q of b.photoBank(2)){
 assert(core.isCorrect(q,q.a.replaceAll(' ','')));
 assert(!core.isCorrect(q,'모르겠어요'));
 if(q.a.includes('분청사기'))for(const a of ['분청사기','병','물고기무늬 병'])assert(!core.isCorrect(q,a));
 if(q.a.startsWith('백자'))for(const a of ['백자','병'])assert(!core.isCorrect(q,a));
}
for(const value of [0,1,5,1.5])assert.throws(()=>b.createMixedExam(value));
// Every ordinary record can be a cloze; all available source pages are represented.
assert.equal(b.shortBank(2).length,80);
const pages=new Set([...b.records,...b.applications,...b.photoBank(2)].flatMap(q=>q.page.split(/[,~]/)));
for(const page of ['74','75','76','77','78','79','80','81','82','84','85','87','88','89','90'])assert(pages.has(page));
console.log('Photo full names, whitespace tolerance, page coverage and input validation passed.');

// Exclude modern museum visits, caption-only trivia and vocabulary not stated in the supplied lesson.
for(const level of [2,3,4])for(const q of [...b.makeBank(level),...b.shortBank(level),...b.photoBank(level)]){
 const text=[q.q,q.a,q.cloze,q.why,...(q.wrong??[])].join(' ');
 assert(!/박물관|안동|명륜당|사군자/.test(text),q.id);
}
console.log('Excluded museum-location questions and incidental caption trivia in every question type.');
