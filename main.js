const one = selector => document.querySelector(selector);
const root = document.documentElement;
const lang = one('#language');
const theme = one('#theme');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const bilingual = [...document.querySelectorAll('[data-th]')];
bilingual.forEach(el => el.dataset.en = el.textContent);

const text = (en, th) => root.lang === 'th' ? th : en;
function remember(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Preferences are optional. */ }
}
function sync() {
  const dark = root.dataset.theme === 'dark';
  lang.lang = text('th', 'en');
  lang.setAttribute('aria-label', text('เปลี่ยนเป็นภาษาไทย', 'Switch to English'));
  one('#language span').textContent = text('TH', 'EN');
  one('nav').setAttribute('aria-label', text('Main','เมนูหลัก'));
  theme.setAttribute('aria-label', dark ? text('Use light mode','ใช้โหมดสว่าง') : text('Use dark mode','ใช้โหมดมืด'));
  one('#theme use').setAttribute('href', dark ? '#sun' : '#moon');
  one('#dismiss').setAttribute('aria-label', text('Close','ปิด'));
  one('#replay').setAttribute('aria-label',text('Replay motion','เล่นการเคลื่อนไหวซ้ำ'));
  one('.presets').setAttribute('aria-label',text('Motion curve','รูปแบบการเคลื่อนไหว'));
  one('.stage img').alt = text('An orange O sculpted from 80 twisting slices','ตัว O สีส้มสามมิติประกอบจากแผ่นโค้ง 80 ชิ้น');
  one('#spin').setAttribute('aria-label', text('Drag to rotate or press to spin the O', 'ลากเพื่อหมุน หรือกดปุ่มนี้เพื่อหมุนตัว O'));
  const ocscStage = one('.ocsc-stage');
  if (ocscStage) ocscStage.setAttribute('aria-label', text('View OCSC Prep Studio screenshots', 'ดูภาพหน้าจอ OCSC Prep Studio'));
  for (const el of bilingual) el.textContent = el.dataset[root.lang];
}
try { if(localStorage.language === 'th') root.lang='th'; } catch {}
lang.addEventListener('click', () => {
  root.lang = text('th', 'en');
  remember('language',root.lang);
  sync();
});
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  remember('theme',root.dataset.theme);
  sync();
});
sync();
one('.settings').hidden = false;

// Generate the plotted curve and its playhead from the same timing function.
function motionStudy() {
  const curves = {
    linear: t => t,
    ease: t => 1 - (1 - t) ** 3,
    spring: t => 1 - Math.exp(-6*t) * (Math.cos(15*t) + .4*Math.sin(15*t))
  };
  const marker = one('.playhead');
  const buttons = document.querySelectorAll('[data-curve]');
  let selected = 'spring', frame;
  const y = t => t === 1 ? 60 : (164 - 104*curves[selected](t)).toFixed(2);
  function position(t) {
    marker.setAttribute('cx', 16+448*t);
    marker.setAttribute('cy', y(t));
  }
  function stop() {
    cancelAnimationFrame(frame);
    position(1);
  }
  function play() {
    stop();
    if (reduced.matches) return;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, Math.max(0,(now-start)/1150));
      position(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  function plot() {
    const points = Array.from({length:225}, (_,i) => (16+2*i)+','+y(i/224));
    one('.curve').setAttribute('d','M'+points.join(' '));
    one('.hatching').setAttribute('d',points.filter((_,i)=>i%4===0).map(p=>'M'+p+'V164').join(''));
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.curve === selected));
    for (const note of document.querySelectorAll('[data-note]')) note.hidden = note.dataset.note !== selected;
  }
  for (const button of buttons) button.addEventListener('click',()=>{
    selected = button.dataset.curve;
    plot();
    play();
  });
  one('#replay').addEventListener('click',play);
  reduced.addEventListener('change',stop);
  plot();
  one('.motion-controls').hidden = false;
}
motionStudy();

const projects = {
  ocsc: {
    title: 'OCSC Prep Studio',
    demo: 'https://ocsc-prep-studio.cloud.run',
    folder: 'ocsc',
    ratio: '1280/850',
    imageContext: [' from OCSC Prep Studio', ' จากเว็บแอป OCSC Prep Studio'],
    images: [
      ['dashboard.png', 'Dashboard', 'แดชบอร์ด'],
      ['arena.png', 'Exam arena', 'สนามฝึกสอบ'],
      ['dark.png', 'Dark mode', 'โหมดมืด']
    ],
    stack: 'JavaScript · Node.js · Firebase Auth · Firestore · Cloud Run · Supabase',
    copy: [
      ['OCSC Prep Studio is a Thai-language web app for Thailand’s civil service Part A exam (ก.พ. ภาค ก.). It tracks pass criteria separately across Analytical Thinking, English and six Thai statutes without averaging scores.',
       'OCSC Prep Studio เป็นเว็บแอปเตรียมสอบ ก.พ. ภาค ก. ครบทั้ง 3 วิชา (คิดวิเคราะห์ อังกฤษ และกฎหมาย 6 ฉบับ) โดยคำนวณเกณฑ์ผ่านแยกแต่ละวิชาตามกติกาจริงไม่นำคะแนนมาเฉลี่ยรวม'],
      ['Every question separates true mastery from lucky guesses, explains distractor traps and schedules 1 / 3 / 7-day spaced-repetition drills. Runs offline locally or syncs across devices via Firebase and Cloud Run.',
       'ทุกข้อแยกผลถูกจริงกับเสี่ยงเดา อธิบายรหัสกับดักของช้อยส์หลอก และจัดคิวทวนซ้ำ 1 / 3 / 7 วัน ใช้งานแบบออฟไลน์ในเครื่องหรือซิงก์ข้ามอุปกรณ์ผ่าน Firebase และ Cloud Run ได้']
    ]
  },
  ledger: {
    folder: 'ledger',
    ratio: '1280/850',
    imageContext: [' with sample income and expenses', ' แสดงข้อมูลรายรับและรายจ่ายสมมติ'],
    images: [
      ['overview.png', 'Overview', 'ภาพรวม'],
      ['dark.png', 'Add expense', 'บันทึกรายจ่าย'],
      ['transactions.png', 'Ledger', 'รายการ']
    ],
    stack: 'JavaScript · Node.js · PostgreSQL · Electron · SQLite',
    copy: [
      ['IT Ledger is a Thai-language prototype for tracking an IT department’s income and expenses. The dashboard shows the balance and breaks down spending by category.',
       'IT Ledger เป็นระบบต้นแบบสำหรับบันทึกรายรับและรายจ่ายของแผนก IT หน้าสรุปแสดงยอดคงเหลือและกราฟรายจ่ายแยกตามหมวดหมู่'],
      ['Filter by month, search transactions or export a CSV. These screenshots show the app running locally with 12 fictional entries.',
       'เลือกดูยอดรายเดือน ค้นหารายการ และส่งออกเป็น CSV ได้ ภาพหน้าจอมาจากการรันโปรแกรมในเครื่องด้วยข้อมูลสมมติ 12 รายการ']
    ]
  },
  inpatient: {
    folder: 'reports',
    ratio: '1440/1000',
    imageContext: [' with synthetic ward data',' แสดงข้อมูลหอผู้ป่วยสมมติ'],
    images: [
      ['02-home-dashboard.png', 'Dashboard', 'หน้าหลัก'],
      ['04-reports.png', 'Reports', 'รายงาน'],
      ['05-bed-occupancy.png', 'Occupancy', 'ครองเตียง']
    ],
    stack: 'Next.js · React · FastAPI · PostgreSQL · Docker',
    copy: [
      ['Ward teams record totals for three shifts a day. A reviewer can return a shift for correction before its numbers reach the daily report.',
       'ทีมประจำหอผู้ป่วยบันทึกยอดรวมวันละสามเวร ผู้ตรวจสอบส่งกลับให้แก้ไขได้ก่อนนำตัวเลขไปใช้ในรายงานประจำวัน'],
      ['The Thai interface saves drafts and exports reports to PDF and Excel. All data shown here is synthetic.',
       'หน้าจอภาษาไทยบันทึกแบบร่างและส่งออกรายงานเป็น PDF และ Excel ได้ ข้อมูลในภาพทั้งหมดเป็นข้อมูลสมมติ']
    ]
  },
  handvox: {
    stack: 'Python · OpenCV · MediaPipe · TCN',
    copy: [
      ['HandVox reads 30 frames at a time from a webcam to recognize 17 Thai signs. Users can edit the recognized words, put them together and play the phrase aloud.',
       'HandVox อ่านภาพจากเว็บแคมครั้งละ 30 เฟรม เพื่อรู้จำภาษามือไทย 17 ท่า ผู้ใช้แก้ไขคำที่ได้ เรียงเป็นประโยค แล้วกดฟังเสียงอ่านได้'],
      ['This Windows prototype is for learning and experimentation. For emergencies or critical conversations, use a qualified interpreter.',
       'ต้นแบบบน Windows นี้ใช้เพื่อการเรียนรู้และทดลอง ในเหตุฉุกเฉินหรือการสนทนาที่มีความสำคัญ ควรใช้ล่ามภาษามือที่มีคุณสมบัติเหมาะสม']
    ],
    alt: ['An illustration of the hand landmarks used for tracking','ภาพประกอบจุดติดตามตำแหน่งบนมือ']
  },
  feoc: {
    stack: 'Thai localization · Minecraft 1.21.1 · NeoForge',
    copy: [
      ['A Thai resource pack for the Forbidden Engine of Conquest modpack. The translation lives in a separate pack, so players can switch it on from the game’s resource menu.',
       'ชุดแปลภาษาไทยสำหรับม็อดแพ็ก Forbidden Engine of Conquest แยกคำแปลไว้ใน Resource Pack เพื่อให้ผู้เล่นเลือกเปิดใช้จากเมนูในเกมได้'],
      ['The release page includes the downloadable pack. The voxel landscape above is an original illustration for this project.',
       'ดาวน์โหลดชุดภาษาได้จากหน้าเผยแพร่ ภาพทิวทัศน์แบบว็อกเซลด้านบนเป็นภาพประกอบที่สร้างขึ้นสำหรับผลงานนี้']
    ],
    alt: ['Voxel illustration of a Thai temple beside a river','ภาพประกอบวัดไทยริมแม่น้ำแบบว็อกเซล']
  }
};
const certificates = {
  aucc: {
    image: 'assets/certificates/aucc-2026-yolov11m.webp',
    pdf: 'assets/certificates/aucc-2026-yolov11m.pdf',
    ratio: '1600/1131',
    title: [
      'Innovation Research Presentation Award (Good Level) — AUCC 2026',
      'รางวัลการนำเสนอบทความวิจัยแบบนวัตกรรม ระดับดี (Good) — AUCC2026'
    ],
    meta: [
      '14th Asia Undergraduate Conference on Computing (AUCC 2026) · Feb 4–6, 2026 · Article ID: I-INN-0003',
      'การประชุมวิชาการระดับปริญญาตรีด้านคอมพิวเตอร์ภูมิภาคเอเชีย ครั้งที่ 14 (AUCC2026) · 4–6 กุมภาพันธ์ 2569 · Article ID: I-INN-0003'
    ],
    copy: [
      [
        'Awarded Good Level for the innovation research paper "Applying YOLOv11m for Real-Time Rice Leaf Disease Detection" (Article ID: I-INN-0003) presented at the 14th Asia Undergraduate Conference on Computing (AUCC 2026), Rambhai Barni Rajabhat University, February 4–6, 2026.',
        'รางวัลการนำเสนอบทความวิจัยแบบนวัตกรรม ระดับดี (Good) จากบทความเรื่อง "การประยุกต์ใช้โมเดล YOLOv11m สำหรับการตรวจจับโรคในใบข้าวแบบเรียลไทม์" (Article ID: I-INN-0003) ในการประชุมวิชาการระดับปริญญาตรีด้านคอมพิวเตอร์ภูมิภาคเอเชีย ครั้งที่ 14 ณ มหาวิทยาลัยราชภัฏรำไพพรรณี (4–6 กุมภาพันธ์ 2569)'
      ]
    ],
    alt: [
      'Innovation Research Presentation Award (Good Level) — AUCC 2026 certificate',
      'เกียรติบัตรรางวัลการนำเสนอบทความวิจัยแบบนวัตกรรม ระดับดี (Good) — AUCC2026'
    ]
  },
  aipass: {
    image: 'assets/certificates/aipass-gemini-enterprise.webp',
    pdf: 'assets/certificates/aipass-gemini-enterprise.pdf',
    ratio: '1600/1131',
    title: [
      'TH Ai PASSPORT — AiPASS & Gemini Enterprise Qualification',
      'TH Ai PASSPORT — ผ่านการเรียนรู้ระบบ AiPASS พร้อมรับสิทธิ์ Gemini Enterprise'
    ],
    meta: [
      'Office of the National Digital Economy and Society Commission (BDE) · Nov 6, 2026',
      'สำนักงานคณะกรรมการดิจิทัลเพื่อเศรษฐกิจและสังคมแห่งชาติ (BDE) · 6 พฤศจิกายน 2569'
    ],
    copy: [
      [
        'Completed learning and score accumulation through the TH Ai PASSPORT AiPASS system and qualified for Gemini Enterprise access, issued by the Office of the National Digital Economy and Society Commission (BDE) on November 6, 2026.',
        'ผ่านการเรียนรู้และสะสมคะแนนผ่านระบบ AiPASS ภายใต้โครงการ TH Ai PASSPORT พร้อมรับสิทธิ์การใช้งาน Gemini Enterprise ออกให้โดยสำนักงานคณะกรรมการดิจิทัลเพื่อเศรษฐกิจและสังคมแห่งชาติ (BDE) ณ วันที่ 6 พฤศจิกายน 2569'
      ]
    ],
    alt: [
      'TH Ai PASSPORT — AiPASS and Gemini Enterprise Qualification certificate',
      'ประกาศนียบัตร TH Ai PASSPORT — ผ่านการเรียนรู้ระบบ AiPASS พร้อมรับสิทธิ์ Gemini Enterprise'
    ]
  },
  fundamentals: {
    image: 'assets/certificates/thai-passport-ai-fundamentals.webp',
    pdf: 'assets/certificates/thai-passport-ai-fundamentals.pdf',
    ratio: '1600/1200',
    title: [
      'AI Fundamentals: Opening the World of AI to Life and Work (TH Ai PASSPORT)',
      'พื้นฐาน AI: เปิดโลก AI สู่โอกาสใหม่ในชีวิตและงาน (TH Ai PASSPORT)'
    ],
    meta: [
      'Office of the National Digital Economy and Society Commission (BDE) · Sep 6, 2026',
      'สำนักงานคณะกรรมการดิจิทัลเพื่อเศรษฐกิจและสังคมแห่งชาติ (BDE) · 6 กันยายน 2569'
    ],
    copy: [
      [
        'Completed the online training course "AI Fundamentals: Opening the World of AI to Life and Work" under the TH Ai PASSPORT program, issued by the Office of the National Digital Economy and Society Commission (BDE) on September 6, 2026.',
        'ผ่านการอบรมด้วยระบบการเรียนออนไลน์ในบทเรียน "พื้นฐาน AI: เปิดโลก AI สู่โอกาสใหม่ในชีวิตและงาน" ภายใต้โครงการ TH Ai PASSPORT โดยสำนักงานคณะกรรมการดิจิทัลเพื่อเศรษฐกิจและสังคมแห่งชาติ (BDE) ณ วันที่ 6 กันยายน 2569'
      ]
    ],
    alt: [
      'AI Fundamentals: Opening the World of AI to Life and Work (TH Ai PASSPORT) certificate',
      'ประกาศนียบัตร พื้นฐาน AI: เปิดโลก AI สู่โอกาสใหม่ในชีวิตและงาน (TH Ai PASSPORT)'
    ]
  }
};
const modal = one('#case');
const viewer = one('#case-image');
const choices = one('#choices');
function showProject(link) {
  const key = link.dataset.project;
  const entry = projects[key];
  const caseName = one('#case-name');
  caseName.lang = 'en';
  caseName.textContent = entry.title || link.querySelector('h3').textContent;
  one('#story').replaceChildren(...entry.copy.map(pair=>{
    const p=document.createElement('p');
    p.textContent=text(...pair);
    return p;
  }));
  const stack = one('#stack');
  stack.lang = 'en';
  stack.textContent = entry.stack;
  const source = one('#source');
  source.hidden = false;
  source.href = link.href;
  one('#cert-pdf').hidden = true;
  one('#cert-image').hidden = true;
  const demo = one('#demo');
  demo.hidden = !entry.demo;
  if (entry.demo) demo.href = entry.demo;
  one('#release').hidden = key !== 'feoc';
  choices.replaceChildren();
  one('#screenshots').hidden = !entry.images;
  if (entry.images) {
    viewer.style.aspectRatio=entry.ratio;
    for (const [filename,en,th] of entry.images) {
      const button = document.createElement('button');
      button.textContent=text(en,th);
      button.addEventListener('click',()=>{
        for (const el of choices.children) el.setAttribute('aria-pressed',String(el===button));
        viewer.src='assets/'+entry.folder+'/'+filename;
        viewer.alt=button.textContent+text(...entry.imageContext);
        one('#full-size').href=viewer.src;
      });
      choices.append(button);
    }
    choices.firstElementChild.click();
  } else {
    viewer.style.aspectRatio='1200/780';
    viewer.src=link.querySelector('img').src;
    viewer.alt=text(...entry.alt);
  }
  modal.showModal();
  modal.scrollTop = 0;
}
function showCertificate(link) {
  const entry = certificates[link.dataset.cert];
  const caseName = one('#case-name');
  caseName.lang = root.lang;
  caseName.textContent = text(...entry.title);
  viewer.style.aspectRatio = entry.ratio;
  viewer.src = entry.image;
  viewer.alt = text(...entry.alt);
  choices.replaceChildren();
  one('#screenshots').hidden = true;
  one('#story').replaceChildren(...entry.copy.map(pair => {
    const p = document.createElement('p');
    p.textContent = text(...pair);
    return p;
  }));
  const stack = one('#stack');
  stack.lang = root.lang;
  stack.textContent = text(...entry.meta);
  one('#source').hidden = true;
  one('#demo').hidden = true;
  one('#release').hidden = true;
  const certPdf = one('#cert-pdf');
  certPdf.hidden = false;
  certPdf.href = entry.pdf;
  const certImage = one('#cert-image');
  certImage.hidden = false;
  certImage.href = entry.image;
  modal.showModal();
  modal.scrollTop = 0;
}
if (typeof modal.showModal === 'function') {
  document.querySelectorAll('[data-project]').forEach(link=>{
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
      e.preventDefault();
      showProject(link);
    });
  });
  document.querySelectorAll('[data-cert]').forEach(link=>{
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
      e.preventDefault();
      showCertificate(link);
    });
  });
}
one('#dismiss').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{
  const {left,top,right,bottom}=modal.getBoundingClientRect();
  if (e.target===modal && (e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)) modal.close();
});

// Keep the still image until the first interaction. No idle animation loop.
function sculpture() {
  const stage=one('.stage'), canvas=stage.querySelector('canvas'), spin=one('#spin');
  let tilt=.75, angle=.6, phase=-.4, drag, frame, draw;
  function render() {
    if (!draw) return;
    draw(tilt,angle,phase);
    stage.classList.add('live');
  }
  function stop() {
    cancelAnimationFrame(frame);
    drag=null;
  }
  function turnBy(delta) {
    stop();
    const from=phase, startAngle=angle, pitch=tilt, start=performance.now();
    function step(now) {
      const k=reduced.matches ? 1 : Math.max(0,Math.min(1,(now-start)/870));
      const t=1-(1-k)**3;
      phase=from+delta*t;
      angle=startAngle+(.6-startAngle)*t+Math.sin(t*Math.PI)*delta*.21;
      tilt=pitch+(.75-pitch)*t+Math.sin(t*Math.PI)*.27;
      render();
      if(k<1) frame=requestAnimationFrame(step);
    }
    step(start);
  }
  function fallback() {
    stop();
    stage.classList.remove('live','enabled');
    spin.hidden=true;
    draw=null;
  }
  canvas.addEventListener('webglcontextlost',fallback);
  try {
    if(!window.WebGL2RenderingContext) return;
    canvas.width=canvas.height=Math.min(1120, Math.ceil(stage.clientWidth*Math.max(1.7,devicePixelRatio)));
    draw=makeRing(canvas);
  } catch { fallback(); }
  if(!draw) return;
  spin.hidden=false;
  stage.classList.add('enabled');
  spin.addEventListener('click',()=>turnBy(Math.PI*.85));
  spin.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      turnBy(e.key==='ArrowLeft'?-.8:.8);
    }
  });
  stage.addEventListener('pointerdown',e=>{
    if(!draw||!e.isPrimary||e.button!==0) return;
    stop();
    stage.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,tilt,angle,phase,at:e.timeStamp,speed:0,last:e.clientX};
  });
  stage.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id) return;
    const scale=5/stage.clientWidth;
    phase=drag.phase+(e.clientX-drag.x)*scale;
    angle=drag.angle-(e.clientX-drag.x)*scale*.46;
    tilt=Math.max(-1.28,Math.min(1.28,drag.tilt+(e.clientY-drag.y)*scale*.56));
    drag.speed=(e.clientX-drag.last)*scale/Math.max(10,e.timeStamp-drag.at);
    drag.at=e.timeStamp;
    drag.last=e.clientX;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(render);
  });
  stage.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id) return;
    const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4;
    const delta=e.timeStamp-drag.at>90 ? 0 : Math.max(-1.3,Math.min(1.3,drag.speed*120));
    stop();
    if(!moved) turnBy(Math.PI*.85);
    else if(!reduced.matches && Math.abs(delta)>.01) turnBy(delta);
    else render();
  });
  stage.addEventListener('pointercancel',stop);
}
sculpture();
