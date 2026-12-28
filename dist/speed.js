/* 1단계 교과서 문항만 쓰는 스피드 퀴즈. 브라우저와 Node 테스트에서 함께 사용합니다. */
const SPEED=(()=>{
 const core=typeof module!=='undefined'?require('./bank.js'):{shuffle,freshPick,isCorrect,normalizeAnswer};
 const beginner=typeof module!=='undefined'?require('./beginner.js'):BEGINNER;
 function createQuiz(key,bank,previous=[],rng=Math.random){
  if(!['three','goryeo','joseon','occupation'].includes(key))throw Error('공부할 시대를 선택해 주세요.');
  const records=bank.records??bank.FACTS;
  const shorts=bank.shortBank(2);
  const pool=bank.makeBank(2).map(q=>{
   const aliases=shorts.find(s=>s.sourceId===q.id||s.sourceId===q.id.replace(/^c-/,''));
   const easy=beginner.adapt({...q,cloze:undefined,type:'choice',options:[],accepted:aliases?.accepted??[]},key,records);
   return {...easy,id:`speed-${key}-${q.id}`,sourceId:q.id,chapter:key,type:'short',options:[],cloze:undefined};
  }).filter(q=>!/[.!?。]$/.test(q.a)&&!q.a.includes('·')&&!/와 |과 /.test(q.a)&&core.normalizeAnswer(q.a).length<=14&&!/^\d+년$/.test(q.a)&&!q.q.includes(q.a));
  const selected=[];
  for(let topic=0;topic<4;topic++){
   const count=topic===0?7:6;
   const part=core.freshPick(pool.filter(q=>q.topic===topic),count,previous,rng);
   if(part.length!==count)throw Error('이 시대의 문제 자료를 확인해 주세요.');
   selected.push(...part);
  }
  return core.shuffle(selected,rng);
 }
 function checkSpeech(q,text){
  // 정답을 포함했다는 이유만으로 긴 문장이나 부정문을 맞혔다고 하지 않습니다.
  const clean=String(text??'').normalize('NFKC').replace(/\s+/g,'').replace(/^(?:제답은|정답은|답은)/, '');
  const spokenNumbers={'팔만대장경':['8만 대장경'],'4군 6진':['사군 육진','4군 육진','사군 6진'],'28자':['스물여덟 글자','이십팔 자']};
  return core.isCorrect({...q,accepted:[...(q.accepted??[]),...(spokenNumbers[q.a]??[])]},clean);
 }
 class Session{
  constructor(questions,{answerMs=5000,feedbackMs=2000,correctMs=650,now=()=>performance.now()}={}){
   if(questions.length!==25||questions.some(q=>q.type!=='short'))throw Error('단답형 25문제가 필요해요.');
   if(!Number.isInteger(answerMs)||answerMs<5000||answerMs>15000||answerMs%1000!==0)throw Error('답변 시간은 5초부터 15초까지 선택해 주세요.');
   this.questions=questions;this.answerMs=answerMs;this.feedbackMs=feedbackMs;this.correctMs=correctMs;this.now=now;
   this.index=0;this.phase='ready';this.items=[];this.deadline=null;this.remaining=null;this.lastHeard='';this.spokenParts=[];
  }
  get question(){return this.questions[this.index];}
  start(){if(this.phase!=='ready')return false;this.phase='question';this.deadline=this.answerMs==null?null:this.now()+this.answerMs;return true;}
  answer(text){
   if(this.phase!=='question')return false;
   if(this.deadline!==null&&this.now()>=this.deadline){this.finish('timeout');return false;}
   this.lastHeard=String(text??'');
   if(!checkSpeech(this.question,text))return false;
   this.finish('correct',text);return true;
  }
  hear(text){
   if(this.phase!=='question')return false;
   const part=String(text??'').trim();if(!part)return false;
   this.spokenParts.push(part);this.spokenParts=this.spokenParts.slice(-32);
   // A pause may split one answer into several final speech results. Try recent
   // complete fragments, starting with the newest answer, without resetting time.
   for(let start=this.spokenParts.length-1;start>=0;start--){
    if(this.answer(this.spokenParts.slice(start).join(' ')))return true;
    if(this.phase!=='question')return false;
   }
   return false;
  }
  finish(reason,chosen=null){
   if(this.phase!=='question')return false;
   this.items.push({...this.question,chosen,correct:reason==='correct',reason});
   this.phase='feedback';this.deadline=this.now()+(reason==='correct'?this.correctMs:this.feedbackMs);return true;
  }
  advance(){
   if(this.phase!=='feedback')return false;
   if(this.index===this.questions.length-1){this.phase='done';this.deadline=null;return true;}
   this.index++;this.phase='question';this.lastHeard='';this.spokenParts=[];this.deadline=this.now()+this.answerMs;return true;
  }
  tick(){if(this.deadline===null||this.now()<this.deadline)return false;return this.phase==='question'?this.finish('timeout'):this.phase==='feedback'?this.advance():false;}
  pause(){if(!['question','feedback'].includes(this.phase))return false;this.resumePhase=this.phase;this.remaining=this.deadline===null?null:Math.max(0,this.deadline-this.now());this.phase='paused';this.deadline=null;return true;}
  resume(){if(this.phase!=='paused')return false;this.phase=this.resumePhase;this.deadline=this.remaining===null?null:this.now()+this.remaining;return true;}
  score(){return this.items.filter(q=>q.correct).length*4;}
 }
 return {createQuiz,checkSpeech,Session};
})();
if(typeof module!=='undefined')module.exports=SPEED;
