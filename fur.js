(function(){
'use strict';
let torso=null;
function add(body,T){
 const geo=body.geometry,pos=geo.attributes.position,nor=geo.attributes.normal,col=geo.attributes.color;
 if(!pos||!nor||!col)return;
 const idx=geo.index,nt=Math.floor((idx?idx.count:pos.count)/3),cdf=new Float64Array(nt);
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
 const at=(k)=>idx?idx.getX(k):k;
 let area=0,seed=1827;
 function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<nt;i++){
  a.fromBufferAttribute(pos,at(i*3));b.fromBufferAttribute(pos,at(i*3+1));c.fromBufferAttribute(pos,at(i*3+2));
  area+=u.subVectors(b,a).cross(v.subVectors(c,a)).length()*.5;cdf[i]=area
 }
 const head={p:[],n:[],c:[]},bodyFur={p:[],n:[],c:[]};
 const n=new T.Vector3(),p=new T.Vector3(),t=new T.Vector3(),side=new T.Vector3(),tip=new T.Vector3(),left=new T.Vector3(),right=new T.Vector3();
 const na=new T.Vector3(),nb=new T.Vector3(),nc=new T.Vector3();
 function smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
 const count=innerWidth<750?95000:300000;
 for(let k=0;k<count;k++){
  const r=rand()*area;let lo=0,hi=nt-1;
  while(lo<hi){const m=(lo+hi)>>1;if(cdf[m]<r)lo=m+1;else hi=m}
  const ia=at(lo*3),ib=at(lo*3+1),ic=at(lo*3+2);
  const s=Math.sqrt(rand()),w0=1-s,w1=s*(1-rand()),w2=1-w0-w1;
  a.fromBufferAttribute(pos,ia);b.fromBufferAttribute(pos,ib);c.fromBufferAttribute(pos,ic);
  p.copy(a).multiplyScalar(w0).addScaledVector(b,w1).addScaledVector(c,w2);
  const Y=p.y+body.position.y,X=Math.abs(p.x);
  if(p.z>.32&&((X<.27&&Y>1.57&&Y<2.12)||
    (((X-.355)/.20)**2+((Y-2.22)/.24)**2<1.12)))continue;
  na.fromBufferAttribute(nor,ia);nb.fromBufferAttribute(nor,ib);nc.fromBufferAttribute(nor,ic);
  n.copy(na).multiplyScalar(w0).addScaledVector(nb,w1).addScaledVector(nc,w2).normalize();
  t.set(0,-1,.10).addScaledVector(n,-(-n.y+.10*n.z)).normalize();
  side.crossVectors(n,t).normalize();t.addScaledVector(side,(rand()-.5)*.45).normalize();
  const len=.024+rand()*.025,width=.0013+rand()*.0015;
  p.addScaledVector(n,.0015);
  left.copy(p).addScaledVector(side,-width);right.copy(p).addScaledVector(side,width);
  tip.copy(p).addScaledVector(t,len*.86).addScaledVector(n,len*.72);
  // Consistent outward winding keeps the interpolated surface normals stable.
  u.subVectors(right,left);v.subVectors(tip,left);
  const flip=u.cross(v).dot(n)<0,arr=p.y+body.position.y>1.52?head:bodyFur;
  const points=flip?[right,left,tip]:[left,right,tip];
  const strandNormal=n.clone().addScaledVector(side,(rand()-.5)*.36).normalize();
  const f=.94+rand()*.12,Yc=p.y+body.position.y,Xc=Math.abs(p.x),front=smooth(.08,.36,p.z);
  const stripe=(1-smooth(.06,.16,Xc))*smooth(1.91,2.22,Yc)*front;
  const top=2.055-.14*Xc,cheek=(1-smooth(top-.06,top+.04,Yc))*smooth(1.43,1.66,Yc)*front;
  const d=(p.x/.53)**2+((Yc-.94)/.66)**2,belly=(1-smooth(.76,1.14,d))*front;
  const mask=Math.max(stripe,cheek,belly);
  const rgb=[.88,.235,.015].map((v,i)=>(v*(1-mask)+[1,.855,.69][i]*mask)*f);
  for(const q of points){arr.p.push(q.x,q.y,q.z);arr.n.push(strandNormal.x,strandNormal.y,strandNormal.z);arr.c.push(...rgb)}
 }
 function mesh(arr){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(arr.p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(arr.n,3));
  g.setAttribute('color',new T.Float32BufferAttribute(arr.c,3));
  const m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.83,sheen:.48,
   sheenColor:new T.Color(0xffd9af),sheenRoughness:.85,side:T.FrontSide});
  const o=new T.Mesh(g,m);o.name='Coat fibers';body.add(o);return o
 }
 mesh(head);torso=mesh(bodyFur)
}
window.HamsterFur={add,setDressed(v){if(torso)torso.visible=!v}};
})();
