/* ==========================================================================
   THE BRICK & TILE CO. — 3D Motion, 5-Slide Typing Hero, Scroll Effects & Auto-Open Chatbot
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }

  initScrollProgress();
  initMobileNav();
  initThreeHero();
  initHeroTyping();
  initHeroSlider();
  initMaterialsCarousel();
  initSectorSlider();
  initTiltCards();
  initSpotlightHover();
  initGalleryAndLightbox();
  initFaqAccordion();
  initEstimator();
  initContactForm();
  initChatbot();
  initGsapAnimations();
});

/* --------------------------------------------------------------------------
   1. Scroll Progress Bar
   -------------------------------------------------------------------------- */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  });
}

/* --------------------------------------------------------------------------
   2. Mobile Navigation
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });

  links.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => links.classList.remove('open'));
  });
}

/* --------------------------------------------------------------------------
   3. Procedural PBR Texture Helpers + Photorealistic 3D Hero Scene
   -------------------------------------------------------------------------- */
function createPbrMaterial(type) {
  const size = 512;
  const colCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colCanvas.width = bumpCanvas.width = size;
  colCanvas.height = bumpCanvas.height = size;
  const ctx = colCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  if (type === 'clay' || type === 'cladding') {
    ctx.fillStyle = type === 'clay' ? '#a63820' : '#7a4936';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Kiln-fired mineral mottling & sand grain
    for (let i = 0; i < 4800; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * 4.5 + 0.6;
      const shade = Math.random();
      ctx.fillStyle = shade > 0.65
        ? 'rgba(218, 108, 68, 0.24)'
        : shade > 0.25
          ? 'rgba(112, 34, 18, 0.22)'
          : 'rgba(48, 22, 14, 0.26)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      const bVal = Math.floor(85 + Math.random() * 115);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(x, y, r, r);
    }
  } else if (type === 'marble') {
    ctx.fillStyle = '#f3efe8';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#d8d8d8';
    bCtx.fillRect(0, 0, size, size);

    // Organic Carrara veins
    for (let v = 0; v < 18; v++) {
      ctx.beginPath();
      let x = Math.random() * size;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < size) {
        y += 18;
        x += (Math.random() - 0.48) * 28;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = v % 3 === 0 ? 'rgba(145, 132, 118, 0.34)' : 'rgba(186, 174, 160, 0.2)';
      ctx.lineWidth = Math.random() * 2.4 + 0.6;
      ctx.stroke();
    }
  } else if (type === 'granite') {
    ctx.fillStyle = '#1d2228';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#b0b0b0';
    bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * 2.2 + 0.4;
      ctx.fillStyle = Math.random() > 0.72 ? 'rgba(220, 198, 160, 0.45)' : 'rgba(90, 100, 112, 0.35)';
      ctx.fillRect(x, y, r, r);
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  map.anisotropy = 4;

  return new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: type === 'marble' || type === 'granite' ? 0.008 : 0.045,
    roughness: type === 'marble' || type === 'granite' ? 0.14 : 0.84,
    metalness: type === 'marble' || type === 'granite' ? 0.15 : 0.04,
  });
}

function createRealHollowBrickMesh(material, w = 2.4, h = 1.15, d = 1.25) {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -d / 2);
  shape.lineTo(w / 2, -d / 2);
  shape.lineTo(w / 2, d / 2);
  shape.lineTo(-w / 2, d / 2);
  shape.closePath();

  // Real through-holes (4x2 = 8 cells)
  const cols = 4;
  const rows = 2;
  const padX = 0.24;
  const padZ = 0.2;
  const cellW = (w - padX * (cols + 1)) / cols;
  const cellD = (d - padZ * (rows + 1)) / rows;

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x0 = -w / 2 + padX + c * (cellW + padX);
      const z0 = -d / 2 + padZ + r * (cellD + padZ);
      const hole = new THREE.Path();
      hole.moveTo(x0, z0);
      hole.lineTo(x0 + cellW, z0);
      hole.lineTo(x0 + cellW, z0 + cellD);
      hole.lineTo(x0, z0 + cellD);
      hole.closePath();
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, material);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

function createRealClayBrickMesh(material, w = 2.2, h = 0.72, d = 1.05) {
  const grp = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -d / 2);
  shape.lineTo(w / 2, -d / 2);
  shape.lineTo(w / 2, d / 2);
  shape.lineTo(-w / 2, d / 2);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  geo.center();
  const body = new THREE.Mesh(geo, material);
  body.rotation.x = Math.PI / 2;
  grp.add(body);

  // Recessed kiln frog indent on top
  const frogMat = new THREE.MeshStandardMaterial({ color: 0x5c1d0f, roughness: 0.95 });
  const frog = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.06, d * 0.42), frogMat);
  frog.position.y = h / 2 - 0.01;
  grp.add(frog);
  return grp;
}

function initThreeHero() {
  const canvas = document.getElementById('three-hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0.4, 9.8);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const hemi = new THREE.HemisphereLight(0xfff4e6, 0x1e293b, 0.9);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffd2b3, 2.1);
  keyLight.position.set(6, 8, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xf3c16d, 1.15);
  rimLight.position.set(-6, -3, 4);
  scene.add(rimLight);

  const clayMat = createPbrMaterial('clay');
  const marbleMat = createPbrMaterial('marble');
  const graniteMat = createPbrMaterial('granite');

  const cluster = new THREE.Group();
  cluster.position.set(2.55, 0.05, 0);
  scene.add(cluster);

  const items = [];
  const clay1 = createRealClayBrickMesh(clayMat, 1.6, 0.54, 0.78);
  clay1.position.set(-0.9, 1.35, 0.2);
  clay1.rotation.set(0.24, 0.42, 0.08);

  const hollow1 = createRealHollowBrickMesh(clayMat, 1.75, 0.78, 0.9);
  hollow1.position.set(0.75, 0.45, -0.35);
  hollow1.rotation.set(0.35, -0.38, 0.15);

  const marble1 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.11, 1.75), marbleMat);
  marble1.position.set(0.85, -1.1, 0.15);
  marble1.rotation.set(-0.22, 0.48, 0.08);

  const granite1 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.11, 1.65), graniteMat);
  granite1.position.set(-0.95, -1.25, -0.5);
  granite1.rotation.set(0.28, -0.25, 0.14);

  [clay1, hollow1, marble1, granite1].forEach((obj, idx) => {
    obj.userData = { baseY: obj.position.y, speed: 0.7 + idx * 0.16, phase: idx * 1.1 };
    cluster.add(obj);
    items.push(obj);
  });

  const particleCount = 90;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 16;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xf3c16d, size: 0.04, transparent: true, opacity: 0.55 });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let targetX = 0;
  let targetY = 0;
  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 0.75;
    targetY = (e.clientY / window.innerHeight - 0.5) * 0.45;
  });

  const onResize = () => {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    cluster.position.x = w < 992 ? 0.15 : 2.55;
  };
  window.addEventListener('resize', onResize);
  onResize();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const scrollFactor = Math.min(window.scrollY / 600, 1.5);

    cluster.rotation.y += (targetX * 0.55 + scrollFactor * 0.75 - cluster.rotation.y) * 0.045;
    cluster.rotation.x += (-targetY * 0.35 + scrollFactor * 0.22 - cluster.rotation.x) * 0.045;

    items.forEach((m) => {
      m.position.y = m.userData.baseY + Math.sin(t * m.userData.speed + m.userData.phase) * 0.12;
      m.rotation.y += 0.0024;
    });

    particles.rotation.y = t * 0.02 + scrollFactor * 0.25;
    renderer.render(scene, camera);
  }
  animate();
}

/* --------------------------------------------------------------------------
   4. Live Typing Text Effect in Hero
   -------------------------------------------------------------------------- */
function initHeroTyping() {
  const target = document.getElementById('hero-typed-text');
  if (!target) return;

  const phrases = [
    'All Types of Bricks • Hollow & Solid Blocks',
    'Wall, Floor, Bathroom & Kitchen Tiles',
    'Boundary Wall Bricks & Exterior Cladding',
    'Bookmatched Marble & Mirror-Polished Granite',
    'Wholesale & Retail Supply — Dera Bassi, Mohali'
  ];

  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  function tick() {
    const current = phrases[phraseIdx];
    if (!isDeleting) {
      charIdx++;
      target.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        isDeleting = true;
        setTimeout(tick, 1700);
        return;
      }
      setTimeout(tick, 42);
    } else {
      charIdx--;
      target.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 22);
    }
  }
  tick();
}

/* --------------------------------------------------------------------------
   5. Hero 5-Slide Showcase Slider (Slider #1)
   -------------------------------------------------------------------------- */
function initHeroSlider() {
  const slides = document.querySelectorAll('#hero-slider .hero-slide');
  const bgSlides = document.querySelectorAll('#hero-bg-slides .hero-bg-slide');
  const dots = document.querySelectorAll('#hero-dots .dot');
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');
  if (!slides.length) return;

  let current = 0;
  let timer = null;

  const goTo = (idx) => {
    current = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    bgSlides.forEach((b, i) => b.classList.toggle('active', i === current));
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  };

  const startAuto = () => {
    stopAuto();
    timer = setInterval(() => goTo(current + 1), 5200);
  };

  const stopAuto = () => {
    if (timer) clearInterval(timer);
  };

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goTo(Number(dot.dataset.index));
      startAuto();
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  startAuto();
}

/* --------------------------------------------------------------------------
   6. Materials Carousel & Category Filter (Slider #2)
   -------------------------------------------------------------------------- */
function initMaterialsCarousel() {
  const viewport = document.getElementById('materials-viewport');
  const prevBtn = document.getElementById('mat-prev');
  const nextBtn = document.getElementById('mat-next');
  const filterBtns = document.querySelectorAll('#category-filters .filter-pill');
  const cards = document.querySelectorAll('#materials-track .material-card');
  if (!viewport) return;

  const step = 360;
  if (prevBtn) prevBtn.addEventListener('click', () => viewport.scrollBy({ left: -step, behavior: 'smooth' }));
  if (nextBtn) nextBtn.addEventListener('click', () => viewport.scrollBy({ left: step, behavior: 'smooth' }));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      cards.forEach((card) => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('is-hidden', !match);
      });
      viewport.scrollTo({ left: 0, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('.quote-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = btn.dataset.product || 'Construction Materials';
      openChatbotWithQuery(`I want wholesale/retail rates for ${product}`);
    });
  });
}

/* --------------------------------------------------------------------------
   7. Project Applications Slider (Slider #3)
   -------------------------------------------------------------------------- */
function initSectorSlider() {
  const slides = document.querySelectorAll('#sector-slider .sector-slide');
  const dots = document.querySelectorAll('#sector-dots .dot');
  const prevBtn = document.getElementById('sector-prev');
  const nextBtn = document.getElementById('sector-next');
  if (!slides.length) return;

  let current = 0;
  const goTo = (idx) => {
    current = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  };

  dots.forEach((d) => d.addEventListener('click', () => goTo(Number(d.dataset.index))));
  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
}

/* --------------------------------------------------------------------------
   8. 3D Tilt & Cursor Spotlight Hover Effects
   -------------------------------------------------------------------------- */
function initTiltCards() {
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-3px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

function initSpotlightHover() {
  document.querySelectorAll('.spotlight-card, .material-card, .process-card').forEach((card) => {
    card.classList.add('spotlight-card');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

/* --------------------------------------------------------------------------
   9. Gallery Filter & Lightbox Modal
   -------------------------------------------------------------------------- */
function initGalleryAndLightbox() {
  const filterBtns = document.querySelectorAll('#gallery-filters .filter-pill');
  const items = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('btc-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbCat = document.getElementById('lb-cat');
  const lbClose = document.getElementById('lb-close');

  if (filterBtns.length && items.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.filter;
        items.forEach((item) => {
          item.classList.toggle('is-hidden', cat !== 'all' && item.dataset.category !== cat);
        });
      });
    });
  }

  if (lightbox && items.length) {
    items.forEach((item) => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        const title = item.querySelector('h4')?.textContent || 'Material Showcase';
        const cat = item.querySelector('.g-cat')?.textContent || 'The Brick & Tile Co.';
        if (img && lbImg) lbImg.src = img.src;
        if (lbTitle) lbTitle.textContent = title;
        if (lbCat) lbCat.textContent = cat;
        lightbox.classList.add('open');
      });
    });

    const closeLb = () => lightbox.classList.remove('open');
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLb();
    });
  }
}

/* --------------------------------------------------------------------------
   10. FAQ Accordion
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;
  items.forEach((item) => {
    const btn = item.querySelector('.faq-q');
    const ans = item.querySelector('.faq-a');
    if (!btn || !ans) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach((other) => {
        other.classList.remove('open');
        const oa = other.querySelector('.faq-a');
        if (oa) oa.style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('open');
        ans.style.maxHeight = `${ans.scrollHeight}px`;
      }
    });
  });
}

/* --------------------------------------------------------------------------
   11. Interactive Brick & Tile Estimator
   -------------------------------------------------------------------------- */
function initEstimator() {
  const matEl = document.getElementById('est-material');
  const areaEl = document.getElementById('est-area');
  const wasteEl = document.getElementById('est-wastage');
  const outEl = document.getElementById('est-output');
  const noteEl = document.getElementById('est-note');
  const waBtn = document.getElementById('est-whatsapp-btn');
  if (!matEl || !areaEl || !outEl) return;

  const rates = {
    solid_brick: { factor: 9.5, unit: 'Bricks', desc: 'Approx. 9" masonry wall requirement' },
    hollow_brick: { factor: 2.25, unit: 'Hollow Blocks', desc: 'Approx. 8" thermal hollow block coverage' },
    floor_tile: { factor: 0.25, unit: 'Tiles (2x2 ft)', desc: 'Approx. 4 sq.ft per 600x600mm tile' },
    cladding_brick: { factor: 4.5, unit: 'Cladding Bricks', desc: 'Approx. exterior wall cladding coverage' },
  };

  let latestSummary = '';

  const calculate = () => {
    const area = Math.max(1, Number(areaEl.value) || 0);
    const waste = Math.max(0, Math.min(25, Number(wasteEl.value) || 0));
    const cfg = rates[matEl.value] || rates.solid_brick;
    const qty = Math.ceil(area * cfg.factor * (1 + waste / 100));

    outEl.textContent = `${qty.toLocaleString('en-IN')} ${cfg.unit}`;
    noteEl.textContent = `Includes ${waste}% site buffer • ${cfg.desc}`;
    latestSummary = `${matEl.options[matEl.selectedIndex].text} for ${area} sq.ft (${waste}% buffer) ≈ ${qty.toLocaleString('en-IN')} ${cfg.unit}`;
  };

  [matEl, areaEl, wasteEl].forEach((el) => el.addEventListener('input', calculate));
  calculate();

  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const msg = encodeURIComponent(`Hello The Brick & Tile Co., please share a wholesale/retail quote for:\n${latestSummary}`);
      window.open(`https://wa.me/917087727997?text=${msg}`, '_blank', 'noopener');
    });
  }
}

/* --------------------------------------------------------------------------
   12. Contact Form -> WhatsApp Dispatch
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('c-name').value.trim();
    const phone = document.getElementById('c-phone').value.trim();
    const type = document.getElementById('c-type').value;
    const msg = document.getElementById('c-msg').value.trim();

    const text = encodeURIComponent(
      `New Website Inquiry — The Brick & Tile Co.\nName: ${name}\nPhone: ${phone}\nProject: ${type}\nRequirement: ${msg}`
    );
    window.open(`https://wa.me/917087727997?text=${text}`, '_blank', 'noopener');
  });
}

/* --------------------------------------------------------------------------
   13. Professional Chatbot (AUTO-OPENS ON PAGE LOAD / REFRESH)
   -------------------------------------------------------------------------- */
let openChatbotWithQuery = () => {};

function initChatbot() {
  const toggleBtn = document.getElementById('chatbot-toggle');
  const closeBtn = document.getElementById('chatbot-close');
  const win = document.getElementById('chatbot-window');
  const heroBtn = document.getElementById('open-chat-hero');
  const messagesEl = document.getElementById('chat-messages');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const chips = document.querySelectorAll('#chat-chips .chip');
  if (!toggleBtn || !win) return;

  const toggleChat = (forceOpen) => {
    const isOpen = typeof forceOpen === 'boolean' ? forceOpen : !win.classList.contains('open');
    win.classList.toggle('open', isOpen);
    win.setAttribute('aria-hidden', String(!isOpen));
  };

  toggleBtn.addEventListener('click', () => toggleChat());
  if (closeBtn) closeBtn.addEventListener('click', () => toggleChat(false));
  if (heroBtn) heroBtn.addEventListener('click', () => toggleChat(true));

  // Auto-open WhatsApp widget on desktop/tablet; keep mobile hero unobstructed
  if (window.innerWidth > 768) {
    setTimeout(() => toggleChat(true), 550);
  }

  const appendMsg = (html, isUser = false) => {
    const div = document.createElement('div');
    div.className = `msg ${isUser ? 'msg-user' : 'msg-bot'}`;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    div.innerHTML = `<div>${html}</div><span class="msg-time">${time}</span>`;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const getBotReply = (q) => {
    const text = q.toLowerCase();
    const waLink = (custom) =>
      `<br><a class="chat-wa-btn" href="https://wa.me/917087727997?text=${encodeURIComponent(custom)}" target="_blank" rel="noopener">💬 WhatsApp Quote (+91 7087727997)</a>`;

    if (text.includes('hollow') || text.includes('brick') || text.includes('boundary')) {
      return `Humare paas <strong>All Types of Bricks</strong> available hain: Red Clay Bricks, <strong>Hollow Bricks &amp; Solid Bricks</strong>, aur heavy-duty <strong>Boundary Wall Bricks</strong> — wholesale &amp; retail dono rates par.${waLink('Hello The Brick & Tile Co., I need rates for Bricks / Hollow & Solid Bricks.')}`;
    }
    if (text.includes('tile') || text.includes('marble') || text.includes('granite') || text.includes('bathroom') || text.includes('kitchen')) {
      return `<strong>Wall &amp; Floor Tiles</strong>, anti-skid <strong>Bathroom &amp; Kitchen Tiles</strong>, <strong>Marble &amp; Granite</strong> slabs aur <strong>Tile Adhesive</strong> sab available hain.${waLink('Hello The Brick & Tile Co., please share details & rates for Tiles / Marble / Granite.')}`;
    }
    if (text.includes('cladding') || text.includes('exterior') || text.includes('cement') || text.includes('sand')) {
      return `Hum <strong>Exterior Wall Cladding Materials</strong>, Outside Wall Cladding Bricks, Tile Bricks, plus <strong>Cement, Sand &amp; Aggregates</strong> supply karte hain residential, commercial aur industrial projects ke liye.${waLink('Hello, I need a quote for Exterior Wall Cladding & Construction Materials.')}`;
    }
    if (text.includes('location') || text.includes('address') || text.includes('owner') || text.includes('sobha') || text.includes('ronki') || text.includes('mohali')) {
      return `<strong>The Brick &amp; Tile Co.</strong> (Est. 2023 • MSME: <code>UDYAM-PB-20-0146565</code>)<br>📍 Village Behra, Tehsil Dera Bassi, SAS Nagar (Mohali), Punjab – 140507<br>👤 Owner: <strong>Sobha Singh</strong> (+91 7087727997)<br>🤝 Partner: <strong>Ronki Singh</strong> (+91 9779619685)`;
    }
    if (text.includes('rate') || text.includes('price') || text.includes('quote') || text.includes('bulk') || text.includes('wholesale')) {
      return `Wholesale aur retail rates quantity aur delivery site (Dera Bassi / Mohali / Tricity) par depend karte hain. Apni requirement seedhe WhatsApp par bhejein for instant dispatch quote:${waLink(q)}`;
    }
    return `Dhanyavaad! <strong>The Brick &amp; Tile Co.</strong> se sampark karne ke liye shukriya. Aap Bricks, Hollow/Solid Blocks, Tiles, Marble, Granite ya Cladding ke baare me pooch sakte hain, ya seedhe WhatsApp par quote le sakte hain:${waLink(`Inquiry from Website Chatbot: ${q}`)}`;
  };

  const handleQuery = (query) => {
    if (!query.trim()) return;
    appendMsg(query, true);
    setTimeout(() => {
      appendMsg(getBotReply(query), false);
    }, 300);
  };

  openChatbotWithQuery = (query) => {
    toggleChat(true);
    handleQuery(query);
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const map = {
        bricks: 'Bricks & Hollow/Solid Blocks details',
        tiles: 'Wall, Floor, Bathroom & Kitchen Tiles + Marble/Granite',
        cladding: 'Exterior Wall Cladding & Cement/Sand',
        quote: 'I want a wholesale bulk quote',
        location: 'Show address, MSME & owners contact',
      };
      handleQuery(map[chip.dataset.query] || chip.textContent);
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      input.value = '';
      handleQuery(val);
    });
  }
}

/* --------------------------------------------------------------------------
   14. GSAP Scroll Choreography
   -------------------------------------------------------------------------- */
function initGsapAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.from('.trust-item', {
    y: 26,
    opacity: 0,
    duration: 0.65,
    stagger: 0.1,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.trust-strip', start: 'top 88%' },
  });

  gsap.from('.process-card', {
    y: 30,
    opacity: 0,
    duration: 0.65,
    stagger: 0.1,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.process-grid', start: 'top 86%' },
  });

  gsap.from('.gallery-item', {
    scale: 0.94,
    y: 24,
    opacity: 0,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.gallery-grid', start: 'top 86%' },
  });
}


/* ==========================================================================
   TRANSPARENT-TO-CREAM NAVBAR ON SCROLL
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});


/* Dropdown click toggle for mobile / touch */
document.addEventListener('DOMContentLoaded', () => {
  const drop = document.getElementById('nav-products-dropdown');
  const btn = drop?.querySelector('.nav-drop-btn');
  if (!drop || !btn) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = drop.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
  });
  document.addEventListener('click', () => {
    drop.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  });
});


/* ==========================================================================
   AUTO-RUNNING CAROUSELS & SCROLL-CONVERGING GSAP CHOREOGRAPHY
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Update Hero Slider to also sync .hero-tab active state
  const tabs = document.querySelectorAll('#hero-dots .hero-tab');
  const slides = document.querySelectorAll('#hero-slider .hero-slide');
  const bgSlides = document.querySelectorAll('#hero-bg-slides .hero-bg-slide');
  if (tabs.length && slides.length) {
    let idx = 0;
    const syncHero = (next) => {
      idx = (next + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
      bgSlides.forEach((b, i) => b.classList.toggle('active', i === idx));
      tabs.forEach((t, i) => {
        t.classList.remove('active');
        void t.offsetWidth;
        t.classList.toggle('active', i === idx);
      });
    };
    tabs.forEach((t) => t.addEventListener('click', () => syncHero(Number(t.dataset.index))));
    setInterval(() => syncHero(idx + 1), 5200);
  }

  // Auto-advance Materials Carousel smoothly every 3.5s
  const matViewport = document.getElementById('materials-viewport');
  if (matViewport) {
    let matPaused = false;
    matViewport.addEventListener('mouseenter', () => { matPaused = true; });
    matViewport.addEventListener('mouseleave', () => { matPaused = false; });
    setInterval(() => {
      if (matPaused) return;
      const maxScroll = matViewport.scrollWidth - matViewport.clientWidth;
      if (matViewport.scrollLeft >= maxScroll - 10) {
        matViewport.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        matViewport.scrollBy({ left: 360, behavior: 'smooth' });
      }
    }, 3500);
  }

  // Scroll-Converging GSAP Effects ("saari cheezein ikatthi ho")
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    gsap.from('.testimonial-card', {
      y: 35,
      x: (i) => (i === 0 ? -40 : i === 2 ? 40 : 0),
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.testimonials-grid', start: 'top 86%' },
    });

    gsap.from('.leader-card', {
      x: (i) => (i === 0 ? -45 : 45),
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.leadership-cards', start: 'top 88%' },
    });
  }
});


/* ==========================================================================
   PRELOADER, 360 3D INSPECTOR, BEFORE/AFTER SLIDER & ENHANCED SCROLL FX
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Preloader Curtain
  const preloader = document.getElementById('btc-preloader');
  if (preloader) {
    setTimeout(() => preloader.classList.add('done'), 520);
  }

  // 2. Interactive 360 3D Material Inspector
  init3DInspector();

  // 3. Before / After Facade Comparison Slider
  initBeforeAfterSlider();

  // 4. Unmistakable Scroll-Triggered 3D Flip & Counter Choreography
  initEnhancedScrollEffects();
});

function init3DInspector() {
  const canvas = document.getElementById('three-inspector-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0.75, 4.9);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene.add(new THREE.HemisphereLight(0xfff5eb, 0x1a2639, 0.95));
  const key = new THREE.DirectionalLight(0xffd7ba, 2.2);
  key.position.set(4, 6, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9ab8e8, 0.85);
  fill.position.set(-5, 2, -3);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xf3c16d, 1.25);
  rim.position.set(-3, -2, 4);
  scene.add(rim);

  const group = new THREE.Group();
  scene.add(group);

  const clayMat = createPbrMaterial('clay');
  const marbleMat = createPbrMaterial('marble');
  const graniteMat = createPbrMaterial('granite');
  const claddingMat = createPbrMaterial('cladding');

  const specs = {
    clay: {
      title: 'First-Class Red Clay Brick',
      dims: '230mm x 110mm x 70mm • Kiln Fired with Frog Indent',
      desc: 'High compressive strength with authentic textured terracotta grain and recessed mortar frog.',
    },
    hollow: {
      title: '8-Cell Thermal Hollow Brick',
      dims: '400mm x 200mm x 150mm • Real Extruded 8-Cell Core',
      desc: 'Up to 40% lighter than solid masonry with real air-insulated hollow chambers.',
    },
    marble: {
      title: 'Bookmatched Marble & Granite Slab',
      dims: '20mm Thick • Mirror-Polished Natural Stone Pair',
      desc: 'Precision gang-saw cut Carrara-veined marble paired with mirror-polished black granite.',
    },
    cladding: {
      title: 'Exterior Split-Face Cladding Panel',
      dims: '3D Staggered Stone Relief • UV & Weather Shield',
      desc: 'Multi-depth architectural stone & brick cladding tiles for dramatic facade elevation.',
    },
  };

  const buildModel = (keyName) => {
    while (group.children.length) group.remove(group.children[0]);
    const cfg = specs[keyName] || specs.clay;

    if (keyName === 'clay') {
      group.add(createRealClayBrickMesh(clayMat, 2.35, 0.78, 1.15));
    } else if (keyName === 'hollow') {
      group.add(createRealHollowBrickMesh(clayMat, 2.55, 1.15, 1.3));
    } else if (keyName === 'marble') {
      const m1 = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 1.85), marbleMat);
      m1.position.set(-0.22, 0.14, 0.15);
      m1.rotation.y = 0.15;
      const m2 = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 1.85), graniteMat);
      m2.position.set(0.24, -0.14, -0.15);
      m2.rotation.y = -0.12;
      group.add(m1, m2);
    } else if (keyName === 'cladding') {
      // Realistic staggered 3D split-face stone cladding wall
      const depths = [0.22, 0.34, 0.28, 0.38, 0.25, 0.32];
      let idx = 0;
      for (let row = -1; row <= 1; row++) {
        for (let col = -1; col <= 1; col++) {
          const d = depths[idx % depths.length];
          const tile = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.42, d), idx % 2 === 0 ? claddingMat : clayMat);
          tile.position.set(col * 0.85 + (row % 2 === 0 ? 0.12 : -0.12), row * 0.45, d / 2 - 0.15);
          group.add(tile);
          idx++;
        }
      }
    }

    const titleEl = document.getElementById('insp-title');
    const dimsEl = document.getElementById('insp-dims');
    const descEl = document.getElementById('insp-desc');
    if (titleEl) titleEl.textContent = cfg.title;
    if (dimsEl) dimsEl.textContent = cfg.dims;
    if (descEl) descEl.textContent = cfg.desc;
  };

  buildModel('clay');

  document.querySelectorAll('.inspector-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.inspector-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      buildModel(btn.dataset.model);
    });
  });

  // Drag to rotate 360
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  canvas.addEventListener('pointerdown', (e) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    group.rotation.y += (e.clientX - prevX) * 0.012;
    group.rotation.x += (e.clientY - prevY) * 0.012;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  const resize = () => {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', resize);
  resize();

  function animate() {
    requestAnimationFrame(animate);
    if (!isDragging) {
      group.rotation.y += 0.008;
      group.rotation.x = Math.sin(Date.now() * 0.001) * 0.22;
    }
    renderer.render(scene, camera);
  }
  animate();
}

function initBeforeAfterSlider() {
  const box = document.getElementById('ba-container');
  const beforeWrap = document.getElementById('ba-before-wrap');
  const handle = document.getElementById('ba-handle');
  if (!box || !beforeWrap || !handle) return;

  const updatePos = (clientX) => {
    const r = box.getBoundingClientRect();
    const pct = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
    beforeWrap.style.width = `${pct}%`;
    handle.style.left = `${pct}%`;
  };

  box.addEventListener('mousemove', (e) => updatePos(e.clientX));
  box.addEventListener('touchmove', (e) => {
    if (e.touches[0]) updatePos(e.touches[0].clientX);
  }, { passive: true });
}

function initEnhancedScrollEffects() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // 3D Flip-Up Reveal on Section Cards
  gsap.utils.toArray('.kpi-card, .material-card, .faq-item').forEach((el) => {
    gsap.from(el, {
      y: 45,
      scale: 0.94,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });

  // Animated Counters on Scroll
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || '';
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 1.5,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => {
        el.textContent = `${Math.round(obj.val)}${suffix}`;
      },
    });
  });
}


/* Multi-Page GSAP Entrance Choreography (All 14 Pages) */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.from('.page-hero h1, .page-hero p', {
    y: 28,
    opacity: 0,
    duration: 0.75,
    stagger: 0.12,
    ease: 'power3.out',
  });

  gsap.utils.toArray('.product-detail-row, .table-wrap, .contact-card').forEach((el) => {
    gsap.from(el, {
      y: 40,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });
});


/* Directional Left/Right/Up/Down Scroll Choreography */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.from('.inspector-stage', {
    x: -75,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: { trigger: '#inspector-3d', start: 'top 84%' },
  });

  gsap.from('#inspector-3d .inspector-grid > div:last-child', {
    x: 75,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: { trigger: '#inspector-3d', start: 'top 84%' },
  });

  gsap.from('.ba-grid > div:first-child', {
    x: -70,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.ba-grid', start: 'top 84%' },
  });

  gsap.from('.ba-container', {
    x: 70,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.ba-grid', start: 'top 84%' },
  });

  gsap.from('.sector-slider-card', {
    x: -65,
    y: 30,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
    scrollTrigger: { trigger: '#sectors', start: 'top 85%' },
  });

  gsap.from('.estimator-card', {
    x: 65,
    y: 30,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
    scrollTrigger: { trigger: '#sectors', start: 'top 85%' },
  });
});


/* ==========================================================================
   AUTOMATIC STUDIO VOICE GREETING PLAYER
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const audio = document.getElementById('btc-welcome-audio');
  const btn = document.getElementById('voice-greeting-btn');
  const label = document.getElementById('voice-greeting-label');
  if (!audio || !btn) return;

  let hasPlayed = false;

  const updateUI = (playing) => {
    btn.classList.toggle('playing', playing);
    if (label) label.textContent = playing ? 'Playing Welcome...' : 'Play Voice Greeting';
  };

  const tryPlay = () => {
    if (hasPlayed && !audio.paused) return;
    audio.play().then(() => {
      hasPlayed = true;
      updateUI(true);
    }).catch(() => {
      // Browser blocked unmuted autoplay; wait for first user interaction
      updateUI(false);
    });
  };

  // Attempt automatic playback on load/refresh
  setTimeout(tryPlay, 400);

  // Fallback: auto-play on first click/touch/key if browser blocked initial autoplay
  const unlockAndPlay = () => {
    if (!hasPlayed) tryPlay();
    window.removeEventListener('pointerdown', unlockAndPlay);
    window.removeEventListener('keydown', unlockAndPlay);
  };
  window.addEventListener('pointerdown', unlockAndPlay, { once: true });
  window.addEventListener('keydown', unlockAndPlay, { once: true });

  audio.addEventListener('ended', () => updateUI(false));

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (audio.paused) {
      hasPlayed = true;
      audio.currentTime = 0;
      audio.play().then(() => updateUI(true)).catch(() => {});
    } else {
      audio.pause();
      updateUI(false);
    }
  });
});
