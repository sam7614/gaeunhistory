const MindmapUI=(()=>{
 const colors=['#1c46d7','#0b766e','#b15b12','#8a3db4','#b63157','#276991','#507328','#77583e'];
 const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let tree=null,active=false,zoom=1,observer=null,raf=null,generation=0;
 function entry(){return `<section class="panel map-entry"><div><span class="eyebrow">공부한 내용을 가지로 연결해요</span><h2>시대별 공부 마인드맵</h2><p>클릭하거나 스페이스바를 눌러 한 가지씩 펼쳐 보세요.</p></div><button class="primary" id="mindmap-entry">마인드맵으로 공부하기</button></section>`;}
 function stop(){document.getElementById('map-photo-dialog')?.close();active=false;generation++;observer?.disconnect();observer=null;if(raf!==null)cancelAnimationFrame(raf);raf=null;}
 function open(key=selectedChapter){
  stop();SpeedUI.stop();const country=STUDY_MAP.choices.includes(key)?key:'three';
  tree=new STUDY_MAP.Tree(country);zoom=1;active=true;phase='mindmap';selectedChapter=tree.map.chapter;updateChapterLabels();
  app.innerHTML=`<section class="study-map"><div class="map-heading"><div><span class="eyebrow">교과서 내용을 한 가지씩 복습해요</span><h1>시대별 공부 마인드맵</h1></div><button class="secondary" id="map-home">퀴즈 선택으로 돌아가기</button></div><div class="map-nations" role="group" aria-label="마인드맵 시대 선택">${STUDY_MAP.choices.map(k=>{const m=STUDY_MAP.maps[k];return `<button type="button" class="secondary" data-map-country="${k}" aria-pressed="${k===country}" aria-label="${m.name} 마인드맵">${m.name}${m.subtitle?`<small>${m.subtitle}</small>`:''}</button>`;}).join('')}</div><div class="map-board panel"><div class="map-board-title"><div><h2>${escape(tree.root.label)}</h2><p class="muted">교과서 ${escape(tree.map.scope)}쪽</p></div><span id="map-progress" class="tag" role="status" aria-live="polite"></span></div><p class="map-hierarchy">중심 주제 → 교과서 소주제 → 핵심 개념 → 내용</p><p id="map-instructions" class="map-instructions"><kbd>Space</kbd> 또는 ‘다음 가지’로 하나씩 펼쳐요. 가지를 클릭하면 펼치거나 접을 수 있어요. 화살표 키로 가지 사이를 이동해요.</p><div class="map-controls"><div class="map-actions"><button class="primary" id="map-next">다음 가지 펼치기</button><button class="secondary" id="map-reset">처음부터 보기</button></div><div class="map-zoom" role="group" aria-label="마인드맵 확대와 축소"><button class="secondary" id="map-zoom-out" aria-label="마인드맵 축소">−</button><output id="map-zoom-label" aria-live="polite">100%</output><button class="secondary" id="map-zoom-in" aria-label="마인드맵 확대">＋</button><button class="secondary" id="map-fit">기본 크기</button></div></div><p class="map-trail" id="map-trail"></p><div class="map-viewport" id="map-viewport" role="region" aria-label="클릭해서 펼치는 ${escape(tree.map.name)} 마인드맵" aria-describedby="map-instructions" tabindex="0"><div class="map-frame" id="map-frame"><div class="map-stage" id="map-stage"></div></div></div><p class="map-hint">연결선과 함께 내용이 늘어나요. 화면을 밀거나 스크롤하면 다른 가지도 볼 수 있어요. 작은 글씨가 보이면 확대해 보세요. 교과서 사진을 누르면 크게 볼 수 있어요.</p></div><dialog id="map-photo-dialog" class="map-photo-dialog" aria-labelledby="map-photo-title"><div class="map-photo-heading"><h2 id="map-photo-title"></h2><button type="button" class="secondary" id="map-photo-close" aria-label="사진 닫기">닫기</button></div><p id="map-photo-page" class="muted"></p><img id="map-photo-full" alt=""></dialog></section>`;
  app.querySelectorAll('[data-map-country]').forEach(b=>b.onclick=()=>open(b.dataset.mapCountry));
  document.getElementById('map-home').onclick=()=>{stop();renderHome();window.scrollTo({top:0,behavior:'instant'});};
  document.getElementById('map-next').onclick=expandNext;
  const photoDialog=document.getElementById('map-photo-dialog');
  document.getElementById('map-photo-close').onclick=()=>photoDialog.close();
  photoDialog.onclick=event=>{if(event.target===photoDialog)photoDialog.close();};
  document.getElementById('map-reset').onclick=()=>{tree.reset();renderGraph(tree.root.id);};
  document.getElementById('map-zoom-in').onclick=()=>setZoom(zoom+.1);
  document.getElementById('map-zoom-out').onclick=()=>setZoom(zoom-.1);
  document.getElementById('map-fit').onclick=()=>setZoom(1);
  renderGraph(tree.root.id);
  if(window.ResizeObserver){observer=new ResizeObserver(()=>{if(!active)return;if(raf!==null)cancelAnimationFrame(raf);const token=generation;raf=requestAnimationFrame(()=>{raf=null;if(active&&token===generation)draw();});});observer.observe(document.getElementById('map-viewport'));}
  window.scrollTo({top:0,behavior:'instant'});
 }
 function showPhoto(node){
  const dialog=document.getElementById('map-photo-dialog');if(!active||!node.image||!dialog)return;
  document.getElementById('map-photo-title').textContent=node.label;
  document.getElementById('map-photo-page').textContent=`교과서 ${node.page}쪽 · 사진 자료`;
  const img=document.getElementById('map-photo-full');img.src=node.image;img.alt=node.alt;
  dialog.showModal();
 }
 function measure(){const heights={};app.querySelectorAll('[data-map-node]').forEach(el=>{heights[el.dataset.mapNode]=el.offsetHeight;});return heights;}
 function updateSelection(){
  if(!active)return;
  app.querySelectorAll('[data-map-node]').forEach(el=>{const selected=el.dataset.mapNode===tree.selected;el.classList.toggle('selected',selected);el.tabIndex=selected?0:-1;});
  document.getElementById('map-trail').textContent=tree.trail().map(n=>n.children.length?n.label:'내용 확인').join(' › ');
 }
 function renderGraph(focusId){
  if(!active)return;
  const stage=document.getElementById('map-stage');
  stage.innerHTML=`<svg class="map-lines" id="map-lines" aria-hidden="true" focusable="false"></svg>${tree.visible().map(n=>`<button type="button" class="map-node ${n.depth===0?'map-root':n.children.length?'map-branch':'map-detail'}" style="--branch-color:${colors[n.color%colors.length]};width:${STUDY_MAP.nodeWidth(n.depth)}px" data-map-node="${n.id}" ${n.image?`aria-label="${escape(n.label)} · 교과서 사진 크게 보기" aria-haspopup="dialog"`:''} ${n.children.length?`aria-expanded="${tree.expanded.has(n.id)}" aria-label="${escape(n.label)} · ${tree.expanded.has(n.id)?'가지 접기':'가지 펼치기'}"`:''} tabindex="${n.id===tree.selected?0:-1}">${n.image?`<img class="map-photo-thumb" src="${escape(n.image)}" alt="${escape(n.alt)}" loading="lazy" width="272" height="170">`:""}<span class="map-node-label">${escape(n.label)}</span>${n.image?'<span class="map-photo-hint">사진 크게 보기 ↗</span>':""}${n.children.length?`<span class="map-badge" aria-hidden="true">${tree.expanded.has(n.id)?'−':'＋'}</span>`:''}${n.page?`<small>교과서 ${escape(n.page)}쪽</small>`:''}</button>`).join('')}`;
  app.querySelectorAll('[data-map-node]').forEach(el=>{
   el.onfocus=()=>{tree.selected=el.dataset.mapNode;updateSelection();};
   el.onclick=()=>{const id=el.dataset.mapNode;tree.selected=id;const node=tree.byId.get(id);if(node.image){updateSelection();showPhoto(node);return;}if(tree.toggle(id))renderGraph(tree.selected);else updateSelection();};
  });
  draw();updateSelection();
  const visible=tree.visible();document.getElementById('map-progress').textContent=`화면에 ${visible.length}개 · 펼친 가지 ${tree.expanded.size}개`;
  const complete=!visible.some(n=>n.children.length&&!tree.expanded.has(n.id));
  const next=document.getElementById('map-next');next.disabled=complete;next.textContent=complete?'모든 가지를 펼쳤어요':'다음 가지 펼치기';
  if(focusId){const el=app.querySelector(`[data-map-node="${focusId}"]`);el?.focus({preventScroll:true});panTo(focusId);}
 }
 function draw(){
  if(!active)return;
  const viewport=document.getElementById('map-viewport'),stage=document.getElementById('map-stage'),frame=document.getElementById('map-frame'),svg=document.getElementById('map-lines');
  const layout=STUDY_MAP.layout(tree,measure());
  const width=Math.max(layout.width,viewport.clientWidth/zoom),height=Math.max(layout.height,viewport.clientHeight/zoom);
  const dx=(width-layout.width)/2,dy=(height-layout.height)/2;
  stage.style.width=`${width}px`;stage.style.height=`${height}px`;stage.style.transform=`scale(${zoom})`;frame.style.width=`${width*zoom}px`;frame.style.height=`${height*zoom}px`;
  for(const [id,p] of layout.positions){const el=app.querySelector(`[data-map-node="${id}"]`);el.style.left=`${p.x+dx}px`;el.style.top=`${p.y+dy}px`;}
  svg.setAttribute('width',String(width));svg.setAttribute('height',String(height));
  svg.innerHTML=layout.edges.map(edge=>{const a=layout.positions.get(edge.from),b=layout.positions.get(edge.to);const x1=a.x+a.width+dx,y1=a.y+a.height/2+dy,x2=b.x+dx,y2=b.y+b.height/2+dy;const mid=(x1+x2)/2;return `<path d="M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}" stroke="${colors[edge.color%colors.length]}"/>`;}).join('');
  document.getElementById('map-zoom-label').textContent=`${Math.round(zoom*100)}%`;
  document.getElementById('map-zoom-out').disabled=zoom<=.7;document.getElementById('map-zoom-in').disabled=zoom>=1.4;
 }
 function panTo(id){const viewport=document.getElementById('map-viewport'),node=app.querySelector(`[data-map-node="${id}"]`);if(!viewport||!node)return;const v=viewport.getBoundingClientRect(),n=node.getBoundingClientRect();if(n.left<v.left+12)viewport.scrollLeft-=v.left+12-n.left;if(n.right>v.right-12)viewport.scrollLeft+=n.right-v.right+12;if(n.top<v.top+12)viewport.scrollTop-=v.top+12-n.top;if(n.bottom>v.bottom-12)viewport.scrollTop+=n.bottom-v.bottom+12;}
 function setZoom(value){zoom=Math.max(.7,Math.min(1.4,Math.round(value*10)/10));draw();panTo(tree.selected);}
 function expandNext(){if(active&&tree.next())renderGraph(tree.selected);}
 document.addEventListener('keydown',event=>{
  if(document.getElementById('map-photo-dialog')?.open)return;
  if(!active||phase!=='mindmap'||event.altKey||event.ctrlKey||event.metaKey)return;
  const node=event.target.closest?.('[data-map-node]');
  if(!node&&event.target.closest?.('button,input,select,textarea,a,[contenteditable="true"]'))return;
  if(event.code==='Space'||event.key===' '){event.preventDefault();if(!event.repeat)expandNext();return;}
  if(!node)return;
  const list=tree.visible(),i=list.findIndex(n=>n.id===tree.selected);let target;
  if(event.key==='ArrowDown')target=list[Math.min(i+1,list.length-1)];
  else if(event.key==='ArrowUp')target=list[Math.max(i-1,0)];
  else if(event.key==='Home')target=tree.root;
  else if(event.key==='End')target=list.at(-1);
  else if(event.key==='ArrowRight'){event.preventDefault();const selected=tree.byId.get(tree.selected);if(selected.children.length&&!tree.expanded.has(selected.id)){tree.toggle(selected.id);renderGraph(tree.selected);}else if(selected.children.length){tree.selected=selected.children[0].id;app.querySelector(`[data-map-node="${tree.selected}"]`)?.focus();panTo(tree.selected);}return;}
  else if(event.key==='ArrowLeft'){event.preventDefault();if(tree.expanded.has(tree.selected)){tree.collapse(tree.selected);renderGraph(tree.selected);}else{const parent=tree.parents.get(tree.selected);if(parent){tree.selected=parent;app.querySelector(`[data-map-node="${parent}"]`)?.focus();panTo(parent);}}return;}
  if(target){event.preventDefault();tree.selected=target.id;app.querySelector(`[data-map-node="${target.id}"]`)?.focus({preventScroll:true});panTo(target.id);}
 });
 return {entry,open,stop,get tree(){return tree;}};
})();
