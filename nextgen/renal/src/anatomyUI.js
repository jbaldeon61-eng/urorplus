function clearChoice(){
 ID.selected=null;ID.origin=0;ID.pivot=null;ID.card=true;ID.open=false;$('#nameCard').hidden=true
}
function setNames(mode){
 S.labels=mode!=='off';if(S.labels)ID.mode=mode;else clearChoice();
 all('[data-names]').forEach(b=>b.classList.toggle('on',S.labels));
 $('#nameCount').hidden=!S.labels;if($('#labels'))$('#labels').checked=S.labels;
 draw()
}
function chooseKey(k,locate=true,origin=0){
 indexNames();const a=lookup(k);if(!a)return;
 if(!S.labels)setNames('touch');
 closePanel();S.automatic=false;moving=false;
 if(locate){
  if(a.record){clearChoice();goAxis(a.id)}
  else{
   preset(a.view);
   if(a.view==='af'||a.view==='vf'){
    S.level=a.code%10;S.limit=9;setMethod('context');
    if(a.code===26||a.code===35)S.twig=true
   }
   if(a.view==='guide'){S.level=2;S.territory=k-200;S.layers.venous=0;S.ghost=.05}
   if(a.view==='review'){S.track=k-210;S.followTrack=true;S.zoom=2.1}
   if(a.view==='cut'){
    S.overlays=k===51||k===52?15:k===16?19:3;S.contacts=k===16;
    if(k===51||k===52)S.pos=did()?k===51?54:70:k===51?50:34
   }
   if(k===55)setStage(3);
   if(k===14){S.layers.sinus=1;S.layers.collector=.18}
   if(k>=61&&k<=114){S.region=k%20;S.contacts=k>80&&k<95;S.layers.medulla=1;S.zoom=k>=81?did()?2:2.2:1.43}
   const info=dictionary().eye[k]||(k>=155&&k<=157?dictionary().eye[({155:158,156:144,157:160})[k]]:null);
   if(info&&a.view!=='cut'){
    S.yaw=info.yaw;S.pitch=info.pitch;
    // El encuadre calculado por vértices oculta la papila P14 por una cara situada delante.
    if(!did()&&k===94){S.yaw=6.74;S.pitch=-.51;}
    if(a.view==='collector'||a.view==='medulla'){
     ID.pivot=info.center;S.x=S.y=0;if(a.view==='collector')S.zoom=did()?1.45:1.66
    }
   }
   ui();requestScene()
  }
 }
 ID.selected=k;ID.origin=origin;ID.card=true;ID.open=false;ID.lastChoice='';draw()
}
function readCard(){
 const el=$('#nameCard'),a=activeName();
 if(!a||!ID.card||!S.labels||S.measure){el.hidden=true;return}
 const k=a.k,pinned=ID.pins.has(k),seen=ID.visible.has(k);
 const state=[a.id,pinned,seen,ID.open,ID.links,S.ed,branch()?.[0],S.mode].join('/');
 if(state===ID.lastChoice&&!el.hidden)return;
 ID.lastChoice=state;
 const rel=[...new Set(a.rel)].filter(k=>lookup(k)&&(ID.links||!a.record&&!(k>=20&&k<=36)));
 const conn=a.record?.[6];
 const jumps=rel.map(x=>{
  const o=lookup(x),label=conn?.[1]===x?'Proximal · ':conn?.[2]?.includes(x)?'Distal · ':sharedAxes[k]?.includes(x)?'Tramo común · ':'';
  return `<button data-go15="${x}">${label+o.s}</button>`
 }).join('');
 const source=!did()&&!a.record&&a.code>=20&&a.code<=36&&ID.origin?['','Unión inferida','Extensión ilustrativa','Extensión interpretativa'][ID.origin]:a.src;
 el.innerHTML=`<div class="cardHead"><button data-details15 aria-label="Ficha anatómica" aria-expanded="${ID.open}"><small>${a.system} · ${a.id}${seen?'':' · Fuera de vista'}</small><b>${a.n}</b></button><button data-pin15="${k}" class="${pinned?'on':''}" aria-label="Fijar etiqueta" aria-pressed="${pinned}">${icon('pin15')}</button><button data-cardhide aria-label="Cerrar ficha">×</button></div>
 <div class="quick15"><span>${source}</span><button data-details15>${ID.open?'Menos ⌃':'Ficha ⌄'}</button></div>
 ${ID.open?'<div class="story15"><p>'+a.desc+'</p>'+(conn&&ID.links?'<p>Los enlaces corresponden a trayectos del modelo.</p>':'')+'<div class="goto15"><button data-go15="'+k+'">Centrar</button>'+jumps+'</div></div>':''}`;
 el.style.setProperty('--ink',markColor(a.code));el.hidden=false;drawIcons()
}
function placeCard(m){
 const el=$('#nameCard');if(el.hidden)return;
 const b=barriers(true),w=el.offsetWidth,h=el.offsetHeight;
 const samples=ID.visible.get(activeName()?.k),targets=samples?.list||[];
 let best=1e9,pt=[7,62];
 for(const x of [9,m.w-w-9,(m.w-w)/2])for(const y of [65,10,...b.map(z=>z.y-h-9),m.h-h-10,...b.map(z=>z.y+z.h+8)]){
  if(y<5||y+h>m.h-4)continue;
  const rect={x,y,w,h},blocks=b.filter(r=>overlap(r,rect,4)).length;
  const occluded=targets.filter(i=>overlap(rect,{x:(i/4%pick.w)*m.w/pick.w,y:m.h-Math.floor(i/4/pick.w)*m.h/pick.h,w:1,h:1},6)).length;
  const cost=blocks*1e5+occluded*50+Math.min(m.h-y-h,y)+Math.abs(x-9)*.01;
  if(cost<best){best=cost;pt=[x,y]}
 }
 el.style.left=pt[0]+'px';el.style.top=pt[1]+'px'
}
function searchMatches(a,q){
 if(!q)return 1;
 const id=clean(a.id),name=clean(a.n);
 if(q===id||q===name)return 1500;
 if(id.startsWith(q)||name.startsWith(q))return a.record?360:920;
 const bag=(name+' '+id+' '+a.alias).split(' ');
 return q.split(' ').every(t=>bag.some(u=>/^p?\d+$/.test(t)?u===t:u.startsWith(t)))?a.record?110:530:0
}
function fillResults(){
 if(current!=='identifyPanel')return;
 const q=clean($('#findName').value),scope=ID.page;
 const allRows=[...anatomyIndex.values()].filter(a=>(![15,16].includes(a.k)||ID.visible.has(a.k))&&(scope==='all'||scope==='visible'&&ID.visible.has(a.k)||scope==='pins'&&ID.pins.has(a.k)));
 const rows=allRows.map(a=>[a,searchMatches(a,q)]).filter(t=>t[1]).sort((a,b)=>b[1]-a[1]||!!a[0].record-!!b[0].record);
 const n=rows.length;
 $('#scope15').innerHTML=['visible','all','pins'].map((k,i)=>btn('scope15',k,['Visibles','Atlas','Fijadas'][i],scope===k)).join('')+'<span>'+n+'</span>';
 const block=rows.slice(0,40+40*ID.step);
 $('#results15').innerHTML=block.map(([a])=>`<div class="result15" style="--ink:${markColor(a.code)}"><button data-choose="${a.k}"><b>${a.n}</b><small>${a.record?a.system:a.id} · ${ID.visible.has(a.k)?'Visible · ':''}${a.src}</small></button><button data-pin15="${a.k}" class="${ID.pins.has(a.k)?'on':''}" aria-label="Fijar etiqueta">${icon('pin15')}</button></div>`).join('')+(block.length<n?'<button class="cta" data-more15>Más resultados</button>':n?'':'<p class="note">Sin coincidencias en esta lista.</p>');
 drawIcons()
}
function options15(){
 const mode=S.labels?ID.mode:'off';
 $('#options15').innerHTML='<div class="choices15">'+['essential','complete','touch','off'].map((k,i)=>btn('nmode',k,icon(['tag15','info15','focus','eye'][i])+['Esencial','Completa','Táctil','Sin nombres'][i],mode===k)).join('')+'</div>'+
 (mode==='complete'?'<label class="range15">Densidad <input id="density15" type="range" min="0" max="100" value="'+ID.density+'"><output>'+ID.density+' %</output></label>':'')+
 '<p class="note">'+({touch:'Toca una estructura y usa la chincheta para fijar su nombre.',essential:'Hitos de esta vista. Toca un nombre para abrir su ficha.',complete:'Consulta las estructuras visibles o busca en toda la edición.',off:'Elige una estructura para volver a identificar.'})[mode]+'</p>'+
 (hierarchy()?'<div class="toggles15">'+['level','individual','adjacent','refs','proximal','distal','links'].map((k,i)=>btn('opt15',k,['Nivel','Vasos individuales','Adyacentes','Referencias','Proximales','Distales','Enlaces'][i],ID[k])).join('')+'</div>':'');
 drawIcons()
}
function namePanel(search){
 openPanel('identifyPanel');ID.page=search?'all':'visible';ID.step=0;
 $('#findName').value='';options15();fillResults();
 getIndex(S.ed).then(()=>{indexNames();fillResults()}).catch(fail);
 if(search)$('#findName').focus()
}
document.addEventListener('input',e=>{
 if(e.target.id==='findName'){ID.step=0;if(e.target.value)ID.page='all';fillResults();e.stopImmediatePropagation()}
 if(e.target.id==='density15'){ID.density=+e.target.value;e.target.nextElementSibling.textContent=ID.density+' %';draw();e.stopImmediatePropagation()}
},true);
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-tag]');if(!b)return;
 const d=b.dataset;
 if('level' in d||'levelstep' in d||'entire' in d||'method' in d||'switchtree' in d)clearChoice();
 if(!Object.keys(d).some(k=>k.endsWith('15')||['nmode','tag','choose','cardhide'].includes(k)))return;
 e.stopImmediatePropagation();
 if('axisnames15' in d){
 const enable=!ID.individual||!S.labels;ID.individual=enable;
 if(enable&&(!S.labels||ID.mode==='touch'))setNames('complete');
 ui();requestScene();return
 }
 if('search15' in d)return namePanel(true);
 if('tag' in d)return chooseKey(cast(d.tag),false);
 if('choose' in d||'go15' in d)return chooseKey(cast(d.choose??d.go15));
 if('nmode' in d){setNames(d.nmode);options15();fillResults();return}
 if('details15' in d){ID.open=!ID.open;draw();return}
 if('cardhide' in d){clearChoice();ID.card=false;draw();return}
 if('pin15' in d){const k=cast(d.pin15);if(ID.pins.has(k))ID.pins.delete(k);else{ID.pins.add(k);if(!S.labels)setNames('touch')}fillResults();draw();return}
 if('scope15' in d){ID.step=0;ID.page=d.scope15;fillResults();return}
 if('more15' in d){ID.step++;fillResults();return}
 if('opt15' in d){ID[d.opt15]=!ID[d.opt15];options15();draw()}
},true);
document.addEventListener('keydown',e=>{
 if(e.target.closest('input,select,textarea'))return;
 if(e.key==='/'){e.preventDefault();namePanel(true)}
 if(e.key==='Enter'&&e.target.closest('[data-tag]'))e.target.closest('[data-tag]').dispatchEvent(new MouseEvent('click',{bubbles:true}))
});