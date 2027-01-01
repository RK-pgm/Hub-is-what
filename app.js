(function(){
'use strict';
const $=id=>document.getElementById(id);
if(!window.THREE){$('fallback').hidden=false;return}
const T=window.THREE,canvas=$('scene'),viewport=$('viewport'),stage=$('showroom');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){$('fallback').hidden=false;return}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,matchMedia('(max-width:800px)').matches?1.35:1.7));
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
renderer.setClearColor(0x000000,0);
const scene=new T.Scene();window.HamsterLight.setup(renderer,scene,T);const camera=new T.PerspectiveCamera(32,1,.1,60);
camera.position.set(0,.52,6.1);camera.lookAt(0,0,0);
scene.add(new T.HemisphereLight(0xfff2dc,0xe2b59a,1.45));
function light(color,intensity,x,y,z){const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)}
light(0xffe0b6,2.6,3,5,4);light(0xffffff,1.35,-4,2,2);light(0xff9b52,1.8,1,3,-4);
const rig=new T.Group();scene.add(rig);window.HamsterCharacter.bind(canvas,camera,rig);
let modelReady=false,previewScheduled=false;
try{
 if(!window.GLTFLoader||!window.HAMSTER_GLB)throw new Error('Missing model loader');
 const raw=atob(window.HAMSTER_GLB),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 new window.GLTFLoader().parse(bytes.buffer,'',gltf=>{
  const model=gltf.scene;
  const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  const scale=2.75/size.y;
  model.scale.setScalar(scale);model.position.copy(center).multiplyScalar(-scale);
  rig.add(model);window.HamsterCharacter.attach(model,T);calloutPoints=window.HamsterCharacter.interactionPoints();window.HamsterStudio.attach(model,T);modelReady=true;schedulePreviews();
 },e=>{console.error(e);$('fallback').hidden=false});
}catch(e){console.error(e);$('fallback').hidden=false}
function schedulePreviews(){
 if(!modelReady||previewScheduled||!stage.classList.contains('studio-open'))return;
 const img=document.querySelector('img[data-live-preview]:not([src])');if(!img)return;
 previewScheduled=true;
 const idle=window.requestIdleCallback?window.requestIdleCallback.bind(window):((fn)=>setTimeout(fn,80));
 idle(()=>{
  previewScheduled=false;if(!stage.classList.contains('studio-open'))return;
  if(drag){setTimeout(schedulePreviews,250);return}
  const [key,value]=img.dataset.livePreview.split(':');
  const size=matchMedia('(max-width:800px)').matches?192:256,target=new T.WebGLRenderTarget(size,size);
  target.texture.colorSpace=T.SRGBColorSpace;
  const oldTarget=renderer.getRenderTarget(),bg=scene.background,rotation=rig.rotation.clone(),position=rig.position.clone(),wasDancing=dancing;
  try{
   if(wasDancing)setDance(false);
   window.HamsterStudio.withPreview(key,Number(value),()=>{
    rig.rotation.set(0,0,0);rig.position.set(0,0,0);
    window.HamsterCharacter.update(0,0,true);
    const preview=new T.PerspectiveCamera(32,1,.1,60);
    const close=key==='hat'||key==='glasses';
    preview.position.set(0,close?.72:.40,close?3.25:6.0);
    preview.lookAt(0,close?.72:.08,0);
    scene.background=new T.Color(0xf4e8d9);
    renderer.setRenderTarget(target);renderer.render(scene,preview);
    const pixels=new Uint8Array(size*size*4);renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
    const out=document.createElement('canvas');out.width=out.height=size;
    const ctx=out.getContext('2d'),data=ctx.createImageData(size,size);
    for(let y=0;y<size;y++)data.data.set(pixels.subarray((size-1-y)*size*4,(size-y)*size*4),y*size*4);
    ctx.putImageData(data,0,0);img.src=out.toDataURL('image/png')
   })
  }catch(e){console.warn('Preview unavailable',e);img.classList.add('preview-unavailable')}
  finally{
   renderer.setRenderTarget(oldTarget);scene.background=bg;rig.rotation.copy(rotation);rig.position.copy(position);if(wasDancing)setDance(true);target.dispose();
   if(img.classList.contains('preview-unavailable'))img.removeAttribute('data-live-preview');
  }
  schedulePreviews()
 },{timeout:1000})
}
document.addEventListener('studioopen',schedulePreviews);
const projects=[
 ['RE//SLASH','reslash.webp','น้องดินสอ · TGGS 2026 Top 12','เกมแอ็กชันที่ได้จัดแสดงใน Thailand Game Show'],
 ['Apocalypis Building','apocalypis.webp','Ham’s Projects','ผลงานเกมที่นำเสนอในชุดผลงานของน้อง ๆ Hamster Hub'],
 ['Potatogame','potato.webp','Ham’s Projects','ผลงานเกมจากชุมชน Hamster Hub'],
 ['TripOra','tripora.webp','Ham’s Projects','ผลงานเทคโนโลยีที่ปรากฏในชุด Ham’s Projects'],
 ['The Last Host','lasthost.webp','Ham’s Projects','ผลงานเกมในชุด Ham’s Projects']
];
const sections=[
 {code:'ABOUT / COMMUNITY',title:'เกี่ยวกับ Hamster Hub',anchor:[.85,.30,.05],normal:[1,0,0],text:'Hamster Hub คือชุมชนเรียนรู้สำหรับน้องมัธยม ไม่จำเป็นต้องมีพื้นฐานมาก่อน เพราะเราพร้อมสอนตั้งแต่เริ่มต้น พร้อมพาไอเดียไปสู่ผลงานจริงทั้งเกม แอป และ IoT',items:[['เริ่มจากพื้นฐาน','เริ่มเรียนรู้ได้แม้ยังไม่เคยเขียนโค้ดหรือสร้างเกมมาก่อน'],['มีทีมคอยสอน','เรียนรู้ทีละขั้น พร้อมคำแนะนำจากทีมและชุมชนผ่าน Discord'],['ลงมือสร้างจริง','ค่อย ๆ ใช้ Roblox Studio, Unity และ Python สร้างผลงานของตัวเอง']],url:'https://www.hamsterhub.co/'},
 {code:'PROUD / PROJECTS',title:'ความภูมิใจ',anchor:[0,.12,-.57],normal:[0,0,-1],text:'ชมผลงานที่น้อง ๆ สร้าง และเรื่องราวของรุ่นพี่ที่ได้ไปต่อในมหาวิทยาลัย',items:[],url:'https://www.hamsterhub.co/nest'},
 {code:'CONTACT / HELLO',title:'ติดต่อ Hamster Hub',anchor:[-.85,.30,.05],normal:[-1,0,0],text:'พูดคุยกับทีม Hamster Hub เกี่ยวกับคอร์สและกิจกรรม เลือกช่องทางที่สะดวกได้เลย',items:[['LINE','@smart-school','https://page.line.me/jkm4247u'],['โทร','090-060-2555','tel:0900602555'],['Instagram','hamsterhub_ig','https://instagram.com/hamsterhub_ig'],['Facebook','Hamster Hub']],url:'https://www.hamsterhub.co/'}
];
const nodes=sections.map((s,i)=>{
 let b=document.createElement('button');b.className='hotspot';b.type='button';b.tabIndex=-1;b.setAttribute('aria-label',s.title);
 b.innerHTML='<span class="pin"></span><span class="node-label">'+['About','Proud','Contact'][i]+'</span>';
 b.onclick=()=>openPanel(i);$('hotspots').appendChild(b);return b
});
const calloutElements=new Map([...document.querySelectorAll('[data-callout]')].map(el=>[el.dataset.callout,el]));
let calloutPoints=null;
let yaw=.10,pitch=.0,targetPitch=0,vel=0,drag=null,auto=false,rotationProgress=0,dancing=false,zoom=1,zoomTarget=1,resetting=false,guidedYaw=null,returnAfterJump=false,last=performance.now(),time=0,active=-1,seen=new Set(),dims={w:0,h:0},lastNode=null;
const touches=new Map();let pinchDistance=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function resize(){
 let r=viewport.getBoundingClientRect();if(!r.width||!r.height)return;
 dims={w:r.width,h:r.height};renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(viewport);resize();
let previousFocus=null,selectedProject=-1;
function openPanel(i,project=-1){
 if(guidedYaw===null){setDance(false);auto=false;vel=0;rotationProgress=0;targetPitch=0;zoomTarget=1;resetting=true;syncSpin()}
 if(active<0)previousFocus=document.activeElement;
 active=i;selectedProject=project;auto=false;syncSpin();seen.add(i);updateFound();
 const s=sections[i],box=$('panelContent');$('panelCode').textContent=s.code;
 window.HamsterDetails.render(box,i,project,projects,openPanel);
 lastNode=nodes[i];stage.classList.add('panel-open');$('panel').classList.add('open');$('panel').setAttribute('aria-hidden','false');$('scrim').hidden=false;document.body.style.overflow='hidden';$('panel').scrollTop=0;$('close').focus();
}
function closePanel(){active=-1;stage.classList.remove('panel-open');$('panel').classList.remove('open');$('panel').setAttribute('aria-hidden','true');$('scrim').hidden=true;document.body.style.overflow='';if(previousFocus&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});else canvas.focus({preventScroll:true})}
const tutorialOverlay=$('tutorialOverlay'),tutorialDialog=document.querySelector('.tutorial-dialog'),tutorialPrompt=$('tutorialPrompt'),tutorialSteps=$('tutorialSteps'),guideRocket=$('guideRocket');
const tourSteps=[
 {target:'nose',art:'nose',kicker:'เริ่มทักทาย',title:'แตะจมูกหนู',copy:'แตะที่จมูกของหนูเพื่อให้ได้ยินเสียงทักทาย ลองกดดูได้เลย'},
 {target:'rightEar',radius:58,art:'ears',kicker:'ลองเล่นกับหนู',title:'แตะหูขวาให้กระดิก',copy:'แตะหูขวาที่วงไว้ แล้วดูหูหนูขยับตอบกลับ ส่วนกล่องคำใบ้ข้างหูจะช่วยบอกจุดเล่นอื่น ๆ'},
 {target:'rotate',radius:196,art:'rotate',kicker:'สำรวจรอบตัว',title:'ลากหนูไปทางซ้าย',copy:'ลากหนูไปทางซ้ายเพื่อหมุนจาก 000° ไปจนถึง 360° ตัวเลขด้านล่างบอกองศาที่หมุนแล้ว'},
 {target:'spin',selector:'#spin',art:'spin',kicker:'หมุนอัตโนมัติ',title:'ปุ่มเล่น / หยุดหมุน',copy:'กด ▶ ให้หนูหมุนไปทางซ้ายเองจนครบ 360° กดอีกครั้งเพื่อหยุด'},
 {target:'sound',selector:'#noseSound',art:'sound',kicker:'เสียงทักทาย',title:'ปุ่มโน้ตเพลง',copy:'ปุ่ม ♫ ด้านล่างใช้เล่นเสียงจมูกได้ทันที ไม่ต้องเล็งแตะที่จมูก'},
 {target:'zoom',selector:['#zoomOut','#zoomIn'],art:'zoom',kicker:'ปรับมุมมอง',title:'ซูมเข้าและซูมออก',copy:'กด ＋ เพื่อดูหนูใกล้ขึ้น หรือ − เพื่อดูภาพกว้างขึ้น บนมือถือใช้การบีบหรือกางสองนิ้วได้'},
 {target:'reset',selector:'#reset',art:'reset',kicker:'กลับมุมเริ่มต้น',title:'ปุ่มคืนค่า ↺',copy:'ถ้าซูมหรือหมุนจนหลงมุม กดปุ่มนี้เพื่อกลับมุมมองเริ่มต้น'},
 {target:'wardrobe',selector:'[data-open-studio]',art:'wardrobe',kicker:'แต่งลุคให้หนู',title:'เปิดห้องแต่งตัว',copy:'ปุ่มด้านขวาบนเปิดแผงแต่งตัว เลือกชุด หมวก แว่นตา หรือท่าทาง แล้วเห็นผลบนหนูได้ทันที'},
 {target:'dance',selector:'#dance',art:'dance',kicker:'ถึงเวลาขยับ',title:'ปุ่มเต้น 67',copy:'แตะ “เต้น 67” เพื่อให้หนูโยกมือซ้ายขวา แตะอีกครั้งเพื่อให้หยุดเต้น'},
 {target:'rotate',fallbackTarget:'rotate',selector:'.hotspot.visible',art:'discover',kicker:'เรื่องราวรอบตัว',title:'ค้นพบ About · Proud · Contact',copy:'หมุนหนูจนเจอจุดการ์ด About, Proud และ Contact ทีละจุด แล้วแตะการ์ดเพื่ออ่านรายละเอียด'},
 {target:'unlock',selector:'[data-jump="0"]',art:'discover',kicker:'ปลดล็อกทางลัด',title:'ค้นพบครบ 3 เรื่องแล้วได้อะไร?',copy:'เมื่อหมุนค้นพบ About, Proud และ Contact ครบทั้ง 3 เรื่อง ลูกศรในแผงขวาจะปลดล็อก กดลูกศรแถวที่ต้องการเพื่อพาหนูหมุนไปยังการ์ดนั้น แล้วเปิดอ่านรายละเอียด'}
];
function tutorialArt(kind){
 const hamster='<ellipse cx="160" cy="70" rx="37" ry="30" fill="#e58d42"/><ellipse cx="160" cy="74" rx="19" ry="22" fill="#fff1dc"/><circle cx="132" cy="38" r="17" fill="#e58d42"/><circle cx="188" cy="38" r="17" fill="#e58d42"/><circle cx="132" cy="38" r="10" fill="#f5b795"/><circle cx="188" cy="38" r="10" fill="#f5b795"/><ellipse cx="160" cy="52" rx="43" ry="35" fill="#f0aa57"/><ellipse cx="139" cy="59" rx="15" ry="11" fill="#fff3e3"/><ellipse cx="181" cy="59" rx="15" ry="11" fill="#fff3e3"/><ellipse cx="146" cy="48" rx="5" ry="7" fill="#241711"/><ellipse cx="174" cy="48" rx="5" ry="7" fill="#241711"/><path d="M156 59q4-5 8 0l-4 4Z" fill="#d96f63"/><path d="M153 66q7 8 14 0" fill="none" stroke="#7a3828" stroke-width="2" stroke-linecap="round"/>';
 const marks={
  welcome:'<circle cx="160" cy="55" r="49" fill="none" stroke="#e8a05a" stroke-width="1.5" stroke-dasharray="3 6"/><path d="M91 76a71 71 0 0 1 20-49m118 51a71 71 0 0 0-20-51" fill="none" stroke="#d88342" stroke-width="2" stroke-linecap="round"/><path d="m103 24 9 2-2 9m107-11-9 2 2 9" fill="none" stroke="#d88342" stroke-width="2"/>',
  nose:'<circle cx="160" cy="61" r="15" fill="none" stroke="#d96735" stroke-width="2.5"/><circle cx="160" cy="61" r="23" fill="none" stroke="#e6a060" stroke-width="1.5" stroke-dasharray="2 4"/><path d="M217 46h28m-28 9h18" stroke="#c96d36" stroke-width="2" stroke-linecap="round"/>',
  ears:'<circle cx="132" cy="38" r="16" fill="none" stroke="#d96735" stroke-width="3"/><circle cx="188" cy="38" r="16" fill="none" stroke="#d96735" stroke-width="3"/><path d="M106 22q-12 4-15 15m123-15q12 4 15 15" fill="none" stroke="#e6a060" stroke-width="2" stroke-linecap="round"/>',
  rotate:'<path d="M88 62a74 48 0 0 1 142 0" fill="none" stroke="#d88342" stroke-width="3" stroke-linecap="round"/><path d="m215 48 15 14-20 2" fill="none" stroke="#d88342" stroke-width="3" stroke-linejoin="round"/><path d="M232 82a74 48 0 0 1-142 0" fill="none" stroke="#e8a05a" stroke-width="2" stroke-dasharray="4 6"/>',
  spin:'<circle cx="160" cy="58" r="47" fill="none" stroke="#e5a15f" stroke-width="2" stroke-dasharray="4 5"/><path d="m198 27 12 1-2 12" fill="none" stroke="#d88342" stroke-width="3"/><rect x="146" y="43" width="28" height="28" rx="10" fill="#241b15"/><path d="m156 51 11 6-11 7Z" fill="#ffd6aa"/>',
  sound:'<rect x="224" y="40" width="48" height="38" rx="15" fill="#fff7ed" stroke="#dca16d"/><text x="248" y="66" text-anchor="middle" font-size="23" fill="#9b4d2a">♫</text><path d="M205 43q14 15 0 30m-9-39q23 24 0 48" fill="none" stroke="#da8646" stroke-width="2" stroke-linecap="round"/>',
  zoom:'<rect x="219" y="34" width="62" height="51" rx="16" fill="#fff7ed" stroke="#dca16d"/><circle cx="237" cy="51" r="9" fill="none" stroke="#9b4d2a" stroke-width="2"/><path d="M233 51h8m-4-4v8M234 71h9" stroke="#9b4d2a" stroke-width="2" stroke-linecap="round"/><path d="M207 57h-21m0 0 7-7m-7 7 7 7" fill="none" stroke="#d88342" stroke-width="2"/>',
  reset:'<path d="M225 65a31 31 0 1 1-7-25" fill="none" stroke="#d88342" stroke-width="4" stroke-linecap="round"/><path d="m217 28 4 16-16-3" fill="none" stroke="#d88342" stroke-width="4" stroke-linejoin="round"/><text x="225" y="72" text-anchor="middle" font-size="23" fill="#9b4d2a">↺</text>',
  wardrobe:'<path d="M228 44q-14-16 0-18 12-1 0 15l27 15q5 3 1 7h-62q-4-4 1-7l27-12" fill="none" stroke="#9b4d2a" stroke-width="3" stroke-linejoin="round"/><path d="M203 69v17q25 11 50 0V69" fill="#f2c995" stroke="#dca16d" stroke-width="2"/><path d="M213 45h30" stroke="#e48b46" stroke-width="2"/>',
  dance:'<circle cx="236" cy="34" r="7" fill="#d88342"/><path d="M236 43v29m0-20-19-10m19 10 17-14m-17 34-15 16m15-16 18 12" stroke="#9b4d2a" stroke-width="4" stroke-linecap="round"/><path d="m204 30-7-5m65 9 8-7m-66 47-8 4m65-4 9 5" stroke="#e5a15f" stroke-width="2" stroke-linecap="round"/>',
  discover:'<rect x="217" y="24" width="64" height="25" rx="8" fill="#fff7ed" stroke="#dca16d"/><rect x="224" y="53" width="64" height="25" rx="8" fill="#fff7ed" stroke="#dca16d"/><rect x="217" y="82" width="64" height="18" rx="7" fill="#fff7ed" stroke="#dca16d"/><text x="249" y="41" text-anchor="middle" font-size="10" font-weight="700" fill="#924b24">ABOUT</text><text x="256" y="70" text-anchor="middle" font-size="10" font-weight="700" fill="#924b24">PROUD</text><text x="249" y="95" text-anchor="middle" font-size="9" font-weight="700" fill="#924b24">CONTACT</text><path d="M204 54h-18m0 0 6-6m-6 6 6 6" stroke="#d88342" stroke-width="2" fill="none"/>'
 };
 return '<svg viewBox="0 0 320 110" role="presentation" focusable="false"><rect x="1" y="1" width="318" height="108" rx="18" fill="#f5e8d9"/><circle cx="160" cy="55" r="51" fill="#fff8ef" opacity=".74"/>'+marks[kind]+'<g>'+hamster+'</g><path d="M17 93h48" stroke="#e6c8a8" stroke-width="1"/><circle cx="75" cy="93" r="2" fill="#d88342"/></svg>';
}
let tourIndex=-1;
function closeTutorial(){
 resetTutorialView();tutorialOverlay.hidden=true;tutorialOverlay.setAttribute('aria-hidden','true');tutorialOverlay.classList.remove('tour-running');guideRocket.hidden=true;
 document.querySelectorAll('.tutorial-ui-target').forEach(target=>target.classList.remove('tutorial-ui-target'));calloutElements.forEach(el=>el.classList.remove('tutorial-target'));
 try{localStorage.setItem('hamsterhub-tutorial-seen','yes')}catch(e){}
 $('tutorialHelp').focus({preventScroll:true})
}
function showTutorial(){
 resetTutorialView();
 $('tutorialArtwork').innerHTML=tutorialArt('welcome');tutorialOverlay.hidden=false;tutorialOverlay.setAttribute('aria-hidden','false');tutorialOverlay.classList.remove('tour-running');
 tutorialPrompt.hidden=false;tutorialSteps.hidden=true;guideRocket.hidden=true;tourIndex=-1;
 tutorialDialog.setAttribute('aria-labelledby','tutorialTitle');$('tutorialStart').focus({preventScroll:true})
}
function positionTutorialTarget(step){
 const overlayRect=tutorialOverlay.getBoundingClientRect();let x,y,radius=step.radius||70;
 if(step.selector){const selectors=Array.isArray(step.selector)?step.selector:[step.selector],targets=selectors.map(selector=>document.querySelector(selector)).filter(Boolean);if(targets.length){const rects=targets.map(target=>target.getBoundingClientRect()),left=Math.min(...rects.map(rect=>rect.left)),top=Math.min(...rects.map(rect=>rect.top)),right=Math.max(...rects.map(rect=>rect.right)),bottom=Math.max(...rects.map(rect=>rect.bottom));x=(left+right)/2-overlayRect.left;y=(top+bottom)/2-overlayRect.top;radius=Math.max(right-left,bottom-top)/2+24}}
 if(x===undefined||y===undefined){const anchor=calloutPoints&&(calloutPoints[step.fallbackTarget||step.target]);if(anchor){const projected=rig.localToWorld(anchor.clone()).project(camera),viewRect=viewport.getBoundingClientRect();x=viewRect.left+(projected.x*.5+.5)*viewRect.width-overlayRect.left;y=viewRect.top+(-projected.y*.5+.5)*viewRect.height-overlayRect.top}}
 if(x===undefined||y===undefined){x=overlayRect.width*.52;y=overlayRect.height*.48}
 radius=Math.max(28,Math.min(radius,x,overlayRect.width-x,y,overlayRect.height-y));
 tutorialOverlay.style.setProperty('--spot-x',x+'px');tutorialOverlay.style.setProperty('--spot-y',y+'px');tutorialOverlay.style.setProperty('--spot-radius',radius+'px');
 const rocketSize=matchMedia('(max-width:800px)').matches?78:104,rocketX=x<overlayRect.width-rocketSize*1.8?Math.min(overlayRect.width-rocketSize*.55,x+145):Math.max(rocketSize*.55,x-145),rocketY=Math.max(rocketSize*.6,Math.min(overlayRect.height-rocketSize*.7,y+42));
 guideRocket.style.left=rocketX+'px';guideRocket.style.top=rocketY+'px';guideRocket.style.setProperty('--rocket-angle',Math.atan2(x-rocketX,-(y-rocketY))*180/Math.PI+'deg')
}
function renderTourStep(){
 const step=tourSteps[tourIndex];if(!step)return;
 $('tutorialArtworkStep').innerHTML=tutorialArt(step.art);
 document.querySelectorAll('.tutorial-ui-target').forEach(target=>target.classList.remove('tutorial-ui-target'));
 $('tutorialKicker').textContent=step.kicker;$('tutorialStepTitle').textContent=step.title;$('tutorialStepCopy').textContent=step.copy;
 const progress=$('tutorialProgress');if(progress.childElementCount!==tourSteps.length)progress.innerHTML=tourSteps.map(()=>'<i></i>').join('');progress.querySelectorAll('i').forEach((dot,index)=>dot.classList.toggle('active',index===tourIndex));
 $('tutorialBack').hidden=tourIndex===0;$('tutorialNext').innerHTML=tourIndex===tourSteps.length-1?'จบการสอน <span>✓</span>':'ถัดไป <span>→</span>';
 if(step.selector){const selectors=Array.isArray(step.selector)?step.selector:[step.selector];selectors.map(selector=>document.querySelector(selector)).filter(Boolean).forEach(target=>target.classList.add('tutorial-ui-target'))}
 positionTutorialTarget(step);
 tutorialDialog.classList.toggle('tutorial-dialog-top',!!step.selector);
 if(step.target==='rightEar'){const thought=calloutElements.get('thought');if(thought)thought.classList.add('tutorial-target')}else calloutElements.forEach(el=>el.classList.remove('tutorial-target'));
 tutorialDialog.setAttribute('aria-labelledby','tutorialStepTitle')
}
function startTutorial(){
 try{localStorage.setItem('hamsterhub-tutorial-seen','yes')}catch(e){}
 auto=false;vel=0;resetting=false;syncSpin();tutorialPrompt.hidden=true;tutorialSteps.hidden=false;tutorialOverlay.classList.add('tour-running');guideRocket.hidden=false;tourIndex=0;renderTourStep();$('tutorialNext').focus({preventScroll:true})
}
$('tutorialStart').onclick=startTutorial;$('tutorialSkip').onclick=closeTutorial;$('tutorialClose').onclick=closeTutorial;$('tutorialShade').onclick=closeTutorial;
$('tutorialHelp').onclick=showTutorial;
$('tutorialBack').onclick=()=>{if(tourIndex>0){resetTutorialView();tourIndex--;renderTourStep()}};
$('tutorialNext').onclick=()=>{if(tourIndex<tourSteps.length-1){resetTutorialView();tourIndex++;renderTourStep()}else closeTutorial()};
let tutorialAlreadySeen=false;try{tutorialAlreadySeen=localStorage.getItem('hamsterhub-tutorial-seen')==='yes'}catch(e){}
if(!tutorialAlreadySeen)setTimeout(showTutorial,900);
$('scrim').onclick=closePanel;
function updateFound(){const found=$('found');if(found)found.textContent=String(seen.size);const unlocked=seen.size>=sections.length;document.querySelectorAll('[data-jump]').forEach(button=>{const i=Number(button.dataset.jump);button.disabled=!unlocked;button.title=unlocked?'ไปที่'+sections[i].title:'ค้นพบครบ 3 เรื่องเพื่อปลดล็อก';button.setAttribute('aria-label',unlocked?'ไปที่'+sections[i].title:'ค้นพบทั้งสามเรื่องเพื่อไปที่'+sections[i].title)});const progress=$('exploreProgress');if(progress)progress.textContent=unlocked?'ปลดล็อกแล้ว · กดลูกศรไปดูรายละเอียดแต่ละจุด':`ค้นพบแล้ว ${seen.size} / ${sections.length} · ครบแล้วปลดล็อกลูกศรลัดไปดูรายละเอียด`;const panel=$('stageExplore');if(panel)panel.classList.toggle('all-found',unlocked)}
function jumpToSection(index){if(seen.size<sections.length||!sections[index])return;const section=sections[index];setDance(false);auto=false;vel=0;resetting=false;guidedYaw=Math.atan2(-section.normal[0],section.normal[2]);returnAfterJump=true;targetPitch=0;zoomTarget=1;syncSpin();openPanel(index)}
document.querySelectorAll('[data-jump]').forEach(button=>button.addEventListener('click',()=>jumpToSection(Number(button.dataset.jump))));updateFound();
$('close').onclick=closePanel;
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!tutorialOverlay.hidden){closeTutorial();return}
 if(e.key==='Escape'&&active>=0){closePanel();return}
 if(active>=0){if(e.key==='Tab'){let a=[...$('panel').querySelectorAll('button,a')];if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus()}}return}
  if((e.target===canvas||e.target===document.body)&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();guidedYaw=null;returnAfterJump=false;rotateBy((e.key==='ArrowLeft'?1:-1)*.20);vel=0;auto=false;syncSpin()}
});
function syncSpin(){$('spin').setAttribute('aria-pressed',String(auto));$('spin').textContent=auto?'Ⅱ':'▶'}
function resetShowroomView(){setDance(false);auto=false;vel=0;rotationProgress=0;targetPitch=0;zoomTarget=1;resetting=true;guidedYaw=null;returnAfterJump=false;syncSpin();if(active>=0)closePanel()}
function resetTutorialView(){if(stage.classList.contains('studio-open'))document.getElementById('studioClose')?.click();resetShowroomView()}
function rotateBy(amount){yaw-=amount;rotationProgress=Math.max(0,Math.min(360,rotationProgress+amount*180/Math.PI))}
function touchDistance(){const [a,b]=[...touches.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
canvas.addEventListener('pointerdown',e=>{
 if(active>=0)return;
 if(e.pointerType==='touch'){
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size>1){pinchDistance=touchDistance();drag=null;canvas.setPointerCapture(e.pointerId);return}
 }
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),touch:e.pointerType==='touch',axis:null};
 vel=0;auto=false;resetting=false;guidedYaw=null;returnAfterJump=false;syncSpin();canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointermove',e=>{
 if(touches.has(e.pointerId)){
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size>1){const d=touchDistance();if(pinchDistance>0&&d>0)setZoom(zoomTarget*d/pinchDistance);pinchDistance=d;return}
 }
 if(!drag||drag.id!==e.pointerId)return;
 let now=performance.now(),dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=Math.max(.008,(now-drag.t)/1000);
 if(drag.touch){
  if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>7)drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
  if(drag.axis!=='x')return;
  dy=0
 }
 rotateBy(-dx*.008);targetPitch=Math.max(-.75,Math.min(.75,targetPitch+dy*.006));vel=Math.max(-5,Math.min(5,-dx*.008/dt));drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:now,touch:drag.touch,axis:drag.axis}
});
function endDrag(e){touches.delete(e.pointerId);if(touches.size<2)pinchDistance=0;if(drag&&performance.now()-drag.t>90)vel=0;drag=null}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,endDrag);
function setZoom(z){zoomTarget=Math.max(.72,Math.min(1.30,z))}
canvas.addEventListener('wheel',e=>{if(active>=0)return;if(e.ctrlKey){e.preventDefault();setZoom(zoomTarget-e.deltaY*.0008);return}if(matchMedia('(max-width:800px)').matches)return;e.preventDefault();auto=false;vel=0;resetting=false;guidedYaw=null;returnAfterJump=false;syncSpin();rotateBy((e.deltaY+e.deltaX)*.0045)},{passive:false});
$('zoomIn').onclick=()=>setZoom(zoomTarget+.12);$('zoomOut').onclick=()=>setZoom(zoomTarget-.12);
$('spin').onclick=()=>{if(!auto&&rotationProgress>=360)rotationProgress=0;guidedYaw=null;returnAfterJump=false;auto=!auto;vel=0;resetting=false;syncSpin()};
function setDance(on){dancing=on;window.HamsterCharacter.setDance(on);$('dance').setAttribute('aria-pressed',String(on));$('dance').textContent=on?'หยุดเต้น':'เต้น 67'}
$('dance').onclick=()=>{setDance(!dancing);auto=false;vel=0;syncSpin()};
document.addEventListener('studioopen',()=>setDance(false));
$('reset').onclick=resetShowroomView;
function wrapAngle(a){return Math.atan2(Math.sin(a),Math.cos(a))}
let currentDiscovery=-2;
function prideGalleryMarkup(){
 const slides=projects.map(([name,image])=>'<figure class="pride-slide"><img src="assets/'+image+'" alt="'+name+'" loading="lazy"><figcaption>'+name+'</figcaption></figure>').join('');
 return '<div class="pride-marquee" role="region" aria-label="แกลเลอรีผลงาน Hamster Hub ที่เลื่อนต่อเนื่อง" tabindex="0"><div class="pride-track"><div class="pride-set">'+slides+'</div><div class="pride-set" aria-hidden="true">'+slides+'</div></div></div>'
}
function showDiscovery(i){
 if(i===currentDiscovery)return;currentDiscovery=i;
 let card=$('discoveryCard'),art=$('discoveryArt'),action=$('discoveryAction');
 card.classList.toggle('revealed',i>=0);
 if(!reduced.matches&&card.animate)card.animate([{opacity:.45,scale:'.96'},{opacity:1,scale:'1'}],{duration:280,easing:'ease-out'});
 if(i<0){card.hidden=true;action.hidden=true;action.onclick=null;return}
 card.hidden=false;
 const s=sections[i];seen.add(i);updateFound();$('discoveryTag').textContent=s.code;$('discoveryTitle').textContent=s.title;$('discoveryText').textContent=s.text;
 art.innerHTML=i===1?prideGalleryMarkup():i===0?'<img class="about-card-logo" src="assets/about-hamsterhub.png" alt="Hamster Hub">':'<img class="contact-art" src="assets/contact-visual.svg" alt="ภาพแชตและโทรศัพท์ สื่อถึงการติดต่อ Hamster Hub">';
 action.hidden=false;action.textContent='เปิดรายละเอียด ↗';action.onclick=()=>openPanel(i);
}
const tmp=new T.Vector3(),normal=new T.Vector3(),quat=new T.Quaternion(),eyeDir=new T.Vector3();
let stageVisible=true;
if('IntersectionObserver' in window){new IntersectionObserver(es=>{stageVisible=es[0].isIntersecting},{rootMargin:'100px'}).observe(stage)}
function frame(now){
 requestAnimationFrame(frame);if(document.hidden||!stageVisible){last=now;return}
 let dt=Math.min(.04,(now-last)/1000||.016);last=now;time+=dt;
 if(!drag){
  if(guidedYaw!==null){const delta=wrapAngle(guidedYaw-yaw);yaw+=delta*(1-Math.exp(-5.8*dt));if(Math.abs(delta)<.004){yaw=guidedYaw;if(returnAfterJump){guidedYaw=.10;returnAfterJump=false}else guidedYaw=null}}
  else if(resetting){yaw+=wrapAngle(.10-yaw)*(1-Math.exp(-7*dt));if(Math.abs(wrapAngle(.10-yaw))<.002)resetting=false}
  else{rotateBy((auto?.43:vel)*dt);vel*=Math.exp(-5.5*dt);if(Math.abs(vel)<.01)vel=0;if(auto&&rotationProgress>=360){rotationProgress=360;auto=false;vel=0;syncSpin()}}
 }
 pitch+=(targetPitch-pitch)*(1-Math.exp(-12*dt));zoom+=(zoomTarget-zoom)*(1-Math.exp(-12*dt));
 rig.rotation.order='YXZ';rig.rotation.y=yaw;rig.rotation.x=pitch;
 const beat=dancing&&!reduced.matches?Math.sin(time*3.2):0;
 rig.rotation.z=beat*.075;rig.position.set(beat*.045,Math.abs(beat)*.075,0);
 let aspect=dims.w/Math.max(1,dims.h),base=Math.max(6.2,4.75/Math.max(.3,aspect));
 camera.position.set(0,.60,base/zoom);camera.lookAt(0,.10,0);camera.updateMatrixWorld();rig.updateMatrixWorld();
 if(!tutorialOverlay.hidden&&tourIndex>=0)positionTutorialTarget(tourSteps[tourIndex]);
 rig.getWorldQuaternion(quat);
 let best=-1,bestFacing=.62,bestPoint=null;
 for(let i=0;i<sections.length;i++){
  const s=sections[i],b=nodes[i];normal.set(...s.normal).applyQuaternion(quat);tmp.set(...s.anchor);rig.localToWorld(tmp);eyeDir.copy(camera.position).sub(tmp).normalize();
  const facing=normal.dot(eyeDir);tmp.project(camera);
  const x=viewport.offsetLeft+(tmp.x*.5+.5)*dims.w,y=viewport.offsetTop+(-tmp.y*.5+.5)*dims.h;
  if(facing>bestFacing){best=i;bestFacing=facing;bestPoint=[x,y]}
  const visible=facing>.62&&x>viewport.offsetLeft+14&&x<viewport.offsetLeft+dims.w-14&&y>viewport.offsetTop+20&&y<viewport.offsetTop+dims.h-20;
  b.classList.toggle('visible',visible);b.tabIndex=visible?0:-1;b.style.left=x+'px';b.style.top=y+'px';
 }
 if(calloutPoints){
  const el=calloutElements.get('thought'),anchor=calloutPoints.rightEar||calloutPoints.ears;
  if(el&&anchor){const world=rig.localToWorld(anchor.clone()),projected=world.clone().project(camera),view=viewport.getBoundingClientRect(),frameRect=stage.getBoundingClientRect(),earX=view.left+(projected.x*.5+.5)*view.width,earY=view.top+(-projected.y*.5+.5)*view.height,width=el.offsetWidth||166,height=el.offsetHeight||94,explore=document.querySelector('.stage-explore'),exploreVisible=explore&&getComputedStyle(explore).display!=='none',rightEdge=exploreVisible?explore.getBoundingClientRect().left-14:view.right-14,x=Math.min(rightEdge-width,Math.max(view.left+view.width*.61,earX+34)),y=Math.max(view.top+12,Math.min(view.bottom-height-12,earY-height*.48));const inside=projected.z<1&&earY>view.top-24&&earY<view.bottom+24;el.classList.toggle('visible',inside);el.style.left=(x-frameRect.left)+'px';el.style.top=(y-frameRect.top)+'px'}
 }
 showDiscovery(best);
 const connection=$('connection'),path=$('connectionPath');
 if(bestPoint&&active<0&&!$('discoveryCard').hidden){
  const sr=stage.getBoundingClientRect(),cr=$('discoveryCard').getBoundingClientRect();
  connection.setAttribute('viewBox','0 0 '+sr.width+' '+sr.height);
  const [x,y]=bestPoint,tx=cr.left-sr.left,ty=cr.top-sr.top+cr.height/2;
  if(tx>x+30)path.setAttribute('d','M '+x+' '+y+' L '+(x+22)+' '+y+' L '+(tx-15)+' '+ty+' L '+tx+' '+ty);
  else path.setAttribute('d','');
 }else path.setAttribute('d','');
 let heading=((yaw*180/Math.PI)%360+360)%360;$('degrees').textContent=String(Math.round(rotationProgress)).padStart(3,'0')+'°';$('needle').style.transform='rotate('+heading+'deg)';
 window.HamsterCharacter.update(time,dt,reduced.matches);
 renderer.render(scene,camera)
}
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){drag=null;vel=0}});
requestAnimationFrame(frame);



})();
