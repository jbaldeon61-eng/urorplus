const areaTest = `
uniform highp sampler3D areaMap;
uniform highp float mapScale;
uniform highp vec3 originMap;
uniform int zone;
bool remote(highp vec3 q){
  highp vec3 uv=(((q-originMap)*mapScale).xzy+vec3(.5))/vec3(textureSize(areaMap,0));
  return int(texture(areaMap,uv).r*255.+.5)!=zone;
}
`;
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec2 oct;
layout(location=2) in vec4 extra;
uniform mat3 rot;
uniform vec2 scale,pan;
out vec3 world,N;
out vec2 material;
flat out int level,region;
void main(){
 world=position/5300.;
 vec3 n=vec3(oct,1.-abs(oct.x)-abs(oct.y));
 if(n.z<0.)n.xy=(1.-abs(n.yx))*sign(n.xy+vec2(.00001));
 N=rot*normalize(n);
 level=int(extra.x+.1);region=int(extra.y+.1);material=extra.zw/255.;
 vec3 q=rot*world;
 gl_Position=vec4(q.xy*scale+pan,-q.z*.125,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 world,N;
${areaTest}
in vec2 material;
flat in int level,region;
uniform vec3 tint,tips[14],axisLine[13];
uniform float reach;
uniform int softGroup,readAxis,backing;
uniform float planeD,expose,power,opacity;
uniform int kind,cutAxis,cutSign,paint,shade,pattern,isDid,isMotion,mark,code;
uniform highp sampler3D grain;
out vec4 color;
float noise3(vec3 p){return texture(grain,p).r-.5;}
void main(){
 if(zone>0 && remote(world))discard;
 if(cutAxis>=0 && (world[cutAxis]-planeD)*float(cutSign)>.00018)discard;
 vec3 n=normalize(N);if(n.z<0.)n=-n;
 bool vessel=kind==5||kind==6||kind==8||kind==9;
 vec3 c=tint;
 float sheen=.0,rough=0.,mottle=0.,micro=0.,ao=material.y;
 if(vessel){
   c=mix(c,kind==5?vec3(.82,.123,.125):vec3(.143,.425,.79),isDid==0?.28:.08);
   c*=1.035-.04*float(level)/5.;
 }
 if(kind==0)c=isDid==0?vec3(.704,.258,.202):vec3(.793,.328,.243);
 if(kind==1&&backing==0)c=mix(c,vec3(.76,.328,.248),.53);
 if(kind==10)c=vec3(.93,.726,.582);

 if(kind==2){
   float offset=fract(.61803399*float(region))-.5;
   c=mix(vec3(.76,.354,.286),vec3(1.,.696,.51),.46+offset*.59);
 }
 if(kind==3)c=vec3(.811,.391,.295);
 if(kind==4)c=isDid==0?vec3(1.,.839,.583):vec3(1.,.832,.49);
 float pap=kind==2?smoothstep(.613,.938,material.x):0.;
 if(kind==2){
   bool uncertain=(isDid==0&&(region==5||region==7||region==9));
   if(uncertain)pap=0.;
   c=mix(c,mark==1?vec3(1.,.865,.674):vec3(1.,.759,.557),pap*(mark==1?1.:.52));
 }
 if(isMotion==0){
  float silk=noise3(world*1.06);
  mottle=noise3(world*.26);
  micro=noise3(world*4.7);
  if(pattern==1){
   if(!vessel){
    float relic=clamp(material.x-.60,-.24,.26);
    c*=1.+.042*silk+.041*mottle+.031*micro+relic*.235;
    if(kind==2){
     vec3 v=world-tips[clamp(region-1,0,13)];
     vec3 u=v/(length(v)+.14);
     float ray=noise3(u*.86+.063*world)+.53*noise3(1.65*u+.14*world);
     float blend=(isDid==0&&(region==5||region==7||region==9))?.018:.122;
     float stria=noise3(2.33*u+.074*world)*.60+noise3(u*3.21+.11*world)*.40;
     c*=1.+blend*(1.22*ray+1.22*stria);
     c=mix(c,vec3(.973,.714,.569),.19*smoothstep(.35,1.45,length(v)));

     c=mix(c,c*vec3(1.075,1.086,1.09),1.-smoothstep(.02,.58,length(v)));
    }
    c+=vec3(.044,.018,.008)*mottle;
    if(kind==0||kind==1){
      float grainA=noise3(world*2.7)+.57*noise3(world*6.15);
      c*=1.+(isDid==1?.035:.087)*grainA;
      c+=vec3(.066,.041,.03)*smoothstep(.22,.62,grainA);
    }
    if(kind==10)c+=vec3(.071,.066,.057)*noise3(world*vec3(2.55,.23,1.54));

   }else c*=1.+.054*silk+.032*mottle;
   vec3 jitter=vec3(micro,silk,noise3(world.yzx*4.5));
   n=normalize(n+jitter*(vessel?.021:kind==2?.016:.049));
  }
 }
 vec3 key=normalize(vec3(-.71,.78,.83));
 vec3 rim=normalize(vec3(.8,.52,-.56));
 vec3 fill=normalize(vec3(.82,-.23,.68));
 float K=dot(n,key),F=max(0.,dot(n,fill)),R=max(0.,dot(n,rim));
 float edge=pow(1.-max(n.z,0.),3.);
 float wrap=vessel?.29:kind==2?.48:.46;
 vec3 irradiance=vec3(.23,.205,.21)+vec3(.85,.82,.78)*max(0.,(K+wrap)/(1.+wrap))+vec3(.16,.21,.275)*F;
 if(isMotion==0){
  float gloss=vessel?28.:kind==4?19.:kind==10?44.:kind==2?10.:18.;
  vec3 h=normalize(key+vec3(0.,0.,1.));
  float nh=max(dot(n,h),0.);
  float lobe=pow(nh,gloss)*.55+pow(nh,gloss*3.45)*.35;
  sheen=lobe*(vessel?.132:kind==4?.119:kind==10?.27:kind==0?.152:.065)+pow(max(dot(n,normalize(fill+vec3(0.,0.,1.))),0.),42.)*.065;
  if(pattern==1)sheen*=1.+.35*micro;
  if(kind<=3){
    float back=(1.-smoothstep(-.4,.33,K))*smoothstep(-.75,.11,K);
    irradiance+=vec3(.23,.082,.04)*back;
    sheen+=.052*pow(1.-clamp(dot(n,vec3(0.,0.,1.)),0.,1.),3.);
  }
  if(kind==4)irradiance+=vec3(.069,.027,.012)*(1.-K);

 }else sheen=pow(max(0.,dot(n,vec3(-.28,.36,.892))),18.)*.108;
 if(shade==1){irradiance=vec3(.18+.9*max(K,0.)+.22*F);ao*=ao;}
 if(shade==2){irradiance=vec3(.58+.48*max(K,0.));sheen=0.;edge=0.;R=0.;ao=1.;}
 if(shade==0){
   irradiance=mix(irradiance,vec3(.87,.855,.82),vessel?.15:.105);
   if(backing==1&&kind==1)irradiance*=.91;
 }
 c=c*irradiance*mix(.38,1.,ao)*power;
 c+=sheen*vec3(1.,.95,.895)+(.218*R*R+.056*edge)*vec3(.66,.92,1.);
 c=clamp(c*expose,0.,1.);
 int id=code+((kind==5||kind==6)?level:0);
 if(kind==2&&region>0&&region<=14)id=64+region;
 if(kind==5&&isDid==1&&code==20&&level==2&&region>=1&&region<=5&&softGroup==0)id=230+region;
 if(softGroup==1){
   // La cobertura sólo afecta al aspecto del borde entre grupos. Los índices no cambian.
   float strength=1.;
   bool guided=(kind==5&&level>=3&&level<=5)||(kind==6&&level>=2&&level<=4);
   if(readAxis==1&&guided&&code<64&&reach==0.){
     float q=smoothstep(.17,.85,material.x);
     strength=mix(.71,1.,q);
     c*=.926+.074*q;
   }
   if(guided&&isDid==0&&code<64&&readAxis==1)c=mix(c,kind==6?vec3(.37,.75,1.):vec3(1.,.37,.31),.22*material.x);
   if(reach>0.){
    float ds=1000.;
    for(int j=0;j<12;j++){
     vec3 u=world-axisLine[j],e=axisLine[j+1]-axisLine[j];
     vec3 v=u-e*clamp(dot(u,e)/max(1.e-9,dot(e,e)),0.,1.);
     ds=min(ds,dot(v,v));
    }
    float nearPath=1.-smoothstep(reach+.012,reach+.104,sqrt(ds));
    if(nearPath<.035)discard;
    strength*=nearPath;
    c=mix(c,vec3(1.,.86,.42),nearPath*.13);
   }
   id=1+(level+7*(code/64))*9+int(floor(strength*8.+.5));
 }
 color=vec4(c,paint==1?float(id)/255.:opacity);
}`;
const planeVS = `#version 300 es
uniform mat3 rot;
uniform vec2 scale,pan;
uniform vec3 origin,size;
uniform float planeD;
uniform int axis, preview;
out vec2 uv;
out vec3 pos3;
void main(){
 vec2 a=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
 uv=vec2(a.x,1.-a.y);
 pos3=origin+size*(axis==0?vec3(0.,a.y,a.x):axis==1?vec3(a.x,0.,a.y):vec3(a,0.));
 pos3[axis]=planeD;
 vec3 q=rot*pos3;gl_Position=preview==1?vec4(uv*2.-1.,0.,1.):vec4(q.xy*scale+pan,-q.z*.125,1.);
}`;
const planeFS = `#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
in vec3 pos3;
uniform highp sampler2D img,field,lumen;
uniform highp sampler3D grain;
uniform int paint,soften,kind,features,isDid,ax;
uniform float expose,rimOpacity;
uniform vec3 tips[14];
out vec4 color;
float noise3(vec3 p){return texture(grain,p).r-.5;}
float band(float x, float w){return 1.-smoothstep(0.,w,abs(x));}
void main(){
 vec2 dim=vec2(textureSize(img,0)), px=1./dim;
 vec2 at=uv*(1.-px)+.5*px;
 if(kind==4){
   vec2 ds=(texture(field,at).rg*255.-128.)/25.;
   if(ds.x<0.||ds.y>0.)discard;
   float outer=band(ds.x,.8),lip=band(ds.x-1.,1.);
   vec3 c=mix(vec3(.855,.414,.30),vec3(.995,.633,.409),smoothstep(0.,9.,ds.x));
   float t=soften==1?noise3(pos3*.68)*.13+noise3(pos3*3.46)*.092+noise3(pos3*7.57)*.085:0.;
   c*=.98+.20*(.5-uv.y)+t-.26*outer+.16*lip;
   c*=.76+.24*smoothstep(0.,3.,-ds.y);
   c+=vec3(.17,.091,.045)*band(ds.y+1.05,.77);
   c+=vec3(.093,.066,.058)*band(ds.x-1.04,.44);
   c*=1.-.19*band(ds.y+.14,.51);
   color=vec4(c*expose,paint==1?11./255.:rimOpacity);return;
 }
 vec4 dat=texture(img,at);
 int code=int(dat.a*255.+.5);
 vec4 d=(texture(field,at)-.5)*6.71;
 vec4 a=texture(field,at+vec2(.79*px.x,0.)), b=texture(field,at-vec2(.79*px.x,0.));
 vec4 f=texture(field,at+vec2(0.,.79*px.y)), g=texture(field,at-vec2(0.,.79*px.y));
 // El filtrado continuo se aplica solo a la representación del tejido.
 d=mix(d,((a+b+f+g)*.25-.5)*6.71,kind==0?.29:.0);
 bool sinus=(features&1)!=0&&d.w>=0.;
 bool cup=(features&2)!=0&&d.z>=0.;
 bool mark=code==13||code==16||code==17;
 vec2 arms=vec2(-4.);
 if(kind==0&&(features&12)!=0){
  vec2 rad=(texture(lumen,at).rg-.5)*6.52;
  if((features&4)!=0)arms.x=rad.x;
  if((features&8)!=0)arms.y=rad.y;
 }
 float sd=max(arms.x,arms.y);
 if(kind==0&&d.x<0.&&!sinus&&!cup&&!mark&&sd<0.)discard;
 if(kind==3||kind==1||kind==2){
   if(code==0)discard;
   color=vec4(dat.rgb,paint==1?float(code==17?12:code)/255.:1.);return;
 }
 float light=1.02+.119*(.5-at.y)+.078*(.5-at.x);
 float n=.0,v=.0,m=.0,t=.0;
 if(soften==1){
  n=noise3(pos3*.42);
  m=noise3(pos3*2.26);
  v=noise3(pos3*5.45);
  t=noise3(pos3*.12);
 }
 float q=isDid==1||code==14||code==40?0.:clamp((dat.r-.53),-.32,.31);
 float fib=.0;
 int id=code==15?15:11;
 vec3 cortex=mix(vec3(.56,.178,.146),vec3(.821,.345,.25),.62+.32*n+.32*t);
 cortex*=1.+.067*v+.068*m+.065*n+.22*q;
 if(soften==1){
   float specks=smoothstep(.24,.46,noise3(pos3*7.4)+.26*m);
   cortex=mix(cortex,vec3(.47,.154,.122),specks*.24);
   cortex+=vec3(.037,.024,.012)*band(d.x-1.47,.62);
 }
 float edge=band(d.x,1.6);
 float rim=band(d.x-.30,.54);
 cortex=mix(cortex,vec3(.45,.118,.09),edge*.59);
 cortex+=vec3(.23,.133,.087)*rim;
 if(code==15)cortex=mix(cortex,vec3(.84,.49,.30),.25);
 vec3 c=cortex;
 if(d.y>-.84){
  int region=int(dat.g*255.+.5);
  vec3 tip=tips[clamp(region-1,0,13)],vtip=pos3-tip;
  vec3 u=vtip/(length(vtip)+.12);
  if(soften==1&&region>0&&region<=14){
   float fade=(isDid==0&&(region==5||region==7||region==9))?.29:1.;
   fib=(.188*noise3(.82*u+.043*pos3)+.14*noise3(u*1.79+.064*pos3)+.098*noise3(u*2.47+.073*pos3)) * fade;
  }
  if(soften==1&&region>0&&region<=14&&!(isDid==0&&(region==5||region==7||region==9))){
    vec3 ray=vtip/max(.18,length(vtip));
    fib+=.143*noise3(2.7*ray+.031*pos3)+.099*noise3(ray*4.1+.074*pos3);
  }
  float base=smoothstep(.16,isDid==1?1.97:1.28,length(vtip));
  vec3 med=mix(vec3(1.,.824,.652),vec3(.896,.565,.413),base);
  med*=1.+fib+.069*m+.078*v+.378*q;
  float border=band(d.y,.87);
  c=mix(cortex,med,smoothstep(-.29,.29,d.y));
  c*=1.-.129*border;
  c+=vec3(.051,.026,.008)*band(d.y-.7,.59);
  if(d.y>0.)id=12;
 }
 if((features&1)!=0&&d.w>-.7&&d.y<.0){
  vec3 fat=vec3(.968,.756,.48)*(1.+.159*n+.064*m+.087*t+.080*v);
  float s=smoothstep(-.34,.37,d.w);
  c=mix(c,fat,s);c*=1.-.225*band(d.w,1.);
  if(s>.5)id=14;
 }
 if((features&2)!=0&&d.z>-.93){
  float lum=smoothstep(.25,1.31,d.z);
  vec3 wall=mix(vec3(1.,.887,.65),vec3(.492,.223,.076),lum);
  wall*=1.+.038*n+.024*v+.035*m+.125*(a.z-b.z+f.z-g.z);
  wall+=vec3(.098,.083,.048)*band(d.z-.44,.38);
  wall*=1.-.155*band(d.z-1.27,.61);
  c=mix(c,wall,smoothstep(-.22,.25,d.z));
  c*=1.-.245*band(d.z+.21,.75);
  c+=vec3(.15,.105,.063)*band(d.z-.63,.5);
  if(cup)id=40;
 }
 if(sd>-.33){
   bool arterial=arms.x>arms.y;
   vec3 rim=arterial?vec3(1.,.338,.305):vec3(.32,.74,1.);
   vec3 inner=arterial?vec3(.43,.029,.046):vec3(.03,.148,.405);
   vec3 section=mix(rim,inner,smoothstep(.18,1.12,sd));
   section*=1.+.09*m+.072*v+.074*n;
   section+=vec3(.23,.176,.11)*band(sd-.32,.36);
   c=mix(c,section,smoothstep(-.33,.075,sd));
   c*=1.-.26*band(sd+.15,.47);
   if(sd>=0.)id=arterial?51:52;
 }
 if(code==13&&sd<0.&&!cup){
   c=mix(c,vec3(.851,.392,.267)*(1.+.09*m+.093*n+.065*v),.73);
   c*=1.-.11*band(d.y+.6,.85);id=13;
 }else if(code==16||code==17){
   c=mix(c,code==17?vec3(1.,.86,.54):vec3(.21,.95,.82),code==17?.39:.84);
   id=code==17?12:code;
 }
 float rel=dot(a-b+f-g,vec4(.18,.31,.20,.14));
 c*=light*(1.+rel);
 color=vec4(clamp(c*expose,0.,1.),paint==1?float(id)/255.:1.);
}`;

const screenVS = `#version 300 es
out vec2 uv;
void main(){uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(uv*2.-1.,0.,1.);}`;
function mixShader(n) {
  return `#version 300 es
precision highp float;
in vec2 uv;
uniform highp sampler2D col[${n}],depth[${n}];
uniform float alpha[${n}];
uniform int respect,coverage,systemId;
uniform highp sampler3D structures;
uniform vec3 basis;
uniform mat3 rot;
uniform vec2 scale,pan;
uniform float units;
uniform int chosen,tracedName;
uniform vec3 chosenLine[13];
uniform float lineWidth;
uniform int members[30];
uniform vec2 pixel;
uniform float shadow;
layout(location=0) out vec4 result;
layout(location=1) out vec4 ids;
void main(){
 vec4 a[${n}];float z[${n}],blend[${n}];
 ${Array.from({ length: n }, (_, i) => 'a[' + i + ']=texture(col[' + i + '],uv); z[' + i + ']=texture(depth[' + i + '],uv).x; blend[' + i + ']=alpha[' + i + '];').join('\n')}
 if(shadow>0.&&a[0].a>0.){
  float sum=0.;
  for(int j=0;j<10;j++){
   float theta=float(j)*2.4;vec2 d=vec2(sin(theta),cos(theta))*pixel*(2.5+float(j)*1.29);
   float dz=z[0]-texture(depth[0],uv+d).r;
   sum+=smoothstep(.001,.012,dz)*(1.-smoothstep(.013,.066,dz));
  }
  a[0].rgb*=1.-shadow*sum*.056;
 }
 if(respect==1)for(int i=1;i<${n};i++)for(int j=i;j>0;j--){
 if(z[j-1]<z[j]){float t=z[j];z[j]=z[j-1];z[j-1]=t;t=blend[j];blend[j]=blend[j-1];blend[j-1]=t;vec4 b=a[j];a[j]=a[j-1];a[j-1]=b;}
 }
 vec4 c=vec4(0.);float id=0.,pickedDepth=0.;
 for(int i=0;i<${n};i++)if(a[i].a>0.){
 float k=blend[i],code=a[i].a;
 if(i==coverage){
  int tag=int(code*255.+.5)-1,groupIndex=tag/9;
  float gain=float(tag%9)/8.;
  code=float(systemId+groupIndex%7+(groupIndex/7)*64)/255.;
  k*=gain;
 }
 c=vec4(k*a[i].rgb,k)+(1.-k)*c;
 if(i==coverage||k>=.47||id==0.){id=code;pickedDepth=z[i];}
 }
 float dep=floor(pickedDepth*65535.+.5);int cls=int(id*255.+.5),sub=0;
 if(cls>0){
 vec3 p=transpose(rot)*vec3((2.*uv-1.-pan)/scale,8.-pickedDepth*16.);
 int rr=0;
 if(cls>=65&&cls<=78){rr=cls-64;cls=12;}
 if(cls>=231&&cls<=235){sub=cls-30;cls=22;}
 int a=cls%64;
 if(a==40||a==10||a==11||a==12||a==16){
  ivec4 reg=ivec4(texture(structures,((p-basis).xzy*units+.5)/vec3(textureSize(structures,0)))*255.+.5);
  if(a==10)sub=reg.b;
  if(a==11)sub=reg.a;
  if(a==40)sub=reg.g;
  if(a==12||a==16){
    sub=(rr==0||reg.r%20==rr)?reg.r:60+rr;
    if(sub>0&&a==16){a=12;cls=12;}
  }
 }
 bool yes=chosen>0&&(chosen==a||chosen==sub||(chosen==194&&a==10)||(chosen==195&&a==56)||
 (chosen>60&&chosen<=74&&a==12&&sub%20==chosen-60));
 if(chosen>=155&&chosen<=157&&a==40&&sub>0){
 for(int j=0;j<30;j++) if(members[j]==sub)yes=true;
 }
 if(yes&&tracedName>0){
 float ds=500.;
 for(int j=0;j<12;j++){
 vec3 u=p-chosenLine[j],e=chosenLine[j+1]-chosenLine[j];
 vec3 v=u-e*clamp(dot(u,e)/max(dot(e,e),1.e-9),0.,1.);
 ds=min(ds,dot(v,v));
 }
 yes=(tracedName==2?cls/64==3:cls/64==0)&&ds<=lineWidth*lineWidth;
 }
 if(yes)c.rgb=mix(c.rgb,vec3(.32,1.,.82)*c.a,.34);
 id=float(cls)/255.;
 }
 result=c;ids=vec4(id,floor(dep/256.)/255.,mod(dep,256.)/255.,float(sub)/255.);
}`;
}

// Iluminación por vértice durante el gesto. La pasada de reposo recupera los materiales completos.
const gestureVS = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec2 oct;
layout(location=2) in vec4 extra;
uniform mat3 rot;
uniform vec2 scale,pan;
uniform vec3 tint;
uniform int cutAxis,cutSign,shade,mark,kind,strip;
uniform highp vec3 centerPath[13];uniform highp float traced;
uniform float planeD,opacity,power,expose;
out vec4 ink;
out float clipDist;
${areaTest}
void main(){
 vec3 p=position/5300.;
 vec3 q=rot*p;
 gl_Position=vec4(q.xy*scale+pan,-q.z*.125,1.);
#ifndef FREE_ROTATION
 clipDist=cutAxis<0?-1.:(p[clamp(cutAxis,0,2)]-planeD)*float(cutSign);
 if(zone>0&&remote(p))clipDist+=24.;
 if(traced>0.){
   float d=30.;
   for(int i=0;i<12;i++){
     vec3 a=p-centerPath[i],b=centerPath[i+1]-centerPath[i];
     vec3 r=a-b*clamp(dot(a,b)/max(dot(b,b),1e-8),0.,1.);
     d=min(d,dot(r,r));
   }
   clipDist=max(clipDist,sqrt(d)-traced-.095);
 }
#endif
 vec3 n=vec3(oct,1.-abs(oct.x)-abs(oct.y));
 if(n.z<0.)n.xy=(1.-abs(n.yx))*sign(n.xy+vec2(.00001));
 n=normalize(rot*n);
 if(strip==1){
   vec2 side=vec2(-n.y,n.x);
   float len=length(side);
   side=(len>.001?side/len:vec2(1.,0.))*(extra.w>127.?1.:-1.);
   gl_Position.xy+=side*extra.z*.001*scale;
   ink=vec4(tint*expose*power*(.89-.16*side.x+.14*side.y),opacity);
   return;
 }
 if(n.z<0.)n=-n;
 float nl=dot(n,vec3(-.45,.628,.628));
 float l=.28+.74*max(.0,(nl+.24)*.806)+.17*max(.0,dot(n,vec3(.76,-.21,.63)));
 float h=max(.0,dot(n,vec3(-.28,.36,.89)));h*=h;h*=h;h*=h;
 if(shade==1)l=.24+.9*max(nl,.0);
 if(shade==2){l=.58+.48*max(nl,0.);h=0.;}
 vec3 albedo=kind==2&&mark==1&&extra.z>205.?vec3(.22,.96,.79):tint;
 ink=vec4((albedo*l*power*(.54+.00180*extra.w)+h*h*.149)*expose,opacity);
}`;
const gestureFS = `#version 300 es
precision mediump float;
in vec4 ink;
in float clipDist;
out vec4 color;
void main(){if(clipDist>.00018)discard;color=ink;}`;

// El recorrido libre mantiene la misma proyección, normales y color. Evita el muestreo
// de regiones y el descarte de fragmentos cuando no existe plano ni eje de inspección.
const freeVS=gestureVS.replace('#version 300 es','#version 300 es\n#define FREE_ROTATION 1');
const freeFS=`#version 300 es
precision mediump float;
in vec4 ink;
out vec4 color;
void main(){color=ink;}`;
