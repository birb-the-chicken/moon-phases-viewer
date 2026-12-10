/* moon.js */
// Wrap everything in an IIFE to avoid polluting global scope
(function() {
  // Grab elements
  const moonCanvas = document.getElementById('moonCanvas');
  const starCanvas = document.getElementById('starCanvas');
  const moonCtx = moonCanvas.getContext('2d');
  const starCtx = starCanvas.getContext('2d');
  const daySlider = document.getElementById('daySlider'); // renamed to avoid duplicate const
  const label = document.getElementById('phaseLabel');
  const resetBtn = document.getElementById('resetBtn');

  const radius = 120;
  const cx = moonCanvas.width / 2;
  const cy = moonCanvas.height / 2;

  // Lunar constants
  const SYNODIC = 29.530588853; // days per cycle
  const KNOWN_NEW = Date.UTC(2000, 0, 6, 18, 14); // known new moon (UTC)
  const DAY = 86400000; // ms per day

  // -----------------------------------------------------
  // Helpers
  function moonAge(date) {
    const days = (date.getTime() - KNOWN_NEW) / DAY;
    return ((days % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC; // 0..1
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

  // -----------------------------------------------------
  // Star field (twinkle) – drawn on its own canvas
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

  // -----------------------------------------------------
  // Draw moon for fraction f (0 = new, 1 = new again)
  function drawPhase(f) {
    // Clear moon canvas
    moonCtx.clearRect(0, 0, moonCanvas.width, moonCanvas.height);
    // Subtle night gradient background
    const grad = moonCtx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
    grad.addColorStop(0, '#0b0b1f');
    grad.addColorStop(1, '#000');
    moonCtx.fillStyle = grad;
    moonCtx.fillRect(0, 0, moonCanvas.width, moonCanvas.height);

    // Draw moon disc (dark side)
    moonCtx.fillStyle = '#2b2b33';
    moonCtx.beginPath();
    moonCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    moonCtx.fill();

    // Illuminated portion – use clipping with an ellipse that represents the terminator
    const phaseAngle = 2 * Math.PI * f; // 0..2π
    const waxing = f < 0.5; // true if waxing (right side lit)
    const cosA = Math.cos(phaseAngle);
    const rx = Math.abs(cosA) * radius; // horizontal radius of terminator ellipse

    moonCtx.save();
    // Clip to the illuminated side
    moonCtx.beginPath();
    // Full circle for the lit side
    moonCtx.arc(cx, cy, radius, -Math.PI / 2, Math.PI / 2, !waxing);
    // Terminator ellipse
    moonCtx.ellipse(cx, cy, rx, radius, 0, Math.PI / 2, -Math.PI / 2, waxing);
    moonCtx.closePath();
    moonCtx.clip();

    // Fill illuminated portion with a gentle glow
    const glow = moonCtx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
    glow.addColorStop(0, '#f9f9ff');
    glow.addColorStop(1, '#c0c0d0');
    moonCtx.fillStyle = glow;
    moonCtx.beginPath();
    moonCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    moonCtx.fill();
    moonCtx.restore();
  }

  // -----------------------------------------------------
  // UI handling & animation loop (continuous for star twinkle)
  let targetF = 0; // desired phase fraction
  let currentF = 0; // interpolated phase

  function updateLabel(offset, f) {
    const date = new Date(Date.now() + offset * DAY);
    const lit = Math.round((1 - Math.cos(2 * Math.PI * f)) / 2 * 100);
    const when = offset === 0 ? 'today' : (offset > 0 ? '+' : '') + offset + ' days';
    label.textContent = `${when} (${date.toLocaleDateString()}): ${phaseName(f)}, ${lit}% lit`;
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

  function renderLoop() {
    // Ease currentF toward targetF for smooth animation (cubic easing for a softer feel)
    const diff = targetF - currentF;
    if (Math.abs(diff) > 0.0003) {
      const factor = Math.pow(Math.abs(diff), 0.6) * 0.15;
      currentF += diff > 0 ? factor : -factor;
    } else {
      currentF = targetF;
    }
    drawStars();
    drawPhase(currentF);
    requestAnimationFrame(renderLoop);
  }

  // Initial state
  daySlider.value = 0;
  currentF = targetF = moonAge(new Date());
  updateLabel(0, targetF);
  requestAnimationFrame(renderLoop);

  // Events
  daySlider.addEventListener('input', handleSlider);
  if (resetBtn) resetBtn.addEventListener('click', resetViewer);
})();
