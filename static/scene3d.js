/* Interactive Three.js WebGL scenes for Shashank's 3D Portfolio */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function canUseWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

// Smooth drag-to-spin with momentum (works on mouse, trackpad & touch)
function attachDragRotation(canvas, state, onInteract) {
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let activePointerId = null;

  canvas.style.touchAction = 'none';
  canvas.style.userSelect = 'none';
  canvas.style.webkitUserSelect = 'none';

  const onDown = (e) => {
    dragging = true;
    state.dragging = true;
    activePointerId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    state.velX = 0;
    state.velY = 0;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
    onInteract?.();
  };

  const onMove = (e) => {
    if (!dragging) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        state.mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        state.mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        onInteract?.();
      }
      return;
    }
    if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const rotYDelta = dx * 0.011;
    const rotXDelta = dy * 0.008;
    state.targetRotY += rotYDelta;
    state.targetRotX = Math.max(-1.05, Math.min(1.05, state.targetRotX + rotXDelta));
    state.velY = rotYDelta;
    state.velX = rotXDelta;
    onInteract?.();
  };

  const onUp = (e) => {
    if (!dragging) return;
    if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
    dragging = false;
    state.dragging = false;
    try {
      if (activePointerId !== null) canvas.releasePointerCapture(activePointerId);
    } catch {}
    activePointerId = null;
    onInteract?.();
  };

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', () => {
    if (!dragging) {
      state.mouseX = 0;
      state.mouseY = 0;
    }
  });
}

function initAllFallbackScenes() {
  initFallbackCanvas('hero-canvas', 'core');
  initFallbackCanvas('earth-canvas', 'globe');
  initFallbackCanvas('stars-canvas', 'stars');
}

// Interactive 2D fallback (supports drag-to-spin too if WebGL/CDN unavailable)
function initFallbackCanvas(id, mode) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const state = { targetRotX: 0.25, targetRotY: 0.3, rotX: 0.25, rotY: 0.3, velX: 0, velY: 0, mouseX: 0, mouseY: 0, dragging: false };

  // Precompute 3D sphere points for interactive wireframe/dot globe fallback
  const dots = [];
  if (mode === 'core' || mode === 'globe') {
    const count = mode === 'globe' ? 140 : 90;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      dots.push({
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.cos(phi),
        z: Math.sin(phi) * Math.sin(theta),
        color: i % 3 === 0 ? '#00cea8' : i % 3 === 1 ? '#915eff' : '#bf61ff',
      });
    }
  }

  let rafId = null;
  function requestRender() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  if (mode !== 'stars') {
    attachDragRotation(canvas, state, requestRender);
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, rect.width);
    const h = Math.max(240, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    requestRender();
  }

  function render() {
    rafId = null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const cx = w / 2;
    const cy = h / 2;
    ctx.clearRect(0, 0, w, h);

    if (mode === 'stars') {
      for (let i = 0; i < 85; i++) {
        ctx.fillStyle = 'rgba(242,114,200,0.45)';
        ctx.beginPath();
        ctx.arc((i * 97) % w, (i * 53) % h, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (!state.dragging) {
      if (Math.abs(state.velY) > 0.0002 || Math.abs(state.velX) > 0.0002) {
        state.targetRotY += state.velY;
        state.targetRotX = Math.max(-1.05, Math.min(1.05, state.targetRotX + state.velX));
        state.velY *= 0.94;
        state.velX *= 0.94;
      } else if (!reducedMotion) {
        state.targetRotY += 0.004;
      }
    }

    state.rotY += (state.targetRotY - state.rotY) * 0.14;
    state.rotX += (state.targetRotX - state.rotX) * 0.14;

    const radius = Math.min(cx, cy) * 0.62;
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius * 1.25);
    glow.addColorStop(0, 'rgba(145,94,255,0.52)');
    glow.addColorStop(0.55, 'rgba(0,206,168,0.14)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
    ctx.fill();

    // Tilted orbital ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(state.rotY * 0.5) * 0.25 - 0.35);
    ctx.strokeStyle = 'rgba(0,206,168,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.22, radius * 0.34 * Math.max(0.25, Math.abs(Math.cos(state.rotX))), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const cosY = Math.cos(state.rotY);
    const sinY = Math.sin(state.rotY);
    const cosX = Math.cos(state.rotX);
    const sinX = Math.sin(state.rotX);

    dots.forEach((p) => {
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;
      const scale = (z2 + 2.4) / 3.4;
      const px = cx + x1 * radius;
      const py = cy + y2 * radius;
      ctx.globalAlpha = Math.max(0.18, Math.min(0.95, scale));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, py, (mode === 'globe' ? 2.4 : 2.9) * scale, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    const moving =
      state.dragging ||
      Math.abs(state.targetRotY - state.rotY) > 0.001 ||
      Math.abs(state.targetRotX - state.rotX) > 0.001 ||
      Math.abs(state.velY) > 0.0002 ||
      Math.abs(state.velX) > 0.0002 ||
      !reducedMotion;

    if (moving) requestRender();
  }

  resize();
  window.addEventListener('resize', resize);
}

// 1. Hero 3D Interactive Neural Core & Orbiting Tech Rings
function initHeroScene(THREE) {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0.4, 6.2);

  const group = new THREE.Group();
  scene.add(group);

  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const violetLight = new THREE.PointLight(0x915eff, 48, 25);
  violetLight.position.set(4, 3, 4);
  scene.add(violetLight);

  const cyanLight = new THREE.PointLight(0x00cea8, 40, 25);
  cyanLight.position.set(-4, -2.5, 3);
  scene.add(cyanLight);

  const topLight = new THREE.DirectionalLight(0xffffff, 1.15);
  topLight.position.set(0, 6, 4);
  scene.add(topLight);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.18, 1),
    new THREE.MeshStandardMaterial({
      color: 0x20184a,
      emissive: 0x5c2ee8,
      emissiveIntensity: 0.5,
      metalness: 0.72,
      roughness: 0.22,
      flatShading: true,
    })
  );
  group.add(core);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.62, 1),
    new THREE.MeshBasicMaterial({
      color: 0x915eff,
      wireframe: true,
      transparent: true,
      opacity: 0.48,
    })
  );
  group.add(wire);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.025, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0x00cea8, transparent: true, opacity: 0.75 })
  );
  ring1.rotation.x = Math.PI * 0.42;
  ring1.rotation.y = Math.PI * 0.14;
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.62, 0.018, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0xbf61ff, transparent: true, opacity: 0.55 })
  );
  ring2.rotation.x = -Math.PI * 0.34;
  ring2.rotation.z = Math.PI * 0.22;
  group.add(ring2);

  const nodes = [];
  const nodeColors = [0x00cea8, 0x915eff, 0x56ccf2, 0xbf61ff, 0x38ef7d, 0xec008c];
  for (let i = 0; i < 6; i++) {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14 + (i % 2) * 0.04, 0),
      new THREE.MeshStandardMaterial({
        color: nodeColors[i],
        emissive: nodeColors[i],
        emissiveIntensity: 0.55,
        metalness: 0.5,
        roughness: 0.2,
      })
    );
    nodes.push({
      mesh,
      radius: 2.25 + (i % 3) * 0.32,
      speed: 0.45 + i * 0.08,
      angle: (i / 6) * Math.PI * 2,
      yOffset: (i % 2 === 0 ? 1 : -1) * 0.65,
    });
    group.add(mesh);
  }

  const particleCount = 160;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 2.0 + Math.random() * 2.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({ color: 0xc4b5fd, size: 0.042, transparent: true, opacity: 0.85 })
  );
  group.add(particles);

  const state = { targetRotX: 0.18, targetRotY: 0.3, velX: 0, velY: 0, mouseX: 0, mouseY: 0, dragging: false };
  let rafId = null;

  function schedule() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  attachDragRotation(canvas, state, schedule);

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(240, rect.width);
    const h = Math.max(260, rect.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    schedule();
  }
  resize();
  window.addEventListener('resize', resize);

  let time = 0;
  function render() {
    rafId = null;

    if (!state.dragging) {
      if (Math.abs(state.velY) > 0.0002 || Math.abs(state.velX) > 0.0002) {
        state.targetRotY += state.velY;
        state.targetRotX = Math.max(-1.05, Math.min(1.05, state.targetRotX + state.velX));
        state.velY *= 0.94;
        state.velX *= 0.94;
      } else if (!reducedMotion) {
        state.targetRotY += 0.0028;
      }
    }

    if (!reducedMotion) {
      time += 0.01;
      core.rotation.x += 0.003;
      wire.rotation.y -= 0.0025;
      ring1.rotation.z += 0.004;
      ring2.rotation.z -= 0.003;
      particles.rotation.y += 0.0012;
      group.position.y = Math.sin(time * 1.4) * 0.14;
    }

    nodes.forEach((n) => {
      const a = n.angle + time * n.speed;
      n.mesh.position.set(
        Math.cos(a) * n.radius,
        Math.sin(a * 1.3) * n.yOffset,
        Math.sin(a) * n.radius
      );
      if (!reducedMotion) {
        n.mesh.rotation.x += 0.02;
        n.mesh.rotation.y += 0.015;
      }
    });

    const desiredY = state.targetRotY + state.mouseX * 0.22;
    const desiredX = state.targetRotX + state.mouseY * 0.16;
    group.rotation.y += (desiredY - group.rotation.y) * 0.12;
    group.rotation.x += (desiredX - group.rotation.x) * 0.12;
    renderer.render(scene, camera);

    const stillMoving =
      !reducedMotion ||
      state.dragging ||
      Math.abs(desiredY - group.rotation.y) > 0.001 ||
      Math.abs(desiredX - group.rotation.x) > 0.001 ||
      Math.abs(state.velY) > 0.0002 ||
      Math.abs(state.velX) > 0.0002;

    if (stillMoving) schedule();
  }
  schedule();
}

// 2. Contact 3D Interactive Planet / Network Globe
function initEarthScene(THREE) {
  const canvas = document.getElementById('earth-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 5.4);

  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const keyLight = new THREE.DirectionalLight(0x915eff, 2.3);
  keyLight.position.set(4, 3, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x00cea8, 1.9);
  rimLight.position.set(-4, -2, -2);
  scene.add(rimLight);

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0x100d2e,
      emissive: 0x261a5c,
      emissiveIntensity: 0.45,
      metalness: 0.65,
      roughness: 0.35,
    })
  );
  globeGroup.add(sphere);

  const wire = new THREE.Mesh(
    new THREE.SphereGeometry(1.58, 22, 16),
    new THREE.MeshBasicMaterial({
      color: 0x915eff,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    })
  );
  globeGroup.add(wire);

  const ptsCount = 260;
  const ptsPos = new Float32Array(ptsCount * 3);
  for (let i = 0; i < ptsCount; i++) {
    const r = 1.61;
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    ptsPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    ptsPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    ptsPos[i * 3 + 2] = r * Math.cos(phi);
  }
  const ptsGeo = new THREE.BufferGeometry();
  ptsGeo.setAttribute('position', new THREE.BufferAttribute(ptsPos, 3));
  const pts = new THREE.Points(
    ptsGeo,
    new THREE.PointsMaterial({ color: 0x00cea8, size: 0.048, transparent: true, opacity: 0.92 })
  );
  globeGroup.add(pts);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.022, 12, 90),
    new THREE.MeshBasicMaterial({ color: 0xbf61ff, transparent: true, opacity: 0.7 })
  );
  ring.rotation.x = Math.PI * 0.43;
  ring.rotation.y = Math.PI * 0.16;
  globeGroup.add(ring);

  const state = { targetRotX: 0.15, targetRotY: 0, velX: 0, velY: 0, mouseX: 0, mouseY: 0, dragging: false };
  let rafId = null;

  function schedule() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  attachDragRotation(canvas, state, schedule);

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(240, rect.width);
    const h = Math.max(260, rect.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    schedule();
  }
  resize();
  window.addEventListener('resize', resize);

  function render() {
    rafId = null;

    if (!state.dragging) {
      if (Math.abs(state.velY) > 0.0002 || Math.abs(state.velX) > 0.0002) {
        state.targetRotY += state.velY;
        state.targetRotX = Math.max(-1.05, Math.min(1.05, state.targetRotX + state.velX));
        state.velY *= 0.94;
        state.velX *= 0.94;
      } else if (!reducedMotion) {
        state.targetRotY += 0.004;
      }
    }

    if (!reducedMotion) ring.rotation.z += 0.003;

    const desiredY = state.targetRotY + state.mouseX * 0.22;
    const desiredX = state.targetRotX + state.mouseY * 0.14;
    globeGroup.rotation.y += (desiredY - globeGroup.rotation.y) * 0.12;
    globeGroup.rotation.x += (desiredX - globeGroup.rotation.x) * 0.12;
    renderer.render(scene, camera);

    const stillMoving =
      !reducedMotion ||
      state.dragging ||
      Math.abs(desiredY - globeGroup.rotation.y) > 0.001 ||
      Math.abs(desiredX - globeGroup.rotation.x) > 0.001 ||
      Math.abs(state.velY) > 0.0002 ||
      Math.abs(state.velX) > 0.0002;

    if (stillMoving) schedule();
  }
  schedule();
}

// 3. Full-Width Background Starfield Canvas (Contact / Deep Space)
function initStarsScene(THREE) {
  const canvas = document.getElementById('stars-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 1;

  const count = 900;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0xf272c8, size: 0.04, transparent: true, opacity: 0.65 })
  );
  scene.add(stars);

  function resize() {
    const w = window.innerWidth;
    const h = canvas.parentElement.getBoundingClientRect().height || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  resize();
  window.addEventListener('resize', resize);

  function render() {
    if (!reducedMotion) {
      stars.rotation.x -= 0.0005;
      stars.rotation.y -= 0.0008;
      renderer.render(scene, camera);
      requestAnimationFrame(render);
    }
  }
  render();
}

// Load Three.js dynamically as ES module with interactive 2D fallback
if (!canUseWebGL()) {
  initAllFallbackScenes();
} else {
  import(THREE_URL)
    .then((THREE) => {
      try { initHeroScene(THREE); } catch { initFallbackCanvas('hero-canvas', 'core'); }
      try { initEarthScene(THREE); } catch { initFallbackCanvas('earth-canvas', 'globe'); }
      try { initStarsScene(THREE); } catch { initFallbackCanvas('stars-canvas', 'stars'); }
    })
    .catch(() => {
      initAllFallbackScenes();
    });
}
