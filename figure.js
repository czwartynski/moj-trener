/* Postać 3D: model CC0 (MakeHuman), kinematyka odwrotna, podświetlanie mięśni. Jednostka: centymetr. */
window.Figure=(stage,EX,opt)=>{
const T=THREE,lin=h=>new T.Color(h).convertSRGBToLinear(),D=Math.PI/180,M=opt.model||MODEL,dir=opt.dir||'',sin=a=>Math.sin(a*D),cos=a=>Math.cos(a*D),v=(x,y,z)=>new T.Vector3(x,y,z),va=a=>v(a[0],a[1],a[2]);
const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.82;
stage.prepend(R.domElement);
const S=new T.Scene,C=new T.PerspectiveCamera(28,1,10,3000);
/* światło studyjne: otoczenie z dużych paneli */
{const e=new T.Scene,b=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
e.add(new T.Mesh(new T.SphereGeometry(50,24,16),new T.MeshBasicMaterial({color:0x35464a,side:1})));b(0xfff1df,7,14,16,14,14,14);b(0xcfe9ff,4,-20,8,6,8,20);b(0xdff4ff,5,-4,10,-22,18,10);b(0xffffff,2.5,0,24,0,16,16);
const g=new T.PMREMGenerator(R);S.environment=g.fromScene(e,.03).texture;g.dispose()}
const sun=new T.DirectionalLight(0xfff0df,1.75);sun.position.set(120,270,160);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.9;sun.shadow.radius=3;
Object.assign(sun.shadow.camera,{left:-150,right:150,top:200,bottom:-150,near:20,far:700});S.add(sun);
const rim=new T.DirectionalLight(0xbfe6ff,1.1);rim.position.set(-170,130,-170);S.add(rim);
/* siatki */
/* zdekodowane dane zostają w modelu, żeby można było wrócić do tej postaci */
const bin=M.buf||(M.buf=Uint8Array.from(atob(M.bin),c=>c.charCodeAt(0)).buffer);M.bin=null;
const bones=M.bones.map(()=>{const b=new T.Bone;b.matrixAutoUpdate=false;return b}),ix=Object.fromEntries(M.bones.map((n,i)=>[n,i]));
const skel=new T.Skeleton(bones,M.rest.map(a=>new T.Matrix4().fromArray(a)));
const TL=new T.TextureLoader,tex=(f,s=1)=>{const t=TL.load(f,()=>dirty=2);if(s)t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
const uM={value:M.mus.map(()=>new T.Vector4(0,0,0,0))},uP={value:0};
const mus=(m)=>{m.onBeforeCompile=s=>{s.uniforms.uM=uM;s.uniforms.uP=uP;
 s.vertexShader='attribute vec3 mu;uniform vec4 uM[18];varying vec4 vM;varying float vA;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=mu.z;int mi=int(mu.x+.5);vM=mi<18?uM[mi]*mu.y:vec4(0.);');
 s.fragmentShader='uniform float uP;varying vec4 vM;varying float vA;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat mw=clamp(vM.a,0.,1.);vec3 mc=vM.rgb/max(vM.a,.001);diffuseColor.rgb*=mix(vec3(.62,.36,.3),vec3(1.),vA);diffuseColor.rgb=mix(diffuseColor.rgb,mc*(.55+.6*dot(diffuseColor.rgb,vec3(.33)))*mix(.45,1.,vA),mw*.86);')
 /* w pachwinie i pod pachą normalne ze skórowania potrafią odwrócić się od kamery (białe plamy): wtedy normalna z geometrii */
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 vd=normalize(vViewPosition),gn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));gn*=dot(gn,vd)<0.?-1.:1.;normal=normalize(mix(normal,gn,smoothstep(.7,.3,dot(normal,gn))));float nv=dot(normal,vd);if(nv<.05)normal=normalize(normal+(.05-nv)*vd);')
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=mc*mw*uP*mix(.4,1.,vA);')};return m};
const mats={body:mus(new T.MeshStandardMaterial({map:tex(dir+'skin.jpg'),bumpMap:tex(dir+'skin.jpg',0),bumpScale:.25,roughness:.56,envMapIntensity:.42,skinning:true})),
 shorts:mus(new T.MeshStandardMaterial({color:lin('#22344e'),roughness:.88,envMapIntensity:.4,skinning:true,side:2})),
 shoes:new T.MeshStandardMaterial({map:tex('shoe.jpg'),roughness:.7,skinning:true,side:2}),
 short02:new T.MeshStandardMaterial({map:tex(dir+'hair.png'),roughness:.85,alphaTest:.5,side:2,skinning:true,envMapIntensity:.22}),
 brow:new T.MeshStandardMaterial({map:tex(dir+'brow.png'),transparent:true,roughness:1,skinning:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
 eyes:new T.MeshStandardMaterial({map:tex(dir+'eye.jpg'),roughness:.12,skinning:true})};
mats.hair=mats.short02;mats.top=mus(new T.MeshStandardMaterial({color:lin('#22344e'),roughness:.82,envMapIntensity:.45,skinning:true,side:2}));
const unit=a=>{const r=new Float32Array(a.length);for(let i=0;i<a.length;i+=4){const t=a[i]+a[i+1]+a[i+2]+a[i+3];for(let j=0;j<4;j++)r[i+j]=a[i+j]/t}return r};
for(const p of M.parts){if(!mats[p.n])continue;let o=p.o;const n=p.v,g=new T.BufferGeometry,take=(A,c,k,norm)=>{const a=new A(bin,o,n*k);o+=a.byteLength;return new T.BufferAttribute(a,k,norm)};
 const q=new Int16Array(bin,o,n*3);o+=q.byteLength;const P=new Float32Array(n*3);for(let i=0;i<P.length;i++)P[i]=q[i]/200;g.setAttribute('position',new T.BufferAttribute(P,3));
 const uv=new Uint16Array(bin,o,n*2);o+=uv.byteLength;g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setIndex(new T.BufferAttribute(new Uint16Array(bin,o,p.i),1));o+=p.i*2;
 g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(new Int8Array(bin,o,n*3),x=>x/127),3));o+=n*3;
 g.setAttribute('skinIndex',new T.BufferAttribute(Uint16Array.from(new Uint8Array(bin,o,n*4)),4));o+=n*4;g.setAttribute('skinWeight',new T.BufferAttribute(unit(new Uint8Array(bin,o,n*4)),4));o+=n*4;
 if(p.m){const a=new Uint8Array(bin,o,n*3),m=new Float32Array(n*3);for(let i=0;i<n;i++){m[i*3]=a[i];m[i*3+1]=a[n+i]/255;m[i*3+2]=a[2*n+i]/255}g.setAttribute('mu',new T.BufferAttribute(m,3))}
 const k=new T.SkinnedMesh(g,mats[p.n]);k.bind(skel,new T.Matrix4);k.frustumCulled=false;k.castShadow=p.n!=='brow';k.receiveShadow=true;S.add(k)}
/* rekwizyty */
const pm=(c,r=.6,m=0)=>new T.MeshStandardMaterial({color:lin(c),envMapIntensity:m?1:.5,roughness:r,metalness:m}),box=(w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),pm(c));m.castShadow=m.receiveShadow=true;S.add(m);return m};
const cyl=(r,l,c,m=0,s=28)=>{const k=new T.Mesh(new T.CylinderGeometry(r,r,l,s),pm(c,.42,m));k.castShadow=k.receiveShadow=true;return k};
const dumb=()=>{const g=new T.Group;g.add(cyl(1.4,30,0xc4ccd0,.9));for(const s of[-1,1]){for(const[r,w,y,c]of[[6.6,3,8.2,0x15191c],[6.6,3,11.4,0x15191c],[5,2,14,0x15191c],[2.4,1.6,15.8,0xb8c0c4]]){const a=cyl(r,w,c,c>0x999999?.9:.1);a.position.y=s*y;g.add(a)}}S.add(g);return g};
const DB=[dumb(),dumb()],HD=dumb();HD.rotation.z=Math.PI/2;
const bench=box(60,7,30,0x22282c);const bl=[];for(const x of[-24,24]){const l=cyl(2,40,0xb9c4c8,.8);bench.add(l);l.position.set(x,-23,0)}
const wall=box(200,230,6,0xb4c5c6),mat=box(66,1.2,196,0x223b56),bar=new T.Group;{const b=cyl(1.7,130,0xc4ccd0,.9);b.rotation.z=Math.PI/2;bar.add(b);for(const x of[-62,62]){const l=cyl(2.6,230,0x2b3337,.5);l.position.set(x,0,0);bar.add(l)}S.add(bar)}
const BN=[0,1].map(()=>{const c=cyl(.75,1,0xe2572f,0,12);S.add(c);return c}),knob=new T.Mesh(new T.SphereGeometry(3,20,14),pm(0x20282c,.4));S.add(knob);
let floor;{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.6,'#aaa');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,256,256);
floor=new T.Mesh(new T.CircleGeometry(300,64),new T.MeshStandardMaterial({color:lin('#2f6b73'),roughness:.8,transparent:true,alphaMap:new T.CanvasTexture(c),envMapIntensity:.35}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.renderOrder=-1;S.add(floor)}
/* kinematyka */
const basis=(X,Y,Z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z)),one=v(1,1,1),ax=v(1,0,0),ay=v(0,1,0),az_=v(0,0,1),qa=(a,d)=>new T.Quaternion().setFromAxisAngle(a,d);
const set=(n,p,q)=>{const m=bones[ix[n]].matrixWorld;m.compose(p,q,one)};
const restQ=n=>{const e=M.rest[ix[n]],r=i=>v(e[i],e[4+i],e[8+i]).normalize();return basis(r(0),r(1),r(2))};
const frame=(down,x)=>{const Y=down.clone().negate().normalize(),X=x.clone().addScaledVector(Y,-x.dot(Y)).normalize();return{X,Y,Z:v(0,0,0).crossVectors(X,Y)}};
const fq=f=>basis(f.X,f.Y,f.Z);
function ik(a,b,l1,l2,pole){const d=b.clone().sub(a);let n=d.length();const mx=(l1+l2)*.998;b=b.clone();if(n>mx){d.multiplyScalar(mx/n);n=mx;b=a.clone().add(d)}n=Math.max(n,Math.abs(l1-l2)+.5);d.normalize();
 const p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.length()<.01)p.set(0,0,1);p.normalize();const c=Math.max(-1,Math.min(1,(l1*l1+n*n-l2*l2)/(2*l1*n)));return{mid:a.clone().addScaledVector(d,l1*c).addScaledVector(p,l1*Math.sqrt(1-c*c)),end:b,d,p}}
const JT={};const SP=[['s5',.2],['s4',.25],['s3',.25],['s2',.2],['che',.1]];
const RQ={};for(const s of'LR')for(const n of['u1','t1'])RQ[n+s]=restQ(n+s);
function limbTop(n1,n2,o,base,f,rq){const B=base.clone().multiply(rq),Y=ay.clone().applyQuaternion(B),sw=new T.Quaternion().setFromUnitVectors(Y,f.Y).multiply(B),q=fq(f);set(n1,o,sw.slerp(q,.5));set(n2,o,q)}
const L0=v(0,0,0);
function pose(o){let q=new T.Quaternion().setFromEuler(new T.Euler(o.p*D,(o.yw||0)*D,(o.r||0)*D,'ZXY')),pos=v(o.h[2]||0,o.h[0],o.h[1]);const pq=q.clone(),pp=pos.clone();set('pel',pos,q);
 let last=v(0,0,0);const step=(n,b,t,l)=>{const c=va(M.piv[n]);pos=pos.clone().add(c.clone().sub(last).applyQuaternion(q));last=c;q=q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(b*D,t*D,l*D)));set(n,pos,q)};
 for(const[n,f]of SP)step(n,(o.b||0)*f,(o.tw||0)*f,(o.lt||0)*f);
 const cq=q.clone(),cp=pos.clone(),cl0=va(M.piv.che);step('nk',(o.n||0)*.5,(o.hy||0)*.4,0);step('hd',(o.n||0)*.5,(o.hy||0)*.6,0);
 const chest=p=>p.sub(cl0).applyQuaternion(cq).add(cp);
 for(const i of[0,1]){const s=i?-1:1,z=i?'R':'L',mr=a=>v(a[0]*s,a[1],a[2]),pick=(k)=>i&&o[k+'R']?va(o[k+'R']):mr(o[k]);
  /* noga */
  const fa=i&&o.FR||o.F,hip=v(M.hip[0]*s,M.hip[1],M.hip[2]).applyQuaternion(pq).add(pp),ty=(fa[4]||0)*(i&&!o.FR?-1:1),fqn=new T.Quaternion().setFromEuler(new T.Euler(fa[3]*D,ty*D,(o.fr||0)*D,'ZYX')),ank=i&&o.FR?va(o.FR):mr(o.F),toe=M.toe;
  if(o.fr)fqn.setFromEuler(new T.Euler(fa[3]*D,0,o.fr*D,'ZXY'));
  if(!o.ak)ank.sub(v(0,-8.5,toe[2]).applyQuaternion(fqn));
  let k=ik(hip,ank,43,42,pick('kp')),hx=v(0,0,0).crossVectors(k.d.clone().negate(),k.p);
  const kn0=k.mid.clone(),an0=k.end.clone();limbTop('t1'+z,'t2'+z,hip,pq,frame(k.mid.clone().sub(hip),hx),RQ['t1'+z]);set('sh'+z,k.mid,fq(frame(k.end.clone().sub(k.mid),hx)));set('ft'+z,k.end,fqn);
  const tb=o.toe!==undefined?o.toe:o.ak?0:Math.max(0,Math.min(65,fa[3]));set('to'+z,va(toe).applyQuaternion(fqn).add(k.end),fqn.clone().multiply(qa(ax,-tb*D)));
  /* bark z ruchem łopatki */
  const L=M['clav'+z],SH=M['shoulder'+z],cv=chest(va(L));let ha=pick('H'),ep=pick('ep'),pa=mr(o.pa||(o.hc?[0,1,0]:o.hd?[1,0,0]:[0,0,-1])),hd=i&&o.hdR?va(o.hdR):o.hd?mr(o.hd):null;if(i)pa.negate();if(i&&o.paR)pa=va(o.paR);
  if(o.hc){ha=chest(ha);ep.applyQuaternion(cq);pa.applyQuaternion(cq);if(hd)hd.applyQuaternion(cq)}
  const a=ha.clone().sub(chest(va(SH))).normalize().applyQuaternion(cq.clone().invert()),el=Math.acos(Math.max(-1,Math.min(1,-a.y)))/D,up=Math.max(0,Math.min(1,(el-45)/135))*30+(o.shr||0);
  const cq2=cq.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(0,-(Math.max(-.7,a.z)*13+(o.pro||0))*s*D,up*s*D)));set('cl'+z,cv,cq2);
  const sh=va(SH).sub(va(L)).applyQuaternion(cq2).add(cv);
  k=ik(sh,ha,29,26,ep);hx=v(0,0,0).crossVectors(k.d.clone().negate(),k.p.clone().negate());
  limbTop('u1'+z,'u2'+z,sh,cq2,frame(k.mid.clone().sub(sh),hx),RQ['u1'+z]);
  const fd=k.end.clone().sub(k.mid).normalize(),ff=frame(fd,hx),hf=frame(hd||fd,pa);let tw=Math.atan2(hf.X.dot(ff.Z),hf.X.dot(ff.X))-M['tw'+z];tw=Math.atan2(Math.sin(tw),Math.cos(tw));
  const f0=fq(ff);set('f1'+z,k.mid,f0.clone().multiply(qa(ay,-tw*.3)));set('f2'+z,k.mid,f0.clone().multiply(qa(ay,-tw*.8)));const hq=fq(hf);set('ha'+z,k.end,hq);
  /* palce */
  const g=BN[0].visible&&o.loop!=='an'?1:o.g!==undefined?o.g:DB[0].visible||bar.visible||BN[0].visible?1:hd?0:.3;
  for(let n=1;n<6;n++){let p0=null,l0=null,qq=hq.clone();for(let j=1;j<4;j++){const nm='g'+n+j+z,of=va(M.fing[nm]);p0=p0?p0.clone().add(of.clone().sub(l0).applyQuaternion(qq)):of.clone().applyQuaternion(hq).add(k.end);l0=of;
   if(n>1)qq=qq.clone().multiply(qa(ax,(g===0?-6+(j>1?-4:0):g*[62,82,48][j-1])*D));else qq=qq.clone().multiply(qa(ay,g*[34,8,0][j-1]*s*D)).multiply(qa(ax,g*[8,30,40][j-1]*D));set(nm,p0,qq)}}
  JT[z]={sh:sh.clone(),el:k.mid.clone(),wr:k.end.clone(),hip:hip.clone(),kn:kn0,an:an0};
  const palm=v(0,-8.6,-3.1).applyQuaternion(hq).add(k.end);
  DB[i].position.copy(palm);DB[i].quaternion.setFromUnitVectors(ay,hf.X);
  if(o.loop){if(i){const p=o.loop==='an'?an0:palm,dd=p.clone().sub(L0),l=dd.length();BN[0].position.copy(L0).addScaledVector(dd,.5);BN[0].scale.y=l;BN[0].quaternion.setFromUnitVectors(ay,dd.normalize());if(o.loop==='an'){BN[1].position.copy(BN[0].position);BN[1].position.y+=2.2;BN[1].scale.y=l;BN[1].quaternion.copy(BN[0].quaternion)}}else L0.copy(o.loop==='an'?an0:palm)}
  else if(BN[i].visible){const lo=o.band[1]<5,an=lo?v(fa[0]*(i&&!o.FR?-1:1),3.5,fa[2]-3):va(o.band),dd=palm.clone().sub(an),l=dd.length();BN[i].position.copy(an).addScaledVector(dd,.5);BN[i].scale.y=l;BN[i].quaternion.setFromUnitVectors(ay,dd.normalize());knob.position.copy(an)}}
 if(HD.visible)HD.position.copy(v(0,5,19).applyQuaternion(pq).add(pp))}
/* stan i kamera */
/* siła pracy mięśnia → odcień: jasnożółty, pomarańczowy, intensywna czerwień */
const RAMP=[[0,lin('#ffe07a')],[.35,lin('#ffc23a')],[.6,lin('#ff8a1e')],[.85,lin('#ff3a12')],[1,lin('#f01205')]],tc=new T.Color;let imp=[],rise=1;
const work=x=>{if(x.wk!==undefined)return x.wk;const e=k=>{const p=x.pose(k,0,0),y=p.h[0]*6+(p.hc?0:(x.db?2:.4)*p.H[1])+p.F[1]+(p.b||0)*-(Math.cos(p.p*D)-.3)*.5+Math.cos(p.p*D)*120;if(p.band){const b=p.band;return y*.05+Math.hypot(p.H[0]-b[0],p.H[1]-b[1],p.H[2]-b[2])*9}return y+(p.p<-50?(p.b||0)*3:0)};return e(1)>=e(0)?1:0};
const light=lv=>M.mus.forEach((m,i)=>{const l=imp[i]*lv;if(!imp[i]){uM.value[i].set(0,0,0,0);return}let j=1;while(j<4&&l>RAMP[j][0])j++;const[p,a]=RAMP[j-1],[q,b]=RAMP[j];tc.copy(a).lerp(b,Math.max(0,Math.min(1,(l-p)/(q-p))));const al=Math.min(1,.12+l*1.15);uM.value[i].set(tc.r*al,tc.g*al,tc.b*al,al)});
let id=Object.keys(EX)[0],x=EX[id],t=0,last=0,az=0,el=9,taz=0,tel=9,dirty=2,play=opt.play,flip=0,zoom=1,W=1,H=1,first=1;
/* kąty stawów modelu (do liczenia powtórzeń z kamery) */
const ang=(a,b,c)=>a.clone().sub(b).angleTo(c.clone().sub(b))/D;
const api={joints(n,k,sd){pose(EX[n].pose(k,sd||0,k/2));dirty=1;const r={};for(const z of'LR'){const j=JT[z];r[z]={elbow:ang(j.sh,j.el,j.wr),knee:ang(j.hip,j.kn,j.an),hip:ang(j.sh,j.hip,j.kn),shoulder:ang(j.el,j.sh,j.hip)}}const m=JT.L.sh.clone().add(JT.R.sh).sub(JT.L.hip).sub(JT.R.hip);r.lean=m.angleTo(v(0,1,0))/D;return r},
 floor(c){floor.material.color.copy(lin(c));dirty=1},get playing(){return play},toggle(){play=!play;dirty=1},
 views(){const l=Math.abs(x.pose(0,0).p)>50&&!x.upv;return l?[['Bok',88,7],['Z góry',70,60],['Od spodu',70,-46]]:[['Przód',12,7],['Bok',88,7],['Tył',192,7]]},
 view(i){const q=api.views()[i];taz=q[1];tel=q[2];az=((az-taz)%360+540)%360-180+taz;dirty=1},
 show(n,fl){flip=fl||0;if(n!==id||first){first=0;id=n;x=EX[n];t=0;zoom=1;taz=x.az;tel=x.el||8;az=taz-18;el=tel}
  DB.forEach(d=>d.visible=!!x.db);HD.visible=!!x.hipdb;bench.visible=!!x.bench;wall.visible=!!x.wall;bar.visible=!!x.bar;{const o=x.pose(0,0);BN.forEach((b,i)=>b.visible=!!o.band||(o.loop==='an'||o.loop==='ha'&&!i));knob.visible=!!o.band&&o.band[1]>=5}mat.visible=!!x.mat;
  if(x.bench)bench.position.set(...(x.bench===1?[0,42.5,-35]:x.bench));if(x.wall)wall.position.set(0,115,x.wall===1?-15.8:x.wall);if(x.bar)bar.position.set(0,x.bar===1?228:x.bar,0);bar.children.slice(1).forEach(l=>l.position.y=-115+0);mat.position.set(0,-.55,x.mz||0);mat.rotation.y=x.r90?Math.PI/2:0;
  imp=M.mus.map(m=>{const s=x.sec.indexOf(m);return x.pri.includes(m)?1:s<0?0:Math.max(.42,.66-.08*s)});rise=work(x);dirty=1},
 still(k,a,e,sd){play=false;t=(k+(sd||0))*x.T;az=taz=a===undefined?x.az:a;el=tel=e===undefined?(x.el||8):e;dirty=2}};
const cv=R.domElement,pt=new Map;let pd=0;
cv.onpointerdown=e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch(_){}};
cv.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;if(pt.size===1){taz-=(e.clientX-p[0])*.5*(flip?-1:1);az=taz;tel=Math.max(-60,Math.min(78,tel+(e.clientY-p[1])*.35));el=tel}p[0]=e.clientX;p[1]=e.clientY;
 if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.max(.45,Math.min(1.4,zoom*pd/d));pd=d}dirty=1};
cv.onpointerup=cv.onpointercancel=e=>{pt.delete(e.pointerId);pd=0};cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.45,Math.min(1.4,zoom*Math.exp(e.deltaY*.001)));dirty=1},{passive:false});
let mini=null;const size=()=>{W=mini?mini[0]:stage.clientWidth;H=mini?mini[1]:stage.clientHeight;if(!W||!H)return;R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();dirty=1},ro=new ResizeObserver(size);ro.observe(stage);
/* mały podgląd w rogu, np. na obrazie z kamery: [szerokość, wysokość] albo null */
api.mini=m=>{mini=m;size()};
let raf=0;const loop=n=>{raf=requestAnimationFrame(loop);if(document.hidden||first||!stage.offsetWidth)return;const dt=Math.min(.05,(n-last)/1000);last=n;if(play)t+=dt;const mv=Math.abs(taz-az)+Math.abs(tel-el)>.05;if(!play&&!mv&&!dirty)return;if(dirty)dirty--;
 const q=opt.still?1:1-Math.exp(-dt*7);az+=(taz-az)*q;el+=(tel-el)*q;
 /* tempo: ruch roboczy szybszy, powrót (faza ekscentryczna) wolniejszy; x.ecc = która część cyklu trwa dłużej */
 const u=play||t?t/x.T:.5,f=u%1,s=x.split||.5,w=f<s?f/s*.5:.5+(f-s)/(1-s)*.5,k=(1-Math.cos(w*2*Math.PI))/2;
 /* faza robocza: szybki zapłon do pełnej czerwieni, w powrocie mięsień przygasa */
 const con=(w<.5)===!!rise,c=con?(rise?w*2:(w-.5)*2):(rise?(w-.5)*2:w*2),lv=x.iso?.82+.18*Math.sin(u*2*Math.PI):x.wave?.6+.4*Math.abs(Math.cos(w*2*Math.PI)):con?.45+.55*Math.sin(Math.PI*Math.min(1,.12+c*.8)):.45-.17*Math.sin(Math.PI*c);
 light(lv);uP.value=.05+.5*Math.pow(lv,2.2);pose(x.pose(k,x.alt?Math.floor(u)%2:0,u));
 const fr=x.f,tn=Math.tan(14*D),d=Math.max(fr[3]/tn,fr[2]*Math.max(.62,Math.abs(sin(az-(x.r90||0))))/(tn*C.aspect))*1.1*zoom;
 C.position.set(d*sin(az)*cos(el),fr[0]+d*sin(el),fr[1]+d*cos(az)*cos(el));C.lookAt(0,fr[0]-fr[3]*.04,fr[1]);cv.style.transform=flip?'scaleX(-1)':'';R.render(S,C)};
raf=requestAnimationFrame(loop);
/* sprzątanie przy zmianie postaci */
api.destroy=()=>{cancelAnimationFrame(raf);first=1;play=false;ro.disconnect();S.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const k in o.material){const t=o.material[k];if(t&&t.isTexture&&t!==S.environment)t.dispose()}o.material.dispose()}});skel.dispose();if(S.environment)S.environment.dispose();if(sun.shadow.map)sun.shadow.map.dispose();R.dispose();R.forceContextLoss();cv.remove()};
return api};
