(function(){
'use strict';
const outfits=[
 {name:'ชุดเดิม',base:0xf28a22,accent:0xffffff},
 {name:'Varsity',base:0x24211e,accent:0xff852e,trim:0xffe4c1},
 {name:'Explorer',base:0xf4e7d2,accent:0xe4691b,trim:0x352a22},
 {name:'Orbit',base:0x302a25,accent:0xff9c3e,trim:0xffe1ac}
];
let selected=0,model=null,garment=null,T=null;
try{const n=Number(localStorage.getItem('hamsterhub-outfit'));if(n>=0&&n<outfits.length&&Number.isInteger(n))selected=n}catch(e){}
function mat(color){return new T.MeshStandardMaterial({color,roughness:.76,side:T.DoubleSide})}
const profile=[[.32,.57,.39],[.40,.66,.43],[.55,.75,.50],[.75,.79,.56],[.95,.80,.59],[1.15,.78,.60],[1.32,.73,.58],[1.46,.77,.56],[1.51,.79,.56]];
function radii(y){
 for(let i=1;i<profile.length;i++)if(y<=profile[i][0]){
  const a=profile[i-1],b=profile[i],t=Math.max(0,(y-a[0])/(b[0]-a[0]));
  return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
 }
 return profile.at(-1).slice(1)
}
function point(y,t,extra=0){const [x,z]=radii(y);return new T.Vector3((x+extra)*Math.sin(t),y,(z+extra)*Math.cos(t))}
function shell(parent,y0,y1,material,start=0,end=Math.PI*2,extra=0){
 const v=[],idx=[],rows=24,cols=80;
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const p=point(y0+(y1-y0)*j/rows,start+(end-start)*i/cols,extra);v.push(p.x,p.y,p.z);
  if(j<rows&&i<cols){let a=j*(cols+1)+i;idx.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1)}
 }
 const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
 parent.add(new T.Mesh(g,material))
}
function tube(parent,points,r,material,closed=false){
 const c=new T.CatmullRomCurve3(points,closed);
 parent.add(new T.Mesh(new T.TubeGeometry(c,closed?96:32,r,8,closed),material))
}
function ring(parent,y,r,material){tube(parent,Array.from({length:48},(_,i)=>point(y,2*Math.PI*i/48,.006)),r,material,true)}
function box(parent,x,y,z,a,b,c,m){const o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.position.set(x,y,z);parent.add(o)}
function clear(){
 if(!garment)return;
 model.remove(garment);
 garment.traverse(o=>{if(o.userData.ownedGeometry&&o.geometry)o.geometry.dispose()});
 // Geometry on sleeve copies belongs to the source model.
 const gs=new Set(),ms=new Set();
 garment.traverse(o=>{if(o.geometry&&!o.userData.sharedGeometry)gs.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m)});
 gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());garment=null
}
function apply(){
 if(!model)return;
 clear();if(!selected)return;
 const s=outfits[selected],base=mat(s.base),accent=mat(s.accent),trim=mat(s.trim);
 garment=new T.Group();garment.name='Wardrobe';model.add(garment);
 shell(garment,.32,1.51,base);
 // Contrast yoke and waistband.
 shell(garment,.34,.43,accent,0,Math.PI*2,.009);
 shell(garment,1.39,1.51,accent,0,Math.PI*2,.009);
 ring(garment,.44,.012,trim);ring(garment,1.49,.018,trim);
 const zipper=Array.from({length:25},(_,i)=>point(.43+(1.47-.43)*i/24,0,.014));
 tube(garment,zipper,.013,trim);
 const zp=point(1.34,0,.033);box(garment,zp.x,zp.y,zp.z,.046,.082,.027,accent);
 // Two inset pocket seams and a small HH chest mark.
 for(const side of [-1,1]){
  tube(garment,[point(.69,side*.42,.013),point(.77,side*.57,.013),point(.85,side*.70,.013)],.016,accent)
 }
 const badge=point(1.18,-.43,.025);
 for(let k=0;k<2;k++){
  const x=badge.x+(k-.5)*.075;
  box(garment,x-.021,badge.y,badge.z,.014,.082,.018,trim);
  box(garment,x+.021,badge.y,badge.z,.014,.082,.018,trim);
  box(garment,x,badge.y,badge.z,.05,.014,.018,trim)
 }
 if(selected===2){
  // Explorer straps follow the front of the jacket.
  for(const side of [-1,1]){
   tube(garment,Array.from({length:16},(_,i)=>point(.52+.92*i/15,side*(.76-.17*i/15),.016)),.026,accent);
  }
 }
 if(selected===3){
  // Flight-suit bands wrap around the torso.
  for(const y of [.91,1.00])ring(garment,y,.018,accent);
  shell(garment,1.10,1.31,accent,Math.PI-.36,Math.PI+.36,.014);
  tube(garment,Array.from({length:16},(_,i)=>point(1.04+.31*i/15,-.85+1.7*i/15,.023)),.018,trim);
 }
 // Fit sleeves to the original arm meshes. Clone geometry is shared.
 const arms=[];
 model.traverse(o=>{if(o===garment)return;const n=o.name.replace(/_/g,' ').toLowerCase();
  if(['raised forearm','raised upper arm','relaxed arm'].includes(n))arms.push(o)
 });
 for(const arm of arms){
  const sleeve=arm.clone(true);sleeve.scale.multiplyScalar(1.07);
  sleeve.traverse(o=>{if(o.isMesh){o.material=accent;o.userData.sharedGeometry=true}});
  garment.add(sleeve)
 }
}
function update(scroll){
 document.querySelectorAll('[data-outfit]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.outfit)===selected)));
 const label=document.getElementById('outfitStatus');if(label)label.textContent=outfits[selected].name;
 if(scroll){const stage=document.getElementById('showroom');stage.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
}
window.HamsterWardrobe={
 attach(m,three){model=m;T=three;apply();update(false)},
 select(i,scroll=true){if(!Number.isInteger(i)||i<0||i>=outfits.length)return;selected=i;try{localStorage.setItem('hamsterhub-outfit',String(i))}catch(e){}apply();update(scroll)}
};
document.querySelectorAll('[data-outfit]').forEach(b=>b.addEventListener('click',()=>window.HamsterWardrobe.select(Number(b.dataset.outfit))));
update(false);
})();
