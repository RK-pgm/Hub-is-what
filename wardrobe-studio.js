(function(){
'use strict';
const options={
 outfit:[['ชุดเดิม','Original'],['ชุดนักเรียน','Student'],['เสื้อฮู้ด','Hoodie'],['เสื้อฮาวาย','Hawaiian']],
 hat:[['ไม่ใส่หมวก','None'],['หมวกฟาง','Straw'],['หมวกแก๊ป','Cap'],['หมวกคาวบอย','Cowboy']],
 glasses:[['ไม่ใส่แว่น','None'],['แว่นตาดำ','Sunglasses'],['แว่นตา Optus','Optus']],
 pose:[['ท่าเยี่ยม','Thumbs up'],['ท่ายืนตรง','Straight stance'],['ท่ากอดถ้วย','Hold trophy']]
};
let state={outfit:0,hat:0,glasses:0,pose:0},model,T,clothes,hat,glasses,sleeves=[];
try{const saved=JSON.parse(localStorage.getItem('hamsterhub-studio')||'{}');for(const k of Object.keys(state))if(Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<options[k].length)state[k]=saved[k]}catch(e){}
const profile=[[.32,.57,.39],[.40,.66,.43],[.55,.75,.50],[.75,.79,.56],[.95,.80,.59],[1.15,.78,.60],[1.32,.73,.58],[1.46,.77,.56],[1.51,.79,.56]];
function point(y,t,e=0){
 let a=profile[0],b=profile[1];for(let i=1;i<profile.length;i++){a=profile[i-1];b=profile[i];if(y<=b[0])break}
 let f=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
 return new T.Vector3((a[1]+(b[1]-a[1])*f+e)*Math.sin(t),y,(a[2]+(b[2]-a[2])*f+e)*Math.cos(t))
}
function material(color,extra={}){return new T.MeshStandardMaterial({color,roughness:.76,side:T.DoubleSide,...extra})}
function add(g,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
function oval(g,m,x,y,z,a,b,c){let o=add(g,new T.SphereGeometry(1,32,20),m,x,y,z);o.scale.set(a,b,c);return o}
function line(g,pts,r,m,closed=false){return add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed),64,r,8,closed),m)}
function ring(g,y,m,r=.013,e=.008){line(g,Array.from({length:48},(_,i)=>point(y,i*Math.PI/24,e)),r,m,true)}
function shell(g,y0,y1,m,t0=0,t1=Math.PI*2,e=0){
 const p=[],ix=[],N=80,R=24;
 for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){
  const v=point(y0+(y1-y0)*j/R,t0+(t1-t0)*i/N,e);p.push(v.x,v.y,v.z);
  if(j<R&&i<N){const a=j*(N+1)+i;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}
 }
 let geo=new T.BufferGeometry();geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.computeVertexNormals();add(g,geo,m)
}
function dispose(g){
 if(!g)return;model.remove(g);
 const geos=new Set(),mats=new Set();
 g.traverse(o=>{if(o.geometry&&!o.userData.shared)geos.add(o.geometry);if(o.material)mats.add(o.material)});
 geos.forEach(x=>x.dispose());mats.forEach(x=>x.dispose())
}
function clearClothes(){
 for(const s of sleeves){s.removeFromParent();s.material.dispose()}sleeves=[];
 dispose(clothes);clothes=null
}
function dress(){
 if(!model)return;clearClothes();if(window.HamsterFur)window.HamsterFur.setDressed(!!state.outfit);if(!state.outfit)return;
 clothes=new T.Group();model.add(clothes);
 const white=material(0xf6efe4),navy=material(0x25344a),orange=material(0xe97d2a);
 const base=state.outfit===1?white:state.outfit===2?material(0x292625):material(0xd86428);
 shell(clothes,.40,1.50,base);
 const hem=state.outfit===1?navy:orange;
 shell(clothes,.32,.53,hem,0,Math.PI*2,.012);ring(clothes,.54,white);
 if(state.outfit===1){
  line(clothes,[point(1.49,-.30,.02),point(1.30,0,.025),point(1.49,.30,.02)],.025,navy);
  const tie=add(clothes,new T.BoxGeometry(.09,.28,.03),navy,0,1.18,.61);
  tie.rotation.z=.03;oval(clothes,navy,0,1.36,.59,.065,.063,.035);
  line(clothes,[point(1.20,-.55,.02),point(1.20,-.27,.02)],.017,navy)
 }else if(state.outfit===2){
  oval(clothes,base,0,1.49,-.35,.70,.25,.33);
  ring(clothes,1.47,orange,.028);
  for(const s of [-1,1])line(clothes,[point(1.47,s*.20,.02),point(1.29,s*.19,.03),point(1.13,s*.23,.03)],.014,white);
  line(clothes,[point(.70,-.55,.02),point(.83,0,.02),point(.70,.55,.02)],.018,orange)
 }else{
  line(clothes,[point(1.49,-.32,.02),point(1.28,0,.03),point(1.49,.32,.02)],.025,white);
  const leaf=material(0xf9ce7d);
  for(const [y,t] of [[1.12,-.65],[.78,.58],[.88,-1.05],[1.30,1.03],[.65,-.40],[1.03,.52],[.73,2.1],[1.20,-2.2],[.97,3.1]]){
   const p=point(y,t,.025);
   for(let j=0;j<5;j++){
    const a=j*2*Math.PI/5,pet=oval(clothes,leaf,p.x+Math.cos(t)*Math.cos(a)*.04,p.y+Math.sin(a)*.04,p.z-Math.sin(t)*Math.cos(a)*.04,.025,.033,.022)
   }
   oval(clothes,white,p.x,p.y,p.z,.023,.023,.023)
  }
 }
 const armNames=['raised forearm','raised upper arm','relaxed arm'],targets=[];
 model.traverse(o=>{if(o.isMesh&&armNames.includes(o.name.replace(/_/g,' ').toLowerCase()))targets.push(o)});
 for(const o of targets){
  const m=base.clone(),s=new T.Mesh(o.geometry,m);s.scale.setScalar(1.065);s.userData.shared=true;o.add(s);sleeves.push(s)
 }
}
function hats(){
 dispose(hat);hat=null;if(!state.hat)return;
 hat=new T.Group();model.add(hat);
 const straw=material(0xd9aa60),dark=material(0x443025),cap=material(0x222b35),orange=material(0xef8030);
 if(state.hat===1){
  const brim=add(hat,new T.CylinderGeometry(.93,.94,.045,64),straw,0,2.73,0);brim.scale.z=.83;
  const crown=add(hat,new T.CylinderGeometry(.49,.57,.35,48),straw,0,2.90,0);crown.scale.z=.88;
  const band=add(hat,new T.CylinderGeometry(.565,.58,.075,48),dark,0,2.78,0);band.scale.z=.88;
  for(let i=0;i<5;i++){
   const y=2.78+i*.065,r=.56-i*.013;
   line(hat,Array.from({length:48},(_,j)=>new T.Vector3(r*Math.sin(j*Math.PI/24),y,r*.88*Math.cos(j*Math.PI/24))),.006,straw,true)
  }
 }else if(state.hat===2){
  const dome=add(hat,new T.SphereGeometry(.66,40,24,0,Math.PI*2,0,Math.PI/2),cap,0,2.66,0);dome.scale.set(1,.56,.88);
  oval(hat,cap,0,2.68,.51,.56,.045,.49);oval(hat,orange,0,3.03,0,.065,.045,.065)
 }else{
  const brim=oval(hat,straw,0,2.73,0,1.0,.065,.78);
  oval(hat,straw,0,2.94,0,.55,.31,.48);
  const band=add(hat,new T.CylinderGeometry(.54,.55,.085,48),dark,0,2.79,0);band.scale.z=.87;
 }
}
function eyewear(){
 dispose(glasses);glasses=null;if(!state.glasses)return;
 glasses=new T.Group();model.add(glasses);
 const frame=material(state.glasses===1?0x25201c:0xe17728,{metalness:.3,roughness:.32});
 const lens=material(state.glasses===1?0x171719:0xe3eef0,{transparent:true,opacity:state.glasses===1?.88:.16,roughness:.12,metalness:.15,depthWrite:false});
 for(const side of [-1,1]){
  const x=side*.355,y=2.22,z=.758;
  const pts=Array.from({length:48},(_,i)=>{
   let t=i*Math.PI/24,cs=Math.cos(t),sn=Math.sin(t);
   return new T.Vector3(x+.245*Math.sign(cs)*Math.pow(Math.abs(cs),.28),y+.145*Math.sign(sn)*Math.pow(Math.abs(sn),.34),z-side*.035*cs)
  });
  line(glasses,pts,state.glasses===1?.029:.022,frame,true);
  if(state.glasses===1){
   const shape=new T.Shape(),w=.222,h=.121,r=.035;
   shape.moveTo(-w+r,-h);shape.lineTo(w-r,-h);shape.quadraticCurveTo(w,-h,w,-h+r);
   shape.lineTo(w,h-r);shape.quadraticCurveTo(w,h,w-r,h);shape.lineTo(-w+r,h);
   shape.quadraticCurveTo(-w,h,-w,h-r);shape.lineTo(-w,-h+r);shape.quadraticCurveTo(-w,-h,-w+r,-h);
   add(glasses,new T.ShapeGeometry(shape,8),lens,x,y,z-.008)
  }else oval(glasses,lens,x,y,z-.008,.19,.20,.025);
  line(glasses,[new T.Vector3(side*.55,2.28,.72),new T.Vector3(side*.75,2.28,.43),new T.Vector3(side*.77,2.23,.13)],.018,frame)
 }
 line(glasses,[new T.Vector3(-.15,2.25,.76),new T.Vector3(0,2.29,.79),new T.Vector3(.15,2.25,.76)],.023,frame)
}
function apply(){if(!model)return;dress();hats();eyewear();window.HamsterCharacter.setPose(state.pose)}
function render(){
 document.querySelectorAll('[data-category][data-value]').forEach(b=>{
  const on=state[b.dataset.category]===Number(b.dataset.value);b.setAttribute('aria-pressed',String(on))
 });
 const label=document.getElementById('outfitStatus');if(label)label.textContent=options.outfit[state.outfit][0];
}
function select(k,i,scroll=false){
 if(!options[k]||!Number.isInteger(i)||i<0||i>=options[k].length)return;
 state[k]=i;try{localStorage.setItem('hamsterhub-studio',JSON.stringify(state))}catch(e){}
 if(model){
  if(k==='outfit')dress();if(k==='hat')hats();if(k==='glasses')eyewear();if(k==='pose')window.HamsterCharacter.setPose(i)
 }
 render();
}
function withPreview(k,i,draw){
 if(!model||!options[k])return;
 const saved={...state};
 try{
  for(const key of Object.keys(state))state[key]=key===k?i:0;
  apply();draw()
 }finally{
  Object.assign(state,saved);apply();render()
 }
}
window.HamsterStudio={attach(m,three){model=m;T=three;apply();render()},select,withPreview};
document.querySelectorAll('[data-category][data-value]').forEach(b=>b.onclick=()=>select(b.dataset.category,Number(b.dataset.value)));
const reset=document.getElementById('studioReset');if(reset)reset.onclick=()=>{
 for(const k of Object.keys(state))state[k]=0;try{localStorage.removeItem('hamsterhub-studio')}catch(e){}apply();render()
};
render();
})();
