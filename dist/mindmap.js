/* 제공된 교과서 자료를 나라별로 정리합니다. 견학 장소·소장처 등의 정보는 넣지 않습니다. */
const STUDY_MAP=(()=>{
 const core=typeof module!=='undefined'?require('./bank.js'):{FACTS,photoBank};
 const goryeo=typeof module!=='undefined'?require('./goryeo.js'):GORYEO;
 const joseon=typeof module!=='undefined'?require('./joseon.js'):JOSEON;
 const easy=typeof module!=='undefined'?require('./beginner.js'):BEGINNER;
 const records={three:core.FACTS,goryeo:goryeo.records,joseon:joseon.records};
 function fact(chapter,id,label){
  const source=records[chapter].find(q=>q.id===id);if(!source)throw Error(`교과서 자료를 찾지 못했어요: ${id}`);
  const q=easy.adapt({...source,type:'choice',cloze:undefined},chapter,records[chapter]);
  return {label:label??q.a,chapter,sourceId:id,children:[{label:q.why,page:q.page,chapter,sourceId:id}]};
 }
 function photo(key,label){const q=core.photoBank(2).find(q=>q.id===`photo2-${key}`);if(!q)throw Error(key);return {label:label??q.a,chapter:'three',sourceId:q.id,children:[{label:q.why,page:q.page,chapter:'three',sourceId:q.id}]};}
 function note(label,text,page){return {label,chapter:'three',children:[{label:text,page,chapter:'three'}]};}
 const group=(label,children)=>({label,children});
 const maps={
  goguryeo:{name:'고구려',chapter:'three',scope:'32~49',root:group('고구려',[
   group('나라의 시작',[fact('three','f0-1','주몽과 졸본')]),
   group('땅을 넓힌 왕',[fact('three','f0-6','광개토 대왕'),fact('three','f0-7','장수왕과 평양')]),
   group('백성의 생활',[fact('three','f2-8','진대법'),fact('three','f2-11','씨름을 즐긴 사람들'),photo('hunting','사냥과 무예')]),
   group('문화와 유물',[fact('three','f3-1'),note('고분 벽화','고구려 사람들은 무덤의 벽과 천장에 여러 그림을 그렸어요. 그림으로 그때의 생활 모습을 알 수 있어요.','44')])
  ])},
  baekje:{name:'백제',chapter:'three',scope:'32~49',root:group('백제',[
   group('나라의 시작',[fact('three','f0-2','온조와 한강 유역')]),
   group('나라의 발전',[fact('three','f0-5','근초고왕'),note('바닷길 교류','백제는 중국, 한반도 남부, 왜(일본)를 잇는 바닷길을 마련해 교류했어요.','33')]),
   group('일본과 교류',[fact('three','f1-3','유교와 불교를 전함'),note('칠지도','칠지도에는 백제가 왜의 왕에게 칼을 전해 준다는 내용이 새겨져 있어요.','33')]),
   group('문화와 유물',[fact('three','f3-2'),fact('three','f3-3'),fact('three','f3-4')])
  ])},
  silla:{name:'신라',subtitle:'통일신라 포함',chapter:'three',scope:'32~49',root:group('신라·통일신라',[
   group('시작과 발전',[fact('three','f0-3','혁거세와 경주'),fact('three','f0-8','진흥왕과 한강 유역')]),
   group('삼국 통일',[fact('three','f0-10','당과 동맹, 그리고 전쟁')]),
   group('사람들의 생활',[fact('three','f2-1','골품제'),fact('three','f2-10','주령구 놀이')]),
   group('당과 교류',[fact('three','f1-4','신라방'),fact('three','f1-6','장보고와 청해진'),fact('three','f1-7','최치원'),fact('three','f1-8','혜초'),fact('three','f1-9','왕오천축국전')]),
   group('신라의 문화',[fact('three','f3-5'),photo('crown','금관총 금관')]),
   group('통일신라의 문화',[fact('three','f3-7','불국사와 석굴암'),fact('three','f3-8','삼층 석탑과 다보탑'),fact('three','f3-9','무구정광대다라니경')])
  ])},
  gaya:{name:'가야',chapter:'three',scope:'32~49',root:group('가야',[
   group('가야의 시작',[fact('three','f0-4','수로')]),
   group('어디에 있었을까?',[fact('three','f0-9','낙동강 하류')]),
   group('철과 교류',[note('풍부한 철','가야는 철이 풍부해 철기 문화가 발달했어요. 백제·신라와 중국·왜 등과 교류하며 성장했어요.','34'),note('덩이쇠','가야는 덩이쇠로 여러 철제 도구를 만들고, 덩이쇠를 화폐로도 사용했어요.','34')]),
   group('가야의 문화',[fact('three','f3-6','판갑옷과 투구'),note('고분에서 나온 유물','가야의 큰 무덤에서는 금동관, 갑옷, 칼, 토기 등이 나왔어요.','46')]),
   group('가야의 변화',[note('신라에 흡수됨','가야의 여러 나라가 하나로 합쳐지지 못한 가운데 신라에 흡수되었어요.','34')])
  ])},
  balhae:{name:'발해',chapter:'three',scope:'32~49',root:group('발해',[
   group('나라의 시작',[fact('three','f0-11','대조영과 고구려 유민')]),
   group('나라의 발전',[fact('three','f1-10','해동성국')]),
   group('주변 나라와 교류',[note('여러 지역으로 가는 길','발해는 당·신라·거란 등 주변 지역으로 가는 교통로를 만들고 활발하게 교류했어요.','38'),fact('three','f1-11','소그드 은화')]),
   group('고구려를 이은 문화',[fact('three','f3-10','고구려 문화와 중국 문화'),note('석등과 수막새','발해 석등의 연꽃 모양 조각은 고구려 문화의 특징을 이었어요. 발해의 수막새도 고구려의 수막새와 닮았어요.','48')])
  ])},
  goryeo:{name:'고려',chapter:'goryeo',scope:'52~67',root:group('고려',[
   group('나라의 시작',[fact('goryeo','g-f0-0','왕건과 고려 건국'),fact('goryeo','g-f0-1','수도 개경'),fact('goryeo','g-f0-5','후삼국')]),
   group('나라를 다스리는 방법',[fact('goryeo','g-f0-7','유교'),fact('goryeo','g-f0-8','과거제'),fact('goryeo','g-f0-11','무신 정변')]),
   group('외침에 맞선 사람들',[fact('goryeo','g-f0-9','서희의 외교 담판'),fact('goryeo','g-f0-10','강감찬의 귀주 대첩'),fact('goryeo','g-f0-12','강화도로 수도를 옮김'),fact('goryeo','g-f0-13','몽골과 화친')]),
   group('교류와 생활의 변화',[fact('goryeo','g-f1-0','벽란도'),fact('goryeo','g-f1-2','송과 교류'),fact('goryeo','g-f1-4','고려와 코리아'),fact('goryeo','g-f1-9','목화'),fact('goryeo','g-f1-12','상추쌈')]),
   group('신분과 가족',[fact('goryeo','g-f2-0','양인과 천인'),fact('goryeo','g-f2-2','농민'),fact('goryeo','g-f2-3','노비'),fact('goryeo','g-f2-6','재산을 나누어 받기'),fact('goryeo','g-f2-9','여성의 생활')]),
   group('불교와 인쇄술',[fact('goryeo','g-f3-0','불교'),fact('goryeo','g-f3-1','연등회'),fact('goryeo','g-f3-2','팔관회'),fact('goryeo','g-f3-4','팔만대장경'),fact('goryeo','g-f3-6','금속 활자'),fact('goryeo','g-f3-7','직지')]),
   group('고려청자',[fact('goryeo','g-f3-8','푸른 빛깔의 청자'),fact('goryeo','g-f3-9','상감 기법'),fact('goryeo','g-f3-10','투각')])
  ])},
  joseon:{name:'조선',chapter:'joseon',scope:'72~85, 87~91',root:group('조선',[
   group('나라의 시작',[fact('joseon','j-f0-0','이성계'),fact('joseon','j-f0-1','1392년'),fact('joseon','j-f0-2','유교')]),
   group('새 수도 한양',[fact('joseon','j-f0-4','한양'),fact('joseon','j-f0-7','경복궁'),fact('joseon','j-f0-8','종묘'),fact('joseon','j-f0-9','사직단')]),
   group('주변 나라와의 관계',[fact('joseon','j-f0-10','명과 교류'),fact('joseon','j-f0-11','4군 6진'),fact('joseon','j-f0-12','쓰시마섬 정벌')]),
   group('전쟁과 사람들',[fact('joseon','j-f0-13','임진왜란'),fact('joseon','j-f0-14','이순신과 수군'),fact('joseon','j-f0-15','의병'),fact('joseon','j-f0-17','병자호란'),fact('joseon','j-f0-18','남한산성'),fact('joseon','j-f0-20','김상헌'),fact('joseon','j-f0-21','최명길')]),
   group('유교와 교육',[fact('joseon','j-f1-0','경국대전'),fact('joseon','j-f1-5','삼강행실도'),fact('joseon','j-f1-8','서당'),fact('joseon','j-f1-12','성균관'),fact('joseon','j-f1-14','과거')]),
   group('신분과 생활',[fact('joseon','j-f2-0','부모에게서 물려받은 신분'),fact('joseon','j-f2-1','양인'),fact('joseon','j-f2-2','천인(천민)'),fact('joseon','j-f2-4','중인'),fact('joseon','j-f2-5','상민'),fact('joseon','j-f2-14','승경도놀이')]),
   group('글자와 책, 도자기',[fact('joseon','j-f3-1','훈민정음'),fact('joseon','j-f3-6','농사직설'),fact('joseon','j-f3-8','향약집성방'),fact('joseon','j-f3-11','분청사기'),fact('joseon','j-f3-12','백자')]),
   group('과학 기구',[fact('joseon','j-f3-13','혼천의'),fact('joseon','j-f3-14','자격루'),fact('joseon','j-f3-15','앙부일구'),fact('joseon','j-f3-16','측우기')])
  ])}
 };
 // The 신라 folder contains the full Three Kingdoms unit. Country subtrees are
 // copied into one folder-level map so unfolding never shares mutable nodes.
 maps.three={name:'삼국시대',subtitle:'신라 폴더',chapter:'three',scope:'32~49',root:group('삼국시대',
  ['goguryeo','baekje','silla','gaya','balhae'].map(key=>JSON.parse(JSON.stringify(maps[key].root))))};
 const choices=['three','goryeo','joseon'];
 const nodeWidth=depth=>depth===0?170:depth===1?190:depth===2?220:310;
 const nodeX=depth=>{let x=32;for(let i=0;i<depth;i++)x+=nodeWidth(i)+50;return x;};
 // Stable IDs and inherited chapter/color avoid mixing sources or branches.
 for(const [key,map] of Object.entries(maps)){
  function assign(node,path,depth=0,color=0){node.id=`map-${key}-${path}`;node.depth=depth;node.chapter??=map.chapter;node.color=color;node.children??=[];node.children.forEach((child,i)=>assign(child,`${path}-${i}`,depth+1,depth===0?i:color));}
  assign(map.root,'root');
 }
 class Tree{
  constructor(key){if(!maps[key])throw Error('나라를 선택해 주세요.');this.map=maps[key];this.root=this.map.root;this.expanded=new Set();this.selected=this.root.id;this.byId=new Map();this.parents=new Map();const visit=(node,parent)=>{this.byId.set(node.id,node);if(parent)this.parents.set(node.id,parent.id);node.children.forEach(c=>visit(c,node));};visit(this.root);}
  visible(){const list=[];const visit=node=>{list.push(node);if(this.expanded.has(node.id))node.children.forEach(visit);};visit(this.root);return list;}
  collapse(id){const node=this.byId.get(id);if(!node)return false;const visit=n=>{this.expanded.delete(n.id);n.children.forEach(visit);};visit(node);this.selected=id;return true;}
  toggle(id){const node=this.byId.get(id);if(!node?.children.length||!this.visible().some(n=>n.id===id))return false;if(this.expanded.has(id))return this.collapse(id);this.expanded.add(id);this.selected=node.children[0].id;return true;}
  next(){const visible=this.visible();const selected=this.byId.get(this.selected);const closed=node=>node.children.length&&!this.expanded.has(node.id);let target=visible.find(n=>n.id===this.selected&&closed(n));if(!target&&selected){const descendants=[];const visit=n=>{if(this.expanded.has(n.id))n.children.forEach(c=>{descendants.push(c);visit(c);});};visit(selected);target=descendants.find(closed);}target??=visible.find(closed);if(!target)return false;return this.toggle(target.id);}
  reset(){this.expanded.clear();this.selected=this.root.id;}
  trail(id=this.selected){const list=[];while(id){list.unshift(this.byId.get(id));id=this.parents.get(id);}return list;}
 }
 function layout(tree,heights={}){
  const gap=18,positions=new Map();
  const nodeHeight=n=>heights[n.id]??(n.children.length?64:110);
  const subtree=n=>{if(!tree.expanded.has(n.id))return nodeHeight(n);return Math.max(nodeHeight(n),n.children.reduce((sum,c)=>sum+subtree(c),0)+gap*(n.children.length-1));};
  function place(node,top){const height=subtree(node),own=nodeHeight(node);positions.set(node.id,{id:node.id,x:nodeX(node.depth),y:top+(height-own)/2,width:nodeWidth(node.depth),height:own});if(tree.expanded.has(node.id)){const total=node.children.reduce((s,c)=>s+subtree(c),0)+gap*(node.children.length-1);let childTop=top+(height-total)/2;for(const child of node.children){place(child,childTop);childTop+=subtree(child)+gap;}}}
  place(tree.root,32);
  const edges=[];for(const n of tree.visible())if(tree.expanded.has(n.id))for(const child of n.children)edges.push({from:n.id,to:child.id,color:child.color});
  return {positions,edges,width:Math.max(...Array.from(positions.values(),p=>p.x+p.width))+32,height:subtree(tree.root)+64};
 }
 return {maps,choices,nodeWidth,Tree,layout};
})();
if(typeof module!=='undefined')module.exports=STUDY_MAP;
