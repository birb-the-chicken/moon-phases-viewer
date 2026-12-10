/* moon.js */
(function() {
  const moonCanvas = document.getElementById('moonCanvas');
  const starCanvas = document.getElementById('starCanvas');
  const moonCtx = moonCanvas.getContext('2d');
  const starCtx = starCanvas.getContext('2d');
  const daySlider = document.getElementById('daySlider');
  const label = document.getElementById('phaseLabel');
  const resetBtn = document.getElementById('resetBtn');

  const radius = 120;
  const cx = moonCanvas.width / 2;
  const cy = moonCanvas.height / 2;

  const SYNODIC = 29.530588853;
  const KNOWN_NEW = Date.UTC(2000, 0, 6, 18, 14);
  const DAY = 86400000;

  function moonAge(date) {
    const days = (date.getTime() - KNOWN_NEW) / DAY;
    return ((days % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC;
  }

  function phaseName(f) {
    const d = f * SYNODIC;
    if (d < 1.84) return 'new moon';
    if (d < 5.53) return 'waxing crescent';
    if (d < 9.22) return 'first quarter';
    if (d < 12.91) return 'waxing gibbous';
    if (d < 16.61) return 'full moon';
    if (d < 20.30) return 'waning gibbous';
    if (d < 23.99) return 'last quarter';
    if (d < 27.68) return 'waning crescent';
    return 'new moon';
  }

  const STAR_COUNT = 150;
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * starCanvas.width,
      y: Math.random() * starCanvas.height,
      r: Math.random() * 1.2 + 0.3,
      baseAlpha: Math.random() * 0.5 + 0.2,
      phase: Math.random() * Math.PI * 2
    });
  }

  function drawStars() {
    starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    const t = performance.now() / 1000;
    stars.forEach(s => {
      const alpha = s.baseAlpha + 0.25 * Math.sin(t * 2 + s.phase);
      starCtx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
      starCtx.beginPath();
      starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      starCtx.fill();
    });
  }

  function drawPhase(f) {
    moonCtx.clearRect(0, 0, moonCanvas.width, moonCanvas.height);
    // background gradient (night sky) – already in CSS but keep dark fill
    const grad = moonCtx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
    grad.addColorStop(0, '#0b0b1f');
    grad.addColorStop(1, '#000');
    moonCtx.fillStyle = grad;
    moonCtx.fillRect(0, 0, moonCanvas.width, moonCanvas.height);

    // base moon disc
    moonCtx.fillStyle = '#2b2b33';
    moonCtx.beginPath();
    moonCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    moonCtx.fill();

    // illuminated part
    const phaseAngle = 2 * Math.PI * f;
    const waxing = f < 0.5;
    const cosA = Math.cos(phaseAngle);
    const rx = Math.abs(cosA) * radius;

    moonCtx.save();
    moonCtx.beginPath();
    moonCtx.arc(cx, cy, radius, -Math.PI / 2, Math.PI / 2, !waxing);
    moonCtx.ellipse(cx, cy, rx, radius, 0, Math.PI / 2, -Math.PI / 2, waxing);
    moonCtx.closePath();
    moonCtx.clip();

    // subtle glow for the lit side
    const glow = moonCtx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
    glow.addColorStop(0, '#f9f9ff');
    glow.addColorStop(1, '#c0c0d0');
    moonCtx.fillStyle = glow;
    moonCtx.beginPath();
    moonCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    moonCtx.fill();
    moonCtx.restore();
  }

  let targetF = 0;
  let currentF = 0;

  function illuminationPercent(f) {
    // (1 - cos(phase)) / 2 * 100 gives exact percent lit
    return ((1 - Math.cos(2 * Math.PI * f)) / 2 * 100);
  }

  function updateLabel(offset, f) {
    const date = new Date(Date.now() + offset * DAY);
    const lit = illuminationPercent(f);
    const litStr = lit.toFixed(1).replace(/\.0$/, ''); // drop trailing .0
    const when = offset === 0 ? 'today' : (offset > 0 ? '+' : '') + offset + ' days';
    label.textContent = `${when} (${date.toLocaleDateString()}): ${phaseName(f)}, ${litStr}% lit`;
  }

  function handleSlider() {
    const offset = parseInt(daySlider.value, 10);
    targetF = moonAge(new Date(Date.now() + offset * DAY));
    updateLabel(offset, targetF);
  }

  function resetViewer() {
    daySlider.value = 0;
    handleSlider();
  }

  // easing: easeOutQuad for smoother feel
  function easeOutQuad(t) { return t * (2 - t); }

  function renderLoop() {
    const diff = targetF - currentF;
    if (Math.abs(diff) > 0.0003) {
      // normalized progress step (0‑1) based on distance
      const progress = Math.min(1, Math.abs(diff) * 5); // speed factor
      const eased = easeOutQuad(progress);
      currentF += (diff > 0 ? eased : -eased) * 0.05; // small step
    } else {
      currentF = targetF;
    }
    drawStars();
    drawPhase(currentF);
    requestAnimationFrame(renderLoop);
  }

  // init
  daySlider.value = 0;
  currentF = targetF = moonAge(new Date());
  updateLabel(0, targetF);
  requestAnimationFrame(renderLoop);

  daySlider.addEventListener('input', handleSlider);
  if (resetBtn) resetBtn.addEventListener('click', resetViewer);
})();
