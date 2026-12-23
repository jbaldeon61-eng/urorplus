// Índice consultable de cada edición. Las categorías condicionales requieren píxeles expuestos.
const ID={mode:'essential',density:56,selected:null,pivot:null,visible:new Map(),history:new Map(),pins:new Set(),page:'visible',step:0,card:true,individual:false,proximal:true,distal:true,level:true,adjacent:false,refs:true,links:true,open:false,ed:'',lastChoice:'',drawTime:0};
const anatomyIndex=new Map(),branchHash=new Map();
const clean=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const cast=k=>/^\d+$/.test(k)?Number(k):k;
const dictionary=()=>AREAS[S.ed],inGroup=(k,g)=>dictionary().cups[k]?.g===g-154,isCup=k=>k>=121&&k<=177;
const lookup=k=>anatomyIndex.get(k),systemName=k=>k>=20&&k<30||k===51?'Arterial':k>=30&&k<40||k===52?'Venoso':k===40?'Colector':k===10||k===56?'Anatomía externa':k===55?'Disección':k===53?'En estudio':'Parénquima';
function indexNames(){
 const store=did()?DROUTES:ROUTES,sd=did(),area=dictionary();
 if(ID.ed===S.ed&&ID.store===store)return;
 if(ID.ed!==S.ed){ID.history.clear();ID.pins.clear();ID.visible.clear();clearChoice()}
 ID.ed=S.ed;ID.store=store;branchHash.clear();anatomyIndex.clear();
 const term=sd?'Esquema didáctico':'Interpretación anatómica',top=sd?term:'Referencia topográfica',vol=sd?term:'Máscara ajustada a HiP-CT',cup=sd?term:'Partición interpretativa',unclear='Identificación incierta';
 const add=(k,code,suffix,n,s,view,desc,src,rel=[],alias='')=>anatomyIndex.set(k,{k,code,id:S.ed.toUpperCase()+'-'+suffix,n,s,system:systemName(code),view,desc,src,rel,alias:clean(alias+' '+n+' '+s)});
 add(194,10,'RI','Riñón izquierdo','Riñón','outer','Órgano representado desde su superficie hasta el sistema excretor.',''+vol,[10,11,187,20,30,40]);
 add(10,10,'SR','Superficie renal','Superficie','outer','Contorno externo del parénquima. La envolvente aproxima la superficie de la cápsula.',vol,[194,195,181,182,187]);
 add(195,56,'CF','Cápsula renal · ilustrativa','Cápsula*','capsule','Lámina independiente ajustada al contorno y recortada junto al seno. El espesor es gráfico. La cápsula no se ha segmentado directamente.','Referencia ilustrativa',[10,11]);
 ['Polo superior','Polo inferior','Cara anterior','Cara posterior','Borde medial','Borde lateral','Hilio renal'].forEach((name,i)=>add(181+i,10,'EXT'+(i+1),name,name,'outer',['Extremo superior','Extremo inferior','Superficie orientada hacia delante','Superficie orientada hacia atrás','Borde que contiene el hilio','Margen convexo','Área de entrada y salida de vasos y de la vía urinaria'][i]+'. '+(sd?'Orientación esquemática.':'Orientación estimada por las relaciones del pedículo.'),top,i===6?[14,20,30,175]:[10,187]));
 add(11,11,'COR','Corteza renal','Corteza','cortex','Tejido periférico que se prolonga entre las pirámides formando las columnas.',vol,[13,12,190,191,192]);
 add(12,12,'MED','Médula renal','Médula','medulla','Regiones medulares que se orientan hacia el seno. '+(sd?'Diez pirámides ilustrativas.':'Las catorce regiones son candidatas.'),term,[11,13,192,61,62,63]);
 add(13,13,'BER','Columnas de Bertin','Bertin','bertin','Prolongaciones corticales entre regiones medulares relacionadas con los vasos interlobares.',term,[11,12,23,32],'columna de bertin columnas renales');
 add(14,14,'SIN','Seno renal','Seno renal','sinus','Región interna en relación con el colector y los vasos, comunicada con el hilio.',term,[187,175,20,30]);
 add(15,15,'PAR','Parénquima renal','Parénquima','cut','Sector seccionado sin diferenciación más precisa.',term,[11,12]);
 add(16,16,'INT','Interfaz medular','Interfaz','cut','Contacto entre las máscaras de médula y colector.',term,[12,40]);
 ['Corteza superficial','Corteza profunda','Unión corticomedular'].forEach((n,i)=>add(190+i,11,'Z'+i,n,['Cort. superf.','Cort. prof.','Unión CM'][i],'cut','Banda estimada según la distancia a la superficie y a la médula. Límite histológico sin confirmar.',term,[11,12,13,24,33]));
 add(55,55,'REB','Reborde de disección','Reborde*','dissect','Cara interna de una ventana ilustrativa para exponer las estructuras profundas.','Superficie ilustrativa',[10,11,12]);
 add(40,40,'SC','Sistema colector','Colector','collector','Continuidad de la vía urinaria desde los cálices hacia la pelvis y el uréter.',term,[155,156,157,175,176,177]);
 for(const [j,r] of DATA[S.ed].papilla.entries()){
  const i=j+1,label='P'+i,pos=sd?'Pirámide renal ':'Región medular candidata ';
  const extra=sd?'Modelo de referencia.':i===1?'Región posiblemente compuesta. Se conservó como P1 al faltar evidencia para delimitar papilas independientes.':i===5?'Sin contacto directo con el colector.':!r.eligible?'Sin base o papila fiable.':'La cercanía al colector no demuestra una papila histológica.';
  add(60+i,12,label,pos+label,(sd?'Pirámide ':'Región ')+label+(!r.eligible?'*':''),'medulla',extra,r.eligible?term:unclear,[80+i,100+i,120+i,13,12,23,32],'piramide '+label+' piramide medular '+label);
  if(!r.eligible)continue;
  add(80+i,12,'PAP'+i,'Papila renal '+label+(sd?'':' · probable'),'Papila '+label+(sd?'':'*'),'medulla','Polo apical orientado hacia la luz calicial. '+extra,term,[60+i,120+i,100+i],'vertice de la piramide '+label);
  add(100+i,12,'BASE'+i,'Base de la pirámide '+label,'Base '+label,'medulla','Extremo medular orientado hacia la corteza. Se estima en el lado opuesto al polo papilar.',term,[60+i,192,24,33]);
 }
 const groups=['superior','medio','inferior'];
 for(let i=0;i<3;i++)add(155+i,40,'G'+(i+1),'Grupo calicial '+groups[i],'Grupo '+groups[i],'collector','Agrupación de vías de drenaje según su trayecto hasta la pelvis. La agrupación no presupone un cáliz mayor independiente.',cup,[175,...Object.keys(area.cups).map(Number).filter(k=>inGroup(k,i+155))]);
 for(const [key,data] of Object.entries(area.cups)){
  const k=+key,g=data.g,gr=154+g,i=data.ruta,l='P'+i;
  let n,s,desc,links,src=cup;
  if(k<=134){
   const rec=!sd&&[7,9].includes(i);
   n=(rec?'Receso calicial incierto ':sd?'Cáliz menor ':'Cáliz menor probable ')+l;
   s=(rec?'Receso ':'Cáliz ')+l+(sd?'':'*');
   desc=rec?'Receso próximo a una región sin papila fiable.':'Zona de recepción de la papila asociada a '+l+'.';
   if(rec)src=unclear;
   links=[80+i,60+i,140+i,gr,175];
  }else if(k<155){
   n='Infundíbulo calicial '+l;s='Infund. '+l;desc='Trayecto de salida estimado en la luz que conecta la zona calicial con su grupo. No se separa un cuello sin límite distinguible.';links=[120+i,gr,175];
  }else if(k<170){
   n=(k<=160?'Cáliz mayor ':'Confluencia del grupo ')+groups[g-1]+(sd?'':' probable');s=(k<=160?'Mayor ':'Confl. ')+groups[g-1]+(sd?'':'*');
   desc='Zona de confluencia de trayectos caliciales hacia la pelvis.';links=[gr,175];
  }else{
   [n,s,desc,links]=({175:['Pelvis renal','Pelvis','Cavidad que reúne los trayectos caliciales y se continúa con la unión ureteropélvica.',[155,156,157,176]],176:['Unión ureteropélvica','Unión UP','Transición gradual de la pelvis al uréter proximal.',[175,177]],177:['Uréter proximal','Uréter','Conducto que prolonga la salida de la pelvis renal.',[176,175]]})[k];
  }
  add(k,40,'C'+k,n,s,'collector',desc+(sd?'':' División interpretativa sin fase excretora confirmada.'),src,links,k===176?'upu upj union pieloureteral':k<155?l:'');
 }
 const VA=['Arteria renal','Divisiones hiliares arteriales','Arterias segmentarias','Arterias interlobares','Arterias arcuatas','Arterias interlobulillares','Red arterial cortical fina'];
 const VV=['Vena renal','Tributarias hiliares','Venas interlobares','Venas arcuatas','Venas interlobulillares','Red venosa cortical','Venas estrelladas'];
 for(const base of [20,30]){
  const ven=base===30,names=ven?VV.slice(0,sd?7:6):VA;
  const desc=ven?['Recibe el drenaje del riñón a través de las tributarias hiliares.','Confluencias del retorno venoso cerca del hilio.','Recogen el drenaje entre las regiones medulares.','Reciben la sangre cortical cerca de las bases medulares.','Conducen el retorno desde la corteza hacia las arcuatas.','Trayectos finos corticales. La densidad es la del modelo anterior.','Vénulas superficiales esquemáticas.']:['Tronco de aporte arterial al hilio.','Ramas próximas al hilio. No se infieren divisiones anterior y posterior individuales.','Ramas del modelo. '+(sd?'Cinco territorios de referencia en la guía.':'Sin asignación de territorios clásicos al espécimen.'),'Trayectos que discurren entre regiones medulares.','Se curvan cerca de la base medular sin formar anillos obligatorios.','Trayectos radiados hacia la corteza desde el nivel arcuato.','Red cortical de referencia. No representa todos los capilares.'];
  names.forEach((n,i)=>{
   const k=base+i,tag=ven?levelsV[i]:levelsA[i],sing=n.replace('Arterias','Arteria').replace('Venas','Vena').replace('interlobulillares','interlobulillar').replace('interlobares','interlobar').replace('arcuatas','arcuata').replace('segmentarias','segmentaria').replace('Divisiones hiliares arteriales','División hiliar arterial').replace('Tributarias hiliares','Tributaria hiliar');
   const alias=sing+([25,34].includes(k)?' '+(ven?'venas':'arterias')+' radiadas corticales interlobulares':'')+([24,33].includes(k)?' arciformes':'');
   add(k,k,(ven?'VEN':'ART')+i,n,tag,k===36?'stars':ven?'vf':'af',desc[i],term,[i?(k===36?34:k-1):187,i<names.length-1&&k!==35?k+1:0,...(k===34&&sd?[36]:[])],alias);
   const a=lookup(k);
   catalogue(k).forEach((r,j)=>{
    const peers=sharedAxes[r[0]]||[],link=r[6];
    anatomyIndex.set(r[0],{...a,k:r[0],id:r[0],n:sing+' · '+r[0],s:r[0],record:r,idx:j+1,
     rel:[k,...(link?[link[1]||base+link[0],...link[2]]:[]),...peers,...(r[4]?[60+r[4]]:[])],
     src:peers.length?'Eje con tramo compartido':sd?term:r[5]===2?'Extensión interpretativa':'Eje interpretado del modelo',
     alias:clean(a.alias+' '+r[0]+' '+(r[4]?'P'+r[4]:'')),
     desc:desc[i]+(r[5]===2?' Calibre y superficie reconstruidos sobre el eje anterior.':'')+' Eje de '+mm(r)+'. '+(r[4]?'Cerca de P'+r[4]+'. La vecindad no demuestra un territorio. ':'')+(r[7]||'')+(peers.length?' Parte del recorrido coincide con '+peers.join(' y ')+'. No se pueden contar como vasos independientes.':'')});
   });
  });
 }
 if(sd)['superior','anterosuperior','anteroinferior','inferior','posterior'].forEach((n,i)=>add(201+i,22,'SEG'+(i+1),'Arteria segmentaria '+n,'Seg. '+n,'guide','Territorio arterial esquemático. Sin equivalencia individual con el espécimen.',term,[22,23],i===0?'apical':''));
 for(const k of [51,52])add(k,k,'SEC'+k,k===51?'Sección arterial':'Sección venosa',k===51?'Sección A.':'Sección V.','cut','Intersección del plano con la máscara vascular. No permite deducir el eje exacto.',term,[k===51?20:30]);
 if(!sd)TRACKS.forEach((r,j)=>add(211+j,53,'T'+r.id,'Trayecto HiP-CT T'+r.id,'T'+r.id+'*','review','Trazo candidato del volumen. No se ha confirmado su identidad arterial o venosa.',unclear,[14,11]));
}
function keyAt(i){
 const id=pick.pixels[i]%64,k=pick.pixels[i+3];
 if(id===53)return 210+S.track;
 if(id===54)return 0; if(id===56)return 195;
 return k&&lookup(k)?k:id;
}
function activeName(){return S.labels?lookup(ID.selected??branch()?.[0]):null}
function connectNames(u,m){
 indexNames();
 const data=DATA[S.ed],[y,z,x]=data.dims.map(q=>Math.ceil(q/2));
 gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_3D,GPU.names??=gl.createTexture());
 if(GPU.nameEd!==S.ed){
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,p,gl.NEAREST);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,p,gl.CLAMP_TO_EDGE);
  gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,x,z,y,0,gl.RGBA,gl.UNSIGNED_BYTE,cache.get(S.ed+'Names').volume);GPU.nameEd=S.ed
 }
 gl.uniform1i(u.structures,15);gl.uniform1f(u.units,5/data.step);gl.uniform3fv(u.basis,data.origin);common(u,m);
 const a=activeName(),k=a?.k||0,r=a?.record;
 gl.uniform1i(u.chosen,typeof k==='string'||k>210?a.code:k);
 if(k>=155&&k<=157){const arr=new Int32Array(30);arr.set(Object.keys(dictionary().cups).map(Number).filter(q=>inGroup(q,k)));gl.uniform1iv(u['members[0]'],arr)}
 gl.uniform1i(u.tracedName,r?r[5]===2?2:1:0);
 if(r){
  const pts=[];for(let j=0;j<=12;j++)pts.push(...routePoint(r,3*Math.round((r[3].length/3-1)*j/12)));
  gl.uniform3fv(u['chosenLine[0]'],pts);gl.uniform1f(u.lineWidth,(r[1]+14)/1000)
 }
}
