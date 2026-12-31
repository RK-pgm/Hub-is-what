(function(){
'use strict';
const icons={
 LINE:'<path d="M20 11c0 4-4 7-8 7l-4 3 1-4c-3-1-5-3-5-6 0-4 4-7 8-7s8 3 8 7Z"/>',
 Call:'<path d="M7 3 4 6c0 7 7 14 14 14l3-3-5-4-3 3c-3-1-5-3-6-6l3-3Z"/>',
 Instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
 Facebook:'<path d="M14 21v-8h3l1-4h-4V7c0-1 1-2 4-1V3c-5-1-8 1-8 5v1H7v4h3v8Z"/>'
};
function el(tag,cls,text){const o=document.createElement(tag);if(cls)o.className=cls;if(text!==undefined)o.textContent=text;return o}
function link(text,url){const a=el('a','detail-link',text+' ↗');a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}return a}
function block(title,text){const s=el('section','detail-block');s.append(el('h3','',title),el('p','',text));return s}
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'}
let carouselResizeCleanup=null;
function render(box,i,project,projects,open){
 if(carouselResizeCleanup){carouselResizeCleanup();carouselResizeCleanup=null}
 box.replaceChildren();
 box.append(el('h2','',i===0?'เกี่ยวกับ Hamster Hub':i===1?(project<0?'ความภูมิใจ':projects[project][0]):'ติดต่อ Hamster Hub'));
 box.firstChild.id='panelTitle';
 if(i===0){
  const logo=el('img','about-panel-logo');logo.src='assets/about-hamsterhub.png';logo.alt='Hamster Hub';box.append(logo);
  box.append(el('p','detail-lead','ชุมชนเทคโนโลยีที่ชวนน้อง ๆ เปลี่ยนไอเดียเป็นผลงานจริง'));
  box.append(block('Hamster Hub คืออะไร','Hamster Hub มีคอร์ส กิจกรรม และเวทีให้ผู้เรียนได้ลงมือสร้างผลงาน พร้อมนำกระบวนการไปต่อยอดใน Portfolio'));
  box.append(block('เริ่มจากคอร์สเรียน','เลือกเส้นทางตามเป้าหมายของตัวเอง เช่น การเขียนโปรแกรมสร้างเกมด้วย Unity หรือคอร์สที่ช่วยเตรียมผลงานสำหรับพอร์ต ดูรอบเรียนล่าสุดได้ที่เว็บไซต์'));
  box.append(block('ค่ายและการแข่งขัน','มีกิจกรรมเวิร์กชอปและการแข่งขัน เช่น Game Jam ซึ่งให้ผู้เข้าร่วมพัฒนาเกมตามโจทย์ภายในเวลาที่กำหนดและรับคำแนะนำจากพี่ ๆ'));
  box.append(block('จากผลงานสู่เวที','ผู้เรียนสามารถสำรวจผลงานใน Hamster Nest และดูตัวอย่างโปรเจกต์ที่นำไปแสดงหรือแข่งขัน'));
  box.append(block('เวทีและผู้ร่วมจัดกิจกรรม','เว็บไซต์ระบุผู้ร่วมจัดการแข่งขันเทคโนโลยีเป็นคณะ IoTE และคณะเทคโนโลยีสารสนเทศ สจล. กับ EDUverse'));
  box.append(block('ผลงานที่ไปถึงผู้ใช้จริง','Mr. City ขายให้สวนสัตว์สงขลาแล้ว ส่วน PHC Map ใช้สอนเด็กเขียน Python ไปแล้วกว่า 1,000 คน และ Hamster Quest กำลังเตรียมใช้กับมหาวิทยาลัย'));
  box.append(block('ผลลัพธ์ด้านมหาวิทยาลัย','หน้าเว็บไซต์สรุปรุ่นพี่ปี 2569 ที่ติดรอบ Portfolio รวม 48 คน ดูข้อมูลแยกตามมหาวิทยาลัยได้ในหมวดความภูมิใจ'));
  box.append(link('ดูคอร์สและกิจกรรม', 'https://www.hamsterhub.co/'),link('อ่านเกี่ยวกับทีม','https://www.hamsterhub.co/about'),link('ดูรายละเอียดกิจกรรม','https://www.hamsterhub.co/events'));
 }else if(i===1&&project<0){
  box.append(el('p','detail-lead','สำรวจผลงานของน้อง ๆ จาก Ham’s Projects และ Hamster Nest'));
  box.append(block('รุ่นพี่ DEK69 ติดมหาวิทยาลัยรอบ Portfolio','หน้าเว็บไซต์ Hamster Hub สรุปยอดผู้เรียนที่ติดมหาวิทยาลัยรวม 48 คน แบ่งตามสถาบันดังนี้'));
  const schools=[['สจล.','24 คน'],['มหิดล','9 คน'],['จุฬาฯ','8 คน'],['เกษตรศาสตร์','7 คน']];
  const schoolGrid=el('div','university-stats');
  for(const [name,count] of schools){
   const card=el('div','university-stat');card.append(el('strong','',count),el('span','',name));schoolGrid.append(card)
  }
  box.append(schoolGrid);
  const seniorRows=[
   [1,'น้องปลื้ม','k','สถิติประยุกต์ฯ','Hamstarter'],
   [2,'น้องมินนี่','k','เทคโนโลยีสิ่งแวดล้อม','Project For Port69'],
   [3,'น้องดา','k','วิศวะคอมฯ และวิทย์คอมฯ','National Project'],
   [4,'น้องเบสท์','k','วิทยาการคอมพิวเตอร์','Business Project'],
   [5,'น้องแมนยู','k','วิทยาการคอมพิวเตอร์','National Project'],
   [6,'น้องต้นกล้า','c','CEDT','National Project'],
   [7,'น้องไอซ์','c','CEDT','Project Express'],
   [8,'น้องเฟิร์ส','c','CEDT','Port70'],
   [9,'พี่มิคกี้','c','CEDT','National Project'],
   [10,'พี่จุ๊บ','c','CEDT','Project Express'],
   [11,'น้องจุนกิ','u','วิทยาการคอมพิวเตอร์','Business Project'],
   [12,'น้องปิงย่า','u','วิทยาการคอมพิวเตอร์ ศรีราชา','Project Express'],
   [13,'น้องอาร์ม','m','วิศวกรรมคอมพิวเตอร์','Business Project'],
   [14,'น้องมิก','m','วิศวกรรมคอมพิวเตอร์','Python Pro Pack'],
   [15,'น้องเช','m','วิศวกรรมคอมพิวเตอร์','Project Express 2'],
   [16,'น้องปิ่นโต','m','วิศวกรรมคอมพิวเตอร์','National Project'],
   [17,'น้องไอซ์','m','วิศวกรรมคอมพิวเตอร์','Port70']
  ];
  const campuses={k:'สจล.',m:'มหิดล',c:'จุฬาฯ',u:'เกษตรศาสตร์'};
  const carousel=el('section','senior-carousel');carousel.setAttribute('aria-label','ภาพรุ่นพี่ที่ติดมหาวิทยาลัย');
  const head=el('div','senior-carousel-head');
  const headText=el('div','senior-carousel-heading');
  headText.append(el('span','senior-eyebrow','CLASS OF 69 / PORTFOLIO'),el('h3','','รุ่นพี่ที่ติดมหาวิทยาลัย'));
  const tools=el('div','senior-carousel-tools');
  function arrow(label,dir){
   const b=el('button','senior-arrow',dir<0?'‹':'›');b.type='button';b.setAttribute('aria-label',label);b.dataset.direction=String(dir);return b
  }
  const previous=arrow('เลื่อนดูรุ่นพี่ก่อนหน้า',-1),next=arrow('เลื่อนดูรุ่นพี่ถัดไป',1);
  tools.append(previous,next);head.append(headText,tools);
  const track=el('div','senior-track');track.setAttribute('role','list');track.setAttribute('aria-label','รุ่นพี่ 17 คน');
  for(const [number,name,uni,major,course] of seniorRows){
   const card=el('figure','senior-card university-'+uni);card.setAttribute('role','listitem');
   const img=el('img');img.src='assets/university-students/dek69-'+number+'.webp';img.alt='ภาพรุ่นพี่ '+name+' ติด'+campuses[uni]+' สาขา '+major;img.width=560;img.height=700;img.loading='lazy';img.decoding='async';
   const badge=el('span','senior-campus',campuses[uni]);
   const caption=el('figcaption','senior-caption');caption.append(el('b','senior-name',name),el('span','senior-major',major),el('small','senior-course','คอร์ส '+course));
   card.append(img,badge,caption);track.append(card)
  }
  const progress=el('div','senior-progress');progress.setAttribute('role','progressbar');progress.setAttribute('aria-label','ตำแหน่งในแถบภาพรุ่นพี่');progress.setAttribute('aria-valuemin','1');progress.setAttribute('aria-valuemax',String(seniorRows.length));progress.setAttribute('aria-valuenow','1');
  const fill=el('span','senior-progress-fill');progress.append(fill);
  function updateCarousel(){
   const card=track.querySelector('.senior-card'),step=card?card.getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap||'0'):1;
   const current=Math.min(seniorRows.length,Math.max(1,Math.floor(track.scrollLeft/Math.max(1,step)+.5)+1));
   progress.setAttribute('aria-valuenow',String(current));fill.style.transform='scaleX('+current/seniorRows.length+')';
   previous.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2
  }
  function move(dir){track.scrollBy({left:dir*track.clientWidth*.78,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
  previous.onclick=()=>move(-1);next.onclick=()=>move(1);
  track.addEventListener('scroll',updateCarousel,{passive:true});
  window.addEventListener('resize',updateCarousel,{passive:true});carouselResizeCleanup=()=>window.removeEventListener('resize',updateCarousel);
  carousel.append(head,track,progress);box.append(carousel);requestAnimationFrame(updateCarousel);
  box.append(block('กิจกรรมที่ร่วมจัด','เว็บไซต์ระบุผู้ร่วมจัดการแข่งขันเทคโนโลยีเป็นคณะ IoTE และคณะเทคโนโลยีสารสนเทศ สจล. กับ EDUverse'));
  box.append(block('ผลงานที่ไปถึงผู้ใช้จริง','Mr. City ขายให้สวนสัตว์สงขลาแล้ว ส่วน PHC Map ใช้สอนเด็กเขียน Python ไปแล้วกว่า 1,000 คน'));
  box.append(block('ผลงานเข้ารอบ NSC','Hamster Hub ระบุว่าผลงานของน้อง ๆ เข้ารอบชิงชนะเลิศ NSC รวม 12 ผลงาน'));
  box.append(block('Thailand Game Show','RE//SLASH ของน้องดินสอปรากฏในรายการ TGGS 2026 Top 12 บนเว็บไซต์ Hamster Hub'));
  const grid=el('div','panel-projects');
  projects.forEach((p,k)=>{const b=el('button','panel-project');const im=el('img');im.src='assets/'+p[1];im.alt='';b.append(im,el('b','',p[0]+' ↗'));b.onclick=()=>open(1,k);grid.append(b)});box.append(grid);
  box.append(link('ดูข้อมูลรุ่นพี่และกิจกรรม','https://www.hamsterhub.co/'),link('สำรวจ Hamster Nest ทั้งหมด','https://www.hamsterhub.co/nest'));
 }else if(i===1){
  const p=projects[project],im=el('img','panel-cover');im.src='assets/'+p[1];im.alt=p[0];box.append(im);
  box.append(block('เกี่ยวกับผลงาน',project===0?'RE//SLASH โดยน้องดินสอ อยู่ในรายการ TGGS 2026 Top 12 ที่ Hamster Hub นำเสนอ':'ผลงาน '+p[0]+' ปรากฏในชุด Ham’s Projects บนเว็บไซต์ Hamster Hub'));
  box.append(link('ดูข้อมูลจาก Hamster Hub','https://www.hamsterhub.co/'));
  const b=el('button','detail-back','← กลับรายการผลงาน');b.onclick=()=>open(1);box.append(b)
 }else{
  box.append(el('p','detail-lead','เลือกช่องทางที่สะดวกเพื่อติดต่อทีม Hamster Hub'));
  const contacts=[['LINE','@smart-school','https://line.me/R/ti/p/%40smart-school'],['Call','090-060-2555','tel:0900602555'],['Instagram','hamsterhub_ig','https://instagram.com/hamsterhub_ig'],['Facebook','Hamster Hub',null]];
  for(const [name,desc,url] of contacts){
   const row=el(url?'a':'div','contact-app');if(url){row.href=url;if(url.startsWith('https:')){row.target='_blank';row.rel='noopener noreferrer'}}
   const ic=el('span','app-icon app-'+name.toLowerCase());ic.innerHTML=icon(name);
   const txt=el('span','app-text');txt.append(el('b','',name==='Call'?'โทรศัพท์':name),el('small','',desc));
   row.append(ic,txt);if(url)row.append(el('span','app-arrow','↗'));box.append(row)
  }
  box.append(link('ดูช่องทางทางการ','https://www.hamsterhub.co/'))
 }
}
window.HamsterDetails={render};
})();
