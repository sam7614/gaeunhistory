const assert=require('node:assert/strict');
const study=require('./dist/mindmap.js');
const fs=require('node:fs'),path=require('node:path');
const audit=require('./docs/mindmap-photo-audit.json');
assert.equal(audit.reviewedPages.length,53);
assert.equal(new Set(audit.reviewedPages.map(p=>p.source)).size,53);
assert.equal(audit.photos.length,81);
assert.deepEqual(audit.counts,{three:43,goryeo:18,joseon:20});
assert.deepEqual(audit.missingSourcePages.joseon,[86]);
assert.equal(audit.photos.filter(p=>!p.previouslyLinked).length,45);
assert.deepEqual(study.choices,['three','goryeo','joseon','occupation']);
for(const key of study.choices){
 const tree=new study.Tree(key),all=[...tree.byId.values()];
 assert.deepEqual(tree.visible().map(n=>n.id),[tree.root.id]);
 assert.equal(new Set(all.map(n=>n.id)).size,all.length);
 assert(all.every(n=>n.chapter===key));
 assert(!all.some(n=>/박물관|소장처|세계유교문화|사군자/.test(n.label)));
 assert(!tree.toggle(all.find(n=>n.depth===2).id),'Hidden nodes cannot expand.');
 assert(tree.toggle(tree.root.id));
 assert.equal(tree.visible().length,1+tree.root.children.length);
 assert(tree.visible().every(n=>n.depth<=1));
 const first=tree.root.children[0];
 assert(tree.toggle(first.id));
 assert(tree.visible().some(n=>n.depth===2));
 assert(tree.root.children.slice(1).every(n=>!tree.expanded.has(n.id)));
 assert(tree.collapse(tree.root.id));assert.equal(tree.visible().length,1);assert.equal(tree.expanded.size,0);
 let steps=0;
 while(tree.next()){
  steps++;assert.equal(tree.expanded.size,steps);assert(steps<500);
  const layout=study.layout(tree);
  assert.equal(layout.edges.length,tree.visible().length-1);
  for(const p of layout.positions.values())for(const n of [p.x,p.y,p.width,p.height])assert(Number.isFinite(n)&&n>=0);
  const byDepth=new Map();
  for(const n of tree.visible()){const p=layout.positions.get(n.id);const list=byDepth.get(n.depth)??[];list.push(p);byDepth.set(n.depth,list);}
  for(const list of byDepth.values()){list.sort((a,b)=>a.y-b.y);for(let i=1;i<list.length;i++)assert(list[i].y>=list[i-1].y+list[i-1].height);}
 }
 assert.equal(tree.visible().length,all.length);assert.equal(steps,all.filter(n=>n.children.length).length);
 assert(!tree.next());
 assert(tree.trail().every(Boolean));
 tree.reset();assert.equal(tree.visible().length,1);assert.equal(tree.selected,tree.root.id);
 console.log(`${key}: initial root only, one-level expansion, branch isolation, collapse/reset, progressive reveal, finite layout and ${all.length} textbook nodes passed.`);
}
const expectedTopics={
 three:['고대 국가의 발전','주변 나라와의 교류','고대 국가 사람들의 생활','고대 국가의 문화'],
 goryeo:['고려의 건국과 나라의 발전','고려의 대외 교류','고려 사람들의 생활','생활에 영향을 준 불교','고려의 문화'],
 joseon:['조선 전기의 건국과 대외 관계','유교가 다스림과 생활에 준 영향','조선 사람들의 신분과 생활','조선 전기의 문화와 과학'],
 occupation:['일제의 침략에 대한 저항','일제의 통치와 사람들의 고통','나라를 되찾으려는 노력','도시와 일상생활의 변화','더 나은 세상을 만들려는 노력']
};
const expectedRoots={three:'경쟁하고 교류하며 발전한 고대 국가',goryeo:'다양성을 품은 고려',joseon:'유교 문화가 발달한 조선',occupation:'일제의 침략과 광복을 위한 노력'};
for(const key of study.choices){
 const tree=new study.Tree(key),nodes=[...tree.byId.values()];
 assert.equal(tree.root.label,expectedRoots[key]);
 assert.deepEqual(tree.root.children.map(n=>n.label),expectedTopics[key]);
 assert(nodes.filter(n=>!n.children.length).every(n=>n.depth===3&&n.page&&n.label.length<145),'Each explanation has a textbook page and stays concise.');
 assert(nodes.filter(n=>n.depth===2).every(n=>n.children.length>0),'Every concept explains its meaning.');
 const pictures=nodes.filter(n=>n.image);
 assert.equal(pictures.length,{three:43,goryeo:18,joseon:20,occupation:32}[key]);
 assert.equal(new Set(pictures.map(n=>n.image)).size,pictures.length);
 for(const picture of pictures){
  assert(picture.alt.includes(picture.label)&&picture.page);
  assert(picture.image.startsWith(key==='three'?'photos/':`photos/${key}/`));
  if(key==='three')assert(!/photos\/(goryeo|joseon)\//.test(picture.image));
  assert(fs.existsSync(path.join(__dirname,'dist',picture.image)));
  const entry=(key==='occupation'?require('./dist/occupation-photos'):audit.photos).find(p=>p.image===picture.image&&(key==='occupation'||p.chapter===key));
  assert(entry,`Missing textbook audit record: ${picture.image}`);
  assert.equal(picture.label,entry.label);
  assert.equal(picture.page,entry.page);
  assert.equal(tree.byId.get(tree.parents.get(picture.id)).label,entry.concept);
  if(key!=='occupation'){const reviewed=audit.reviewedPages.find(p=>p.source===entry.source);assert(reviewed&&reviewed.chapter===key&&reviewed.linkedImages.includes(picture.image));}
 }
 if(key==='goryeo'){
  const teapot=pictures.find(n=>n.image.endsWith('/g-teapot.jpg'));
  assert.equal(teapot.label,'청자 어룡형 주전자');
  assert.equal(tree.byId.get(tree.parents.get(teapot.id)).label,'교과서에 나온 고려청자');
 }
 const text=nodes.map(n=>n.label).join('\n');
 assert(!/정답|벌칙이 적혀 있어요.*적어요|사진에 나온.*전체 이름을 적어요/.test(text),'Study notes must not contain quiz-answer instructions.');
 if(key==='joseon')assert(nodes.every(n=>n.page!=='86'));
}
for(const photo of audit.photos)assert([...new study.Tree(photo.chapter).byId.values()].some(n=>n.image===photo.image),'Every catalogued photo is reachable from a study branch.');
assert([...new study.Tree('goryeo').byId.values()].some(n=>n.label.includes('고인돌')&&n.label.includes('이전 시대')),'The prehistoric review photo must not be presented as a Goryeo artifact.');
assert.throws(()=>new study.Tree('unknown'));
console.log('All four folder-level study maps passed.');
