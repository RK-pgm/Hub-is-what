(function(){
'use strict';
let T,model,arms=[],eyes=[],ears=[],nose=[],mouthRig=null,mouthMotion=null,cup=null,pose=0,thumb=null,ctx,dancing=false,openHands=[],openHandRest=[],danceHidden=[],danceVisibility=[],mirrorStandingArm=null,interactionPoints=null;
let earTap=[-Infinity,-Infinity];
function named(o){return o.name.replace(/_/g,' ').replace(/[.\d]+$/,'').toLowerCase()}
function pivot(name,position,objects){
 const g=new T.Group();g.name=name;g.position.set(...position);model.add(g);model.updateMatrixWorld(true);
 objects.forEach(o=>g.attach(o));return g
}
function attach(m,three){
 model=m;T=three;model.updateMatrixWorld(true);
 const list=[];model.traverse(o=>{if(o.isMesh)list.push(o)});
 for(const o of list)if(o.material&&!Array.isArray(o.material))o.material.envMapIntensity=.55;
 const find=n=>list.filter(o=>named(o)===n);
 const body=find('continuous sculpted coat')[0],mouth=find('curved smiling mouth')[0];
 if(body){
  // Fine directional relief gives the coat a softer surface in the web viewer.
  const N=256,data=new Uint8Array(N*N*4);let seed=847;
  function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  const columns=Array.from({length:N},()=>rand());
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const bend=Math.round(2*Math.sin(y*.14+x*.08)),c=columns[(x+bend+N)%N];
   const v=Math.max(0,Math.min(255,110+65*c+38*(rand()-.5))),k=4*(y*N+x);
   data[k]=data[k+1]=data[k+2]=v;data[k+3]=255
  }
  const tex=new T.DataTexture(data,N,N,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(5,4);tex.needsUpdate=true;
  const src=body.material,m=new T.MeshPhysicalMaterial({color:src.color,vertexColors:src.vertexColors,roughness:.83,
   sheen:.48,sheenColor:new T.Color(0xffd9af),sheenRoughness:.85,bumpMap:tex,bumpScale:.012,side:T.DoubleSide});
  m.onBeforeCompile=shader=>{
   shader.uniforms.coatGrain={value:tex};
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCoatPos;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvCoatPos = position;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCoatPos; uniform sampler2D coatGrain;')
    .replace('#include <color_fragment>','#include <color_fragment>\nfloat furGrain = texture2D(coatGrain, vec2(vCoatPos.x * 0.65 + vCoatPos.z * 0.45, vCoatPos.y * 0.21)).r;\ndiffuseColor.rgb *= 0.75 + 0.50 * furGrain;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal = normalize(normal + vec3(-dFdx(furGrain), -dFdy(furGrain), 0.0) * 0.32);');
  };
  const grainShader=m.onBeforeCompile;
  m.onBeforeCompile=shader=>{
   grainShader(shader);
   const pattern=[
    'float coatY = vCoatPos.y + 1.05;',
    'float coatX = abs(vCoatPos.x);',
    'float coatFront = smoothstep(0.08, 0.36, vCoatPos.z);',
    'float coatStripe = (1.0-smoothstep(0.06,0.16,coatX))*smoothstep(1.91,2.22,coatY)*coatFront;',
    'float cheekTop = 2.055-0.14*coatX+0.035*(furGrain-0.5);',
    'float coatCheek = (1.0-smoothstep(cheekTop-0.06,cheekTop+0.04,coatY))*smoothstep(1.43,1.66,coatY)*coatFront;',
    'float coatDX = vCoatPos.x/0.53; float coatDY = (coatY-0.94)/0.66;',
    'float coatD = coatDX*coatDX+coatDY*coatDY;',
    'float coatBelly = (1.0-smoothstep(0.76,1.14,coatD))*coatFront;',
    'float coatMask = max(coatStripe,max(coatCheek,coatBelly));',
    'diffuseColor.rgb = mix(vec3(0.88,0.235,0.015),vec3(1.0,0.855,0.69),coatMask) * (0.78+0.40*furGrain);'
   ].join(String.fromCharCode(10));
   shader.fragmentShader=shader.fragmentShader.replace('diffuseColor.rgb *= 0.75 + 0.50 * furGrain;',pattern);
  };
  body.material=m;src.dispose()
  for(const o of list)if(['round ear','raised forearm','raised upper arm','relaxed arm','short tail'].includes(named(o))){
   const old=o.material,skin=m.clone();skin.color.copy(old.color);skin.vertexColors=false;skin.onBeforeCompile=grainShader;o.material=skin
  }
 }
 // Conform the smile to the sculpted surface.
 if(body&&mouth){
  const ray=new T.Raycaster();
  function surfaceZ(x,y){
   const origin=model.localToWorld(new T.Vector3(x,y,3)),end=model.localToWorld(new T.Vector3(x,y,0));
   ray.set(origin,end.sub(origin).normalize());const hit=ray.intersectObject(body,false)[0];
   return hit?model.worldToLocal(hit.point.clone()).z:null
  }
  const vertices=[],indices=[];
  function smileVertex(x,y){const z=surfaceZ(x,y);vertices.push(x,y,(z===null?.75:z)+.014)}
  smileVertex(0,1.745);
  const N=48,R=7;
  for(let j=1;j<=R;j++)for(let i=0;i<N;i++){
   const t=i*2*Math.PI/N,x=.218*Math.cos(t),y=1.81+.105*Math.sin(t)-.068*(1-(x/.218)**2),r=j/R;
   smileVertex(x*r,1.745+(y-1.745)*r);
   if(j===1)indices.push(0,1+i,1+(i+1)%N);
   else{const a=1+(j-2)*N+i,b=1+(j-2)*N+(i+1)%N,c=1+(j-1)*N+i,d=1+(j-1)*N+(i+1)%N;indices.push(a,c,b,b,c,d)}
  }
  const sg=new T.BufferGeometry();sg.setIndex(indices);sg.setAttribute('position',new T.Float32BufferAttribute(vertices,3));sg.computeVertexNormals();
  const sm=mouth.material.clone();sm.side=T.DoubleSide;
  const smile=new T.Mesh(sg,sm);model.add(smile);mouth.visible=false;
  const closed=sg.attributes.position.array.slice(),opened=closed.slice();
  for(let i=0;i<closed.length;i+=3){
   const x=closed[i],y=closed[i+1],nextY=1.745+(y-1.745)*1.45,z=surfaceZ(x,nextY);
   opened[i+1]=nextY;opened[i+2]=z===null?closed[i+2]:z+.014
  }
  mouthMotion={geometry:sg,closed,opened};
  // Sink the facial pieces into the sculpt so they stay attached in profile.
  const n=find('pink nose')[0],hi=find('nose highlight')[0];
  if(n){const z=surfaceZ(n.position.x,n.position.y);if(z!==null){const d=z+.028-n.position.z;n.position.z+=d;if(hi)hi.position.z+=d}}
  for(const [name,offset] of [['front tooth',.007],['tongue',.006]]){
   const o=find(name)[0];if(o){const z=surfaceZ(o.position.x,o.position.y);if(z!==null)o.position.z=z+offset}
  }
  mouthRig=pivot('Smile animation',[0,1.745,.75],[smile,...find('front tooth'),...find('tongue')]);
  const whiskerMat=new T.MeshStandardMaterial({color:0xd6b997,roughness:.62,transparent:true,opacity:.72});
  for(const side of [-1,1])for(let j=0;j<5;j++){
   const x=side*(.25+.019*j),y=1.91-j*.036,z=surfaceZ(x,y);
   if(z===null)continue;
   const curve=new T.CatmullRomCurve3([
    new T.Vector3(x,y,z+.008),
    new T.Vector3(side*.60,y+.015*(2-j),z+.035),
    new T.Vector3(side*(.95+.035*j),y+.055*(2-j),z-.04-.025*j)
   ]);
   const whisker=new T.Mesh(new T.TubeGeometry(curve,24,.0019,5,false),whiskerMat);model.add(whisker)
  }
  if(n){
   const nostrilMat=new T.MeshStandardMaterial({color:0xa55550,roughness:.74});
   for(const s of [-1,1]){
    const pore=new T.Mesh(new T.SphereGeometry(1,16,12),nostrilMat);
    pore.scale.set(.016,.009,.008);pore.position.set(s*.042,-.012,.068);n.add(pore)
   }
  }
  model.updateMatrixWorld(true);
 }
 nose=[...find('pink nose'),...find('nose highlight')];
 thumb=find('thumb up')[0];
 const left=list.filter(o=>['raised forearm','raised upper arm','raised palm','curled finger','thumb up'].includes(named(o)));
 const right=list.filter(o=>['relaxed arm','relaxed palm','relaxed finger'].includes(named(o)));
 arms=[
  pivot('Left arm',[-.62,1.42,.15],left),
  pivot('Right arm',[.63,1.42,.14],right)
 ];
 mirrorStandingArm=new T.Group();mirrorStandingArm.name='Left arm mirrored relaxed';
 mirrorStandingArm.position.set(-.62,1.42,.14);mirrorStandingArm.scale.x=-1;
 arms[1].children.forEach(o=>mirrorStandingArm.add(o.clone(true)));
 model.add(mirrorStandingArm);mirrorStandingArm.visible=false;
 const handCenters=[[-.05,.10,.51],[.08,-.33,.26]];
 const skin=(find('raised palm')[0]||find('relaxed palm')[0]).material.clone();
 skin.roughness=.78;
 function handShape(group,x,y,z,sx,sy,sz,angle=0){
  const mesh=new T.Mesh(new T.SphereGeometry(1,24,16),skin);
  mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.rotation.z=angle;group.add(mesh);return mesh
 }
 for(let i=0;i<2;i++){
  const hand=new T.Group();hand.name='Open palm for dance';
  hand.position.set(...handCenters[i]);hand.rotation.x=Math.PI*.29;hand.visible=false;
  arms[i].add(hand);openHands.push(hand);openHandRest.push(hand.quaternion.clone());
  handShape(hand,0,0,0,.135,.055,.105);
  const spread=[-.087,-.030,.030,.087],lengths=[.12,.155,.14,.11],side=i===0?-1:1;
  for(let f=0;f<4;f++){
   const x=spread[f],length=lengths[f];
   handShape(hand,x,.006,.095,.032,.035,length*.72,Math.sign(x)*.10);
   handShape(hand,x*1.08,.038,.095+length*.72,.027,.032,.043,Math.sign(x)*.12)
  }
  handShape(hand,side*.132,.026,-.006,.052,.040,.069,side*.43);
  handShape(hand,side*.166,.044,.055,.039,.032,.052,side*.66)
 }
 danceHidden=list.filter(o=>['raised palm','curled finger','thumb up','relaxed palm','relaxed finger'].includes(named(o)));
 const eyeNames=['amber iris','dark pupil','eye socket','eye catchlight','eye sparkle'];
 for(const iris of find('amber iris')){
  const m=iris.material.clone();m.roughness=.22;m.envMapIntensity=.9;
  m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>'+String.fromCharCode(10)+'varying vec3 irisPos;')
    .replace('#include <begin_vertex>','#include <begin_vertex>'+String.fromCharCode(10)+'irisPos=position;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>'+String.fromCharCode(10)+'varying vec3 irisPos;')
    .replace('#include <color_fragment>','#include <color_fragment>'+String.fromCharCode(10)+
     'float a=atan(irisPos.y/0.197,irisPos.x/0.159+0.00001); float f=sin(a*83.0+sin(a*17.0)*3.0); diffuseColor.rgb *= 0.88+0.12*f;')
  };
  iris.material=m
 }
 for(const side of [-1,1]){
  const group=list.filter(o=>eyeNames.includes(named(o))&&o.position.x*side>0);
  eyes.push(pivot('Blink', [side*.355,2.22,.60],group));
 }
 for(const side of [-1,1]){
  const parts=list.filter(o=>['round ear','ear inset','ear soft center'].includes(named(o))&&o.position.x*side>0);
  const ear=pivot('Ear interaction',[side*.57,2.60,0],parts);
  ear.userData.side=side;ears.push(ear)
 }
 model.updateMatrixWorld(true);
 const pointInRig=o=>{const point=o.getWorldPosition(new T.Vector3());return model.parent?model.parent.worldToLocal(point):point};
 const earPoints=ears.map(pointInRig),earCenter=earPoints[0].clone().add(earPoints[1]).multiplyScalar(.5);
 const bodyPoint=model.localToWorld(new T.Vector3(0,1.30,.05));
 interactionPoints={nose:pointInRig(nose[0]),ears:earCenter,rightEar:earPoints[1].clone(),rotate:model.parent?model.parent.worldToLocal(bodyPoint):bodyPoint};
 const M=new T.MeshStandardMaterial({color:0xffb538,metalness:.62,roughness:.27});
 cup=new T.Group();cup.name='Trophy';model.add(cup);cup.visible=false;
 function mesh(g,xyz){const o=new T.Mesh(g,M);o.position.set(...xyz);cup.add(o);return o}
 mesh(new T.CylinderGeometry(.17,.105,.25,32),[0,1.24,.68]);
 mesh(new T.CylinderGeometry(.07,.07,.13,24),[0,1.05,.68]);
 mesh(new T.CylinderGeometry(.16,.17,.065,32),[0,.96,.68]);
 for(const s of [-1,1])mesh(new T.TorusGeometry(.104,.021,10,24),[s*.17,1.26,.68]);
 if(body&&window.HamsterFur)window.HamsterFur.add(body,T);
 update(0,0,true)
}
function setPose(n){pose=n;const mirror=n===1&&!dancing;if(mirrorStandingArm)mirrorStandingArm.visible=mirror;if(arms[0])arms[0].visible=!mirror;if(cup)cup.visible=n===2&&!dancing;if(thumb)thumb.visible=n===0&&!dancing}
function setDance(on){
 on=!!on;
 if(on&&!dancing)danceVisibility=danceHidden.map(o=>o.visible);
 dancing=on;setPose(pose);
 danceHidden.forEach((o,i)=>o.visible=dancing?false:(danceVisibility[i]??true));
 openHands.forEach(o=>o.visible=dancing)
}
function update(time,dt,reduced){
 if(!T||arms.length!==2)return;
 const initial=[new T.Vector3(-.05,.10,.51),new T.Vector3(.08,-.33,.21)];
 const targets=pose===1?[new T.Vector3(.08,-.33,.21),new T.Vector3(.08,-.33,.21)]:
  pose===2?[new T.Vector3(.40,-.23,.52),new T.Vector3(-.40,-.23,.52)]:initial;
 for(let i=0;i<2;i++){
  const beat=reduced?0:Math.sin(time*3.2),swing=(beat+1)*.5,eased=swing*swing*(3-2*swing);
  const danceTargets=i===0?
   new T.Vector3(-.05,-.34,.25).lerp(new T.Vector3(-.05,.43,.39),eased):
   new T.Vector3(.08,.40,.38).lerp(new T.Vector3(.08,-.34,.25),eased);
  const target=dancing?danceTargets:targets[i];
  const q=new T.Quaternion().setFromUnitVectors(initial[i].clone().normalize(),target.clone().normalize());
  if(!reduced&&pose===0&&dt>0){const w=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.sin(time*1.8)*.035);q.premultiply(w)}
  arms[i].quaternion.slerp(q,dt===0||reduced?1:1-Math.exp(-9*dt));
  if(dancing)openHands[i].quaternion.copy(arms[i].quaternion).invert().multiply(openHandRest[i])
 }
 const phase=time%5.7,blink=(!reduced&&phase>5.47)?Math.max(.06,Math.abs(phase-5.585)/.115):1;
 eyes.forEach(g=>g.scale.y=blink);
 if(mouthMotion){
  const open=reduced?.18:.18+.20*(.5+.5*Math.sin(time*3.2));
  const pos=mouthMotion.geometry.attributes.position.array;
  for(let i=0;i<pos.length;i++)pos[i]=mouthMotion.closed[i]+(mouthMotion.opened[i]-mouthMotion.closed[i])*open;
  mouthMotion.geometry.attributes.position.needsUpdate=true;
  mouthMotion.geometry.computeVertexNormals()
 }
 ears.forEach((g,i)=>{
  const age=(performance.now()-earTap[i])/1000;
  const tap=age<1.1?Math.sin(age*27)*Math.exp(-age*4):0;
  const idle=reduced?0:.025*Math.sin(time*1.8+i*2);
  g.rotation.z=g.userData.side*(idle+tap*.65)
 })
}
function squeak(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!ctx)ctx=new AC();if(ctx.state==='suspended')ctx.resume();
  const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(620,t);osc.frequency.exponentialRampToValueAtTime(1150,t+.055);
  osc.frequency.exponentialRampToValueAtTime(730,t+.15);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.16,t+.015);gain.gain.exponentialRampToValueAtTime(.0001,t+.19);
  osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.2)
 }catch(e){}
}
function earSqueak(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!ctx)ctx=new AC();if(ctx.state==='suspended')ctx.resume();
  const t=ctx.currentTime;
  for(let i=0;i<2;i++){
   const start=t+i*.065,osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(760+i*120,start);
   osc.frequency.exponentialRampToValueAtTime(1120+i*120,start+.045);
   osc.frequency.exponentialRampToValueAtTime(820+i*100,start+.105);
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.075,start+.012);
   gain.gain.exponentialRampToValueAtTime(.0001,start+.12);
   osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.13)
  }
 }catch(e){}
}
function bind(canvas,camera,rig){
 let start=null;canvas.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY]);
 canvas.addEventListener('pointerup',e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)return;
  const r=canvas.getBoundingClientRect(),v=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
  rig.updateMatrixWorld(true);const ray=new T.Raycaster();ray.setFromCamera(v,camera);
  if(ray.intersectObjects(nose,true).length)squeak();
  else{
   let hitEar=false;
   ears.forEach((ear,i)=>{if(ray.intersectObject(ear,true).length){earTap[i]=performance.now();hitEar=true}});
   if(hitEar)earSqueak()
  }
  start=null
 });
 canvas.addEventListener('pointercancel',()=>start=null);
 const b=document.getElementById('noseSound');if(b)b.onclick=squeak
}
window.HamsterCharacter={attach,setPose,setDance,update,bind,squeak,interactionPoints:()=>interactionPoints&&Object.fromEntries(Object.entries(interactionPoints).map(([k,v])=>[k,v.clone()]))};
})();
