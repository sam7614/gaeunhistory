const assert=require('node:assert/strict');
const study=require('./dist/mindmap.js');
assert.deepEqual(study.choices,['three','goryeo','joseon']);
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
const ancient=new study.Tree('three');assert.deepEqual(ancient.root.children.map(n=>n.label),['고구려','백제','신라·통일신라','가야','발해']);
assert.throws(()=>new study.Tree('unknown'));
console.log('All three folder-level study maps passed.');
