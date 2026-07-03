/**
 * DEEP SEA CITY — Main Entry Point
 * Initializes everything on DOM load
 */

document.addEventListener('DOMContentLoaded', () => {
  // Boot sequence
  console.log('%c🌊 DEEP SEA CITY v1.0 — NEREUS SYSTEMS ONLINE', 'color:#00d4ff;font-size:16px;font-weight:bold;');
  console.log('%c12km beneath the Pacific Ocean. 2287.', 'color:#7ecfff;font-size:12px;');

  // Initialize ocean canvas
  initOceanCanvas();

  // Initialize particle systems
  initParticles();

  // Init game engine (sets up UI listeners)
  GameEngine.init();

  // Listen for horror escalation
  window.addEventListener('horrorLevelChange', (e) => {
    const level = e.detail;
    document.body.setAttribute('data-horror', level);
    if (level >= 3) startGlitchEffect();
    if (level >= 4) startParanoiaEffect();
  });

  // Listen for phase changes
  window.addEventListener('phaseChange', (e) => {
    updateOceanColors(e.detail.name);
  });

  // Animate title on splash
  animateSplashTitle();
});

// ─── OCEAN CANVAS ───────────────────────────────────────────────────────────
function initOceanCanvas() {
  const canvases = document.querySelectorAll('.ocean-canvas');
  canvases.forEach(canvas => {
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth || window.innerWidth;
    canvas.height = canvas.offsetHeight || window.innerHeight;

    const particles = [];
    const PARTICLE_COUNT = 120;

    // Generate bioluminescent particles
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 3 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.2,
        opacity: Math.random(),
        opacityDir: (Math.random() > 0.5 ? 1 : -1) * 0.005,
        hue: Math.random() > 0.7 ? 180 + Math.random() * 40 : 200 + Math.random() * 20, // cyan-teal range
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.03,
      });
    }

    let horrorLevel = 0;
    window.addEventListener('horrorLevelChange', e => { horrorLevel = e.detail; });

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      if (horrorLevel >= 3) {
        grad.addColorStop(0, 'rgba(5,0,20,1)');
        grad.addColorStop(0.5, 'rgba(10,0,30,1)');
        grad.addColorStop(1, 'rgba(20,0,40,1)');
      } else {
        grad.addColorStop(0, 'rgba(2,8,20,1)');
        grad.addColorStop(0.5, 'rgba(3,12,28,1)');
        grad.addColorStop(1, 'rgba(0,5,15,1)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw particles
      particles.forEach(p => {
        p.pulse += p.pulseSpeed;
        p.opacity += p.opacityDir;
        if (p.opacity > 0.9 || p.opacity < 0.05) p.opacityDir *= -1;
        p.x += p.speedX;
        p.y += p.speedY;

        // Wrap
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        const pulseFactor = Math.sin(p.pulse) * 0.5 + 0.5;
        const baseSize = p.size * (1 + pulseFactor * 0.5);

        // Horror mode shifts to purple
        let hue = p.hue;
        if (horrorLevel >= 2) hue = 260 + Math.random() * 30;
        if (horrorLevel >= 4) hue = 0 + Math.random() * 20; // blood red

        // Glow
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, baseSize * 4);
        grd.addColorStop(0, `hsla(${hue}, 100%, 80%, ${p.opacity * 0.9})`);
        grd.addColorStop(0.4, `hsla(${hue}, 80%, 60%, ${p.opacity * 0.4})`);
        grd.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(p.x, p.y, baseSize * 4, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, baseSize, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue}, 100%, 95%, ${p.opacity})`;
        ctx.fill();
      });

      // Draw light rays from below
      drawLightRays(ctx, canvas, horrorLevel);

      requestAnimationFrame(draw);
    }

    draw();

    // Resize handler
    window.addEventListener('resize', () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    });
  });
}

function drawLightRays(ctx, canvas, horrorLevel) {
  const rayCount = 6;
  const baseY = canvas.height + 100;
  const now = Date.now() / 3000;

  for (let i = 0; i < rayCount; i++) {
    const centerX = canvas.width * ((i + 0.5) / rayCount) + Math.sin(now + i) * 60;
    const angle = (Math.sin(now * 0.3 + i) * 0.15);

    ctx.save();
    ctx.translate(centerX, baseY);
    ctx.rotate(angle);

    const hue = horrorLevel >= 3 ? 270 : 190;
    const rayGrad = ctx.createLinearGradient(0, 0, 0, -canvas.height);
    rayGrad.addColorStop(0, `hsla(${hue}, 90%, 70%, 0.08)`);
    rayGrad.addColorStop(0.5, `hsla(${hue}, 80%, 60%, 0.03)`);
    rayGrad.addColorStop(1, 'transparent');

    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(-80, 0);
    ctx.lineTo(80, 0);
    ctx.lineTo(20, -canvas.height);
    ctx.lineTo(-20, -canvas.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// ─── PARTICLE SYSTEMS ────────────────────────────────────────────────────────
function initParticles() {
  // Floating debris particles in background
  const container = document.getElementById('particle-container');
  if (!container) return;

  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.className = 'bg-particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      animation-delay: ${Math.random() * 8}s;
      animation-duration: ${6 + Math.random() * 10}s;
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      opacity: ${Math.random() * 0.5 + 0.1};
    `;
    container.appendChild(p);
  }
}

// ─── GLITCH EFFECTS ─────────────────────────────────────────────────────────
let glitchInterval = null;

function startGlitchEffect() {
  if (glitchInterval) return;
  glitchInterval = setInterval(() => {
    if (Math.random() > 0.7) {
      document.body.classList.add('glitching');
      setTimeout(() => document.body.classList.remove('glitching'), 150 + Math.random() * 200);
    }
  }, 3000);
}

function startParanoiaEffect() {
  // Occasional screen shake
  setInterval(() => {
    if (Math.random() > 0.85) {
      document.body.classList.add('paranoia');
      setTimeout(() => document.body.classList.remove('paranoia'), 300);
    }
  }, 5000);

  // Random text corruption
  setInterval(() => {
    const els = document.querySelectorAll('.corruptible');
    els.forEach(el => {
      if (Math.random() > 0.8) {
        const original = el.getAttribute('data-original') || el.textContent;
        el.setAttribute('data-original', original);
        el.textContent = corruptText(original, 0.3);
        setTimeout(() => { el.textContent = original; }, 200);
      }
    });
  }, 4000);
}

function corruptText(text, ratio) {
  const chars = '█▓▒░╬╪╫╔╗╚╝║═╠╣╦╩╤╧░▒▓█';
  return text.split('').map(c => {
    if (Math.random() < ratio && c !== ' ') {
      return chars[Math.floor(Math.random() * chars.length)];
    }
    return c;
  }).join('');
}

// ─── OCEAN COLOR UPDATES ──────────────────────────────────────────────────────
function updateOceanColors(phase) {
  const colorMap = {
    dawn: { primary: '185, 80%, 45%', ambient: '0.04' },
    day: { primary: '195, 70%, 50%', ambient: '0.06' },
    dusk: { primary: '25, 60%, 40%', ambient: '0.05' },
    night: { primary: '220, 70%, 30%', ambient: '0.03' },
    deep_night: { primary: '240, 80%, 20%', ambient: '0.02' },
  };
  const colors = colorMap[phase] || colorMap.night;
  document.documentElement.style.setProperty('--ocean-phase-color', colors.primary);
  document.documentElement.style.setProperty('--ocean-ambient', colors.ambient);
}

// ─── SPLASH ANIMATION ─────────────────────────────────────────────────────────
function animateSplashTitle() {
  const title = document.querySelector('.splash-title');
  if (!title) return;

  title.style.opacity = '0';
  title.style.transform = 'translateY(40px)';

  setTimeout(() => {
    title.style.transition = 'opacity 2s ease, transform 2s ease';
    title.style.opacity = '1';
    title.style.transform = 'translateY(0)';
  }, 500);

  // Glitch title occasionally
  setInterval(() => {
    if (Math.random() > 0.85) {
      title.classList.add('title-glitch');
      setTimeout(() => title.classList.remove('title-glitch'), 200);
    }
  }, 3000);
}
