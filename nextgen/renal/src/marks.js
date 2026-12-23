const levelsA = [
  'Arteria renal',
  'Divisiones hiliares',
  'Segmentarias',
  'Interlobares',
  'Arcuatas',
  'Interlobulillares',
  'Red cortical fina',
];
const levelsV = [
  'Vena renal',
  'Tributarias hiliares',
  'Venas interlobares',
  'Venas arcuatas',
  'Venas interlobulillares',
  'Red venosa cortical',
  'Venas estrelladas',
];
const labelOf=k=>lookup(k)?.n||'';
const markColor = (id) =>
  id === 53
    ? '#e5c6ff'
    : id === 51 || (id >= 20 && id < 30)
      ? '#ff9192'
      : id === 52 || (id >= 30 && id < 40)
        ? '#89bfff'
        : id >= 40 && id!==55
          ? '#ffdb90'
          : '#a0f4dd';
function identify(x, y) {
  const r = canvas.getBoundingClientRect();
  if (!pick || moving || !S.labels) return;
  const gx = clip(Math.floor(((x - r.x) / r.width) * pick.w), 0, pick.w - 1);
  const gy = clip(pick.h - 1 - Math.floor(((y - r.y) / r.height) * pick.h), 0, pick.h - 1);
  let index = 4 * (gy * pick.w + gx);
  // Facilitar el toque de ramas finas solo en el fondo vacío.
  if (
    S.focus &&
    (!pick.pixels[index] ||
      (hierarchy() &&
        routeId() &&
        pick.pixels[index] % 64 !== routeId() &&
        !(pick.pixels[index] % 64 >= 20 && pick.pixels[index] % 64 < 37)))
  ) {
    const margin = Math.ceil(((mobile() ? 10 : 4) * pick.w) / r.width);
    let best = margin * margin;
    for (let v = Math.max(gy - margin, 0); v <= Math.min(gy + margin, pick.h - 1); v++)
      for (let u = Math.max(gx - margin, 0); u <= Math.min(gx + margin, pick.w - 1); u++) {
        const j = 4 * (v * pick.w + u),
          id = pick.pixels[j] % 64,
          d = (gx - u) ** 2 + (gy - v) ** 2;
        if (
          d < best &&
          id >= 20 &&
          id <= 36 &&
          (S.level === -1 || id === routeId() || (S.focus === 'both' && id % 10 === S.level))
        ) {
          index = j;
          best = d;
        }
      }
  }
 if(!ready||!pick.pixels[index])return;
 const m=transform(),world=anchorWorld(index,m);
 if(S.mode==='cut'&&(pick.pixels[index]%64===10||Math.abs(world[S.axis]-planeD())>.0016))return;
 let k=keyAt(index),a=lookup(k);if(!a)return;
 if(a.code>=20&&a.code<=36&&k===a.code)k=routeHit(k,index,m)||k;
 ID.history.set(k,{world,side:+(gx>pick.w*.5),y:y-r.y});chooseKey(k,false,pick.pixels[index]>>6)
}
function proj(p, m) {
  let q = m.rotation;
  return [
    (m.w / 2) * (1 + m.pan[0]) + m.ratio * (p[0] * q[0] + p[1] * q[3] + p[2] * q[6]),
    (m.h / 2) * (1 - m.pan[1]) - m.ratio * (p[0] * q[1] + p[1] * q[4] + p[2] * q[7]),
  ];
}
function hud(m, n) {
  const W = m.w,
    H = m.h,
    svg = $('#marks');
  const span = m.ratio <= 120 ? 10 : m.ratio <= 240 ? 5 : 1;
  $('#bar').style.width = span * 0.1 * m.ratio + 'px';
  $('#scaleBox').lastChild.nodeValue = span + ' mm';
  $('#orient small').textContent =
    Math.abs(Math.sin(S.yaw)) > 0.6
      ? 'Oblicua'
      : Math.cos(S.yaw) > 0
        ? did()
          ? 'Anterior'
          : 'Frontal'
        : did()
          ? 'Posterior'
          : 'Reversa';
  $('#orient svg').innerHTML = ['#fa8483', '#81e3b5', '#7fb7ff']
    .map((c, i) => {
      let a = 30 + 18 * m.rotation[3 * i],
        b = 27 - 18 * m.rotation[3 * i + 1];
      return (
        '<path d="M30 27 L' +
        a +
        ' ' +
        b +
        '" stroke="' +
        c +
        '" stroke-width="1.5"/><text fill="' +
        c +
        '" font-size="9" x="' +
        a +
        '" y="' +
        b +
        '">' +
        'XYZ'[i] +
        '</text>'
      );
    })
    .join('');
  $('#status').textContent = 'WebGL 2   ·   ' + Math.round(S.zoom * 100) + ' %   ·   NG 1.6';
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.innerHTML = '';
  lastLabels = [];
  if (!n || !pick || !S.labels){ID.visible.clear();readCard();return;}
  if (S.measure) {
    const ends = DATA.d.measures[S.measure - 1],
      a = proj(ends[0], m),
      b = proj(ends[1], m),
      mm = Math.hypot(...ends[0].map((x, i) => x - ends[1][i])) * 10;
    const s = (a[0] + b[0]) / 2,
      t = (a[1] + b[1]) / 2;
    svg.innerHTML =
      '<path stroke="#9efff2" stroke-width="2" stroke-dasharray="5 4" d="M' +
      a.join(' ') +
      'L' +
      b.join(' ') +
      '"/><rect x="' +
      (s - 44) +
      '" y="' +
      (t - 13) +
      '" width="88" height="26" rx="6" fill="#0b2636"/><text x="' +
      s +
      '" y="' +
      (t + 5) +
      '" text-anchor="middle" fill="white">' +
      mm.toFixed(1) +
      ' mm</text>';
    return;
  }
  let local = graphicAxes(m);
  if (S.target && currentTarget()) {
    const point = [2, 0, 1].map((j, i) => DATA[S.ed].origin[i] + DATA[S.ed].step * 0.1 * S.target.voxel[j]);
    point[S.axis] = planeD();
    const [x, y] = proj(point, m);
    local =
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ')"><circle fill="none" stroke="#071820" stroke-width="4" r="11"/><circle fill="none" stroke="#74fff4" stroke-width="2" r="11"/><path stroke="#83fff4" stroke-width="2" d="M-16 0h9M16 0h-9M0 -16v9M0 16v-9"/><rect fill="#09212c" x="-20" y="-38" width="40" height="18" rx="4"/><text y="-25" text-anchor="middle" font-size="12" fill="#95fff7">' +
      S.target.name +
      '</text></g>';
  }
  if (!S.labels) {
    svg.innerHTML = local;
    return;
  }
 const start=performance.now();scanNames(m);readCard();placeCard(m);
 $('#nameCount').textContent=ID.visible.size||'';
 svg.innerHTML=local+layoutNames(m);
 if(current==='identifyPanel'&&ID.page==='visible')fillResults();
 ID.drawTime=performance.now()-start;
}
const binKey=(x,y,z)=>Math.floor(x/220)*65536+Math.floor(y/220)*256+Math.floor(z/220);
function spatialIndex(id){
 if(branchHash.has(id))return branchHash.get(id);
 const bins=new Map();
 for(const r of catalogue(id)){
  const p=r[3],d=r[1]+14;
  for(let j=3;j<p.length;j+=3){
   const a=p[j-3],b=p[j-2],c=p[j-1],u=p[j]-a,v=p[j+1]-b,w=p[j+2]-c;
   const item={a,b,c,u,v,w,h:u*u+v*v+w*w||1,d:d*d,r:r[0],add:r[5]===2};
   for(let x=Math.floor((Math.min(a,a+u)-d)/220);x<=Math.floor((Math.max(a,a+u)+d)/220);x++)
    for(let y=Math.floor((Math.min(b,b+v)-d)/220);y<=Math.floor((Math.max(b,b+v)+d)/220);y++)
     for(let z=Math.floor((Math.min(c,c+w)-d)/220);z<=Math.floor((Math.max(c,c+w)+d)/220);z++){
      const k=x*65536+y*256+z;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(item)
     }
  }
 }
 branchHash.set(id,bins);return bins
}
function anchorWorld(i,m){
 const {w,h,pixels:p}=pick,q=m.rotation,a=(((i/4%w+.5)/w)*2-1-m.pan[0])/m.scale[0],
 b=(((Math.floor(i/4/w)+.5)/h)*2-1-m.pan[1])/m.scale[1],c=8-16*(p[i+1]*256+p[i+2])/65535;
 return [a*q[0]+b*q[1]+c*q[2],a*q[3]+b*q[4]+c*q[5],a*q[6]+b*q[7]+c*q[8]]
}
function routeHit(id,i,m){
 const src=pick.pixels[i]>>6;if(src===1||src===2)return 0;
 const point=anchorWorld(i,m),x=point[0]*1000,y=point[1]*1000,z=point[2]*1000,set=spatialIndex(id).get(binKey(x,y,z));
 if(!set)return 0;let hit=0;
 for(const t of set){
  if(t.add!==(src===3)||hit===t.r)continue;
  const a=x-t.a,b=y-t.b,c=z-t.c,s=clip((a*t.u+b*t.v+c*t.w)/t.h);
  if((a-s*t.u)**2+(b-s*t.v)**2+(c-s*t.w)**2<=t.d){if(hit)return 0;hit=t.r}
 }
 return hit
}
// Solo durante la consulta expresa de un eje. Un toque ambiguo conserva la clase.
function sharedPoint(a,i,m){
 const mates=sharedAxes[a.k];if(!mates||branch()?.[0]!==a.k||pick.pixels[i]!==a.code)return false;
 const point=anchorWorld(i,m).map(v=>v*1000),set=spatialIndex(a.code).get(binKey(...point));
 if(!set)return false;
 const own=[],other=[];
 for(const t of set){
  if(t.r!==a.k&&!mates.includes(t.r))continue;
  const x=point[0]-t.a,y=point[1]-t.b,z=point[2]-t.c,s=clip((x*t.u+y*t.v+z*t.w)/t.h);
  const dx=x-s*t.u,dy=y-s*t.v,dz=z-s*t.w;
  if(dx*dx+dy*dy+dz*dz<=t.d)(t.r===a.k?own:other).push([dx,dy,dz])
 }
 return own.some(([x,y,z])=>other.some(([u,v,w])=>(x-u)**2+(y-v)**2+(z-w)**2<=144))
}
function represents(a,i,m){
 const k=a.k,id=pick.pixels[i]%64,sub=pick.pixels[i+3];
 if(a.record)return id===a.code&&(routeHit(id,i,m)===k||sharedPoint(a,i,m));
 if(k===194)return id===10;if(k===195)return id===56;
 if(k>=155&&k<=157)return id===40&&inGroup(sub,k);
 if(k>=61&&k<=74)return id===12&&sub%20===k-60;
 return id===k||(id===a.code&&keyAt(i)===k)
}
function scanNames(m){
 const {w,h,pixels:p}=pick,full=ID.mode==='complete',sel=activeName(),axes=full||ID.individual||sel?.record||ID.pins.size;
 const map=new Map(),step=Math.max(1,Math.round(Math.sqrt(w*h/(full?240000:126000))));
 function hit(k,i){
  if(!k)return;let t=map.get(k);
  if(!t){const a=lookup(k);if(!a)return;t={a,n:0,list:[],x:0,y:0};map.set(k,t)}
  const n=++t.n;t.x+=i/4%w;t.y+=Math.floor(i/4/w);
  if(n<=70)t.list.push(i);else{const j=(Math.imul(i+53,2654435761)>>>0)%n;if(j<70)t.list[j]=i}
 }
 const cut=S.mode==='cut',plane=cut?planeD():0;
 for(let y=1;y<h-1;y+=step)for(let x=1;x<w-1;x+=step){
  const i=(x+y*w)*4,id=p[i]%64;if(!id||id===54||cut&&id===10)continue;
  if(cut&&Math.abs(anchorWorld(i,m)[S.axis]-plane)>.0016)continue;
  const key=p[i+3];
  hit(id===53?210+S.track:id===56?195:id,i);
  if(key&&key!==id)hit(key,i);
  if(id===12&&key>=81)hit(60+key%20,i);
  if(id===40&&key){const g=dictionary().cups[key]?.g;if(g)hit(154+g,i)}
  if(axes&&id>=20&&id<=36&&((x+y)%(step*3)===2||sel?.code===id||ID.pins.size||routeId()===id)){
   const match=routeHit(id,i,m);if(match)hit(match,i);
   else if(sel?.code===id&&sharedAxes[sel.k]&&sharedPoint(sel,i,m))hit(sel.k,i)
  }
 }
 if(map.has(10))for(const k of [194])map.set(k,{...map.get(10),a:lookup(k)});
 const sample=(k,a,point,r)=>{
  const [x,y]=proj(point,m),ix=Math.floor(x*w/m.w),iy=h-1-Math.floor(y*h/m.h);
  for(let u=ix-r;u<=ix+r;u++)for(let v=iy-r;v<=iy+r;v++){
   if(u<0||v<0||u>=w||v>=h)continue;
   const i=4*(u+v*w);if(represents(a,i,m)&&(!cut||Math.abs(anchorWorld(i,m)[S.axis]-plane)<.0016))hit(k,i)
  }
 };
 for(const k of new Set([sel?.k,...ID.pins])){
  const a=lookup(k);if(!a)continue;
  const old=ID.history.get(k)?.world;if(old)sample(k,a,old,0);
  if(!map.has(k)&&a.record)for(let j=0;j<a.record[3].length;j+=3)sample(k,a,routePoint(a.record,j),2)
 }
 ID.visible=map
}
function nameScore({a,n}){
 const k=a.k,code=a.code,level=routeId(),full=ID.mode==='complete',vessel=code>=20&&code<=36;
 if(k===activeName()?.k)return 5000;if(ID.pins.has(k))return 4000;
 if(ID.mode==='touch'||n<2)return -1;
 if(hierarchy()&&level){
  if(!vessel&&!ID.refs)return -1;
  if(vessel&&code!==level&&(!ID.adjacent||code<level&&!ID.proximal||code>level&&!ID.distal))return -1;
  if(a.record&&!ID.individual||k===level&&!ID.level)return -1;
  if(k===level)return 2500;
  if(vessel&&!a.record)return 2200;
  if(a.record&&code===level)return 1500+Math.log(n)
 }
 if(a.record&&!full&&!ID.individual||k===194||k===10&&full&&S.mode==='outer'||k===40&&ID.visible.size>1)return -1;
 if(k===12&&full&&[...ID.visible.keys()].some(z=>z>=61&&z<=74)||k>=181&&k<=187&&S.mode!=='outer'||k>=155&&k<=157&&full)return -1;
 if(hierarchy()&&level&&!vessel&&![12,13,175,11].includes(k))return -1;
 if(!full&&(k>=100&&k<=114||k>=190&&k<=192||k>=121&&k<155||k>=61&&k<=74&&S.mode!=='medulla'||k>=81&&k<=94&&!S.contacts))return -1;
 let score=160+Math.log(n)*3;
 if(a.record)return (S.mode==='arterial'||S.mode==='venous'?41:9)+Math.log(n);
 if([55,11,12,13,14,175,20,30,51,52].includes(k))score+=95;
 if(S.mode==='cut'&&isCup(k)||S.mode==='collector'&&isCup(k))score+=70;
 if(S.mode==='dissect'&&S.stage===3&&k>80&&k<95)score+=110;
 if(k>=61&&k<=74)score+=S.mode==='cut'?115:30;
 if(k>=81&&k<=94)score+=S.mode==='cut'?119:21;
 if(k>=101&&k<=114)score-=43;
 if(k>=190&&k<=192)score-=38;
 if(k===176||k===177)score+=75;
 if(S.mode==='review'&&code!==53)return -1;
 return score
}
const overlap=(a,b,d=0)=>a.x<b.x+b.w+d&&a.x+a.w+d>b.x&&a.y<b.y+b.h+d&&a.y+a.h+d>b.y;
function crosses(a,b,c,d){
 const sign=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 return sign(a,b,c)*sign(a,b,d)<0&&sign(c,d,a)*sign(c,d,b)<0
}
function barriers(skip=false){
 const o=canvas.getBoundingClientRect(),list=[];
 for(const v of all('.sceneTitle,.floating,.navTools,#nameTools,#cutDock,#stageDock,#readDock,#levelFloat,#back,#orient,#scaleBox,#axisCard'+(skip?'':',#nameCard'))){
  const b=v.getBoundingClientRect();
  if(b.width&&b.height&&getComputedStyle(v).visibility!=='hidden')list.push({x:b.left-o.left,y:b.top-o.top,w:b.width,h:b.height})
 }
 return list
}
const typeMeasure=document.createElement('canvas').getContext('2d');
function layoutNames(m){
 const W=m.w,H=m.h,small=W<610||H<450,fs=small?10.8:12.4,block=barriers(),boxes=[],rays=[],anchors=[],full=ID.mode==='complete';
 const {w,h,pixels:p}=pick,F=ID.density/100;
 const maxW=small?Math.max(96,Math.min(.31*W,129)):Math.min(194,W*.30);
 const cap=full?2*H*(.10+F*.88)*(small?.7:.95):H*(small?.55:.68);
 const gap=full?8+29*(1-F):42;let used=0,paths='',tags='';
 typeMeasure.font='500 '+fs+'px Arial';
 const measure=s=>typeMeasure.measureText(s).width;
 const pool=[...ID.visible.values()].map(t=>[t,nameScore(t)]).filter(t=>t[1]>0).sort((a,b)=>b[1]-a[1]);
 for(const [t,score]of pool){
  if(score<4000&&used>=cap)break;
  const {a,list}=t,k=a.k,chosen=k===activeName()?.k,fixed=ID.pins.has(k),prev=ID.history.get(k),old=prev&&proj(prev.world,m);
  let label=small||a.record?a.s:a.n;
  if(!small&&k>=61&&k<=74)label=(did()?'Pirámide P':'Región medular P')+(k-60);
  if(measure(label)>maxW-15&&small&&a.s)label=a.s;
  if(!small&&isCup(k))label=label.replace(' probable','')+(a.n.includes('probable')?'*':'');
  if(a.record&&sharedAxes[k])label+=' *';
  if(fixed)label='• '+label;
  const rows=[''];for(const v of label.split(' ')){let u=rows[rows.length-1];if(u&&measure(u+' '+v)>maxW-16)rows.push(v);else rows[rows.length-1]=(u+' '+v).trim()}
  const bw=Math.min(maxW,Math.ceil(Math.max(...rows.map(measure)))+18),bh=(fs+2)*rows.length+10;
  const options=[[],[]];
  for(const i of list){
   const x=(i/4%w+.5)*W/w,y=H-(Math.floor(i/4/w)+.5)*H/h;
   const pt={x:x-4,y:y-4,w:8,h:8};
   if(x<4||y<4||x>W-4||y>H-4||block.some(z=>overlap(z,pt,1))||boxes.some(z=>overlap(z,pt,3)))continue;
   let near=anchors.reduce((d,q)=>Math.min(d,Math.hypot(q[0]-x,q[1]-y)),500);
   if(near<(small?13:18))continue;
   const equal=[4,-4,w*4,-w*4].filter(d=>p[i]===p[i+d]).length;
   for(let side of [0,1]){
    let end=side?W-7-bw:7+bw,dx=side?end-x:x-end;
    let cost=Math.abs(dx)*.5+Math.max(0,12-dx)*2+Math.max(0,40-near)*2+(4-equal)*7+
    Math.abs(y-(H-(t.y/t.n+.5)*H/h))*.18+(k>=61&&k<=74&&p[i+3]!==k?200:0);
    if(old)cost+=Math.min(100,Math.hypot(x-old[0],y-old[1]))*.81+(prev.side===side?0:24);
    options[side].push({i,x,y,cost,end})
   }
  }
  let best=Infinity,res;
  for(let side of [0,1])for(const {x,y,i,cost,end} of options[side].sort((a,b)=>a.cost-b.cost).slice(0,7)){
   if(cost>best)break;
   for(let j=0;j<=(score>=4000?29:12);j++){
    const cy=y+Math.ceil(j/2)*(j%2?1:-1)*(small?13:16);
    if(cy<8+bh/2||cy>H-8-bh/2)continue;
    const box={x:side?W-7-bw:7,y:cy-bh/2,w:bw,h:bh};
    if(block.some(o=>overlap(o,box,6))||boxes.some(o=>overlap(o,box,gap*.6))||anchors.some(([u,v])=>overlap(box,{x:u,y:v,w:0,h:0},6)))continue;
    const under=side?end-x:x-end;
    if(under<12&&Math.abs(cy-y)<bh*.5+14)continue;
    const start=under<6?[clip(x,box.x+8,box.x+bw-8),cy+Math.sign(y-cy)*bh*.5]:[end,cy],bend=under<6?start:[end+(side?-9:9),cy],ray=[bend,[x,y]];
    if(Math.hypot(start[0]-x,start[1]-y)>(chosen||fixed?W:Math.max(small?145:220,Math.min(363,W*.44))))continue;
    const pierce=(r,[u,v])=>crosses(u,v,[r.x,r.y],[r.x+r.w,r.y+r.h])||crosses(u,v,[r.x+r.w,r.y],[r.x,r.y+r.h]);
    if(boxes.some(q=>pierce(q,ray))||rays.some(q=>pierce(box,q))||block.some(q=>pierce(q,ray)))continue;
    const crossing=rays.filter(q=>crosses(...ray,...q)).length;
    if(crossing&&!chosen&&!fixed)continue;
    const total=cost+Math.abs(cy-y)*.81+crossing*135+(prev?Math.min(62,Math.abs(prev.y-cy))*.53:0);
    if(total<best){best=total;res={x,y,i,side,cy,box,start,bend}}
    if(!crossing)break;
   }
  }
  if(!res)continue;
  const {x,y,i,side,cy,box,start,bend}=res,world=anchorWorld(i,m),ink=chosen?'#60ffe0':markColor(a.code);
  boxes.push(box);rays.push([bend,[x,y]]);anchors.push([x,y]);used+=bh+gap;ID.history.set(k,{world,side,y:cy});
  paths+=`<path d="M${start}L${bend}L${x} ${y}" stroke="#061726" stroke-width="2.8" fill="none" opacity=".68"/><path d="M${start}L${bend}L${x} ${y}" stroke="${ink}" stroke-width="1.2" fill="none"/><circle cx="${x}" cy="${y}" r="${chosen?5:3.65}" fill="#0a1c29" stroke="${ink}" stroke-width="1.25"/><circle cx="${x}" cy="${y}" r="1.35" fill="white"/>`;
  tags+=`<g class="kidTag" tabindex="0" role="button" data-tag="${k}" aria-label="${a.n}" transform="translate(${box.x},${box.y})"><title>${a.n} · ${a.id}</title><rect width="${bw}" height="${bh}" rx="7" stroke="${chosen?ink:'#42657a'}" fill="${chosen?'#0d4143':'#071e2e'}" fill-opacity=".96"/><rect x="${side?bw-5:2}" y="6" width="3" height="${bh-12}" rx="1.5" fill="${ink}"/>`;
  rows.forEach((row,j)=>{tags+=`<text x="${bw/2+(side?-1:1)}" y="${bh/2+fs*.35+(j-(rows.length-1)/2)*(fs+2)}" text-anchor="middle" font-size="${fs}" font-family="Arial,sans-serif" fill="#eef8ff" ${measure(row)>bw-12?'textLength="'+(bw-12)+'" lengthAdjust="spacingAndGlyphs"':''}>${row}</text>`});
  tags+='</g>';lastLabels.push({id:a.code,key:k,label:a.n,x,y,i,box,world,match:represents(a,i,m)});
 }
 return paths+tags
}
