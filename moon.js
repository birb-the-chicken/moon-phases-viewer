/* moon.js */
// grab elements
const canvas = document.getElementById('moonCanvas');
const ctx = canvas.getContext('2d');
const slider = document.getElementById('daySlider');
const label = document.getElementById('phaseLabel');

const radius = 120;
const cx = canvas.width / 2;
const cy = canvas.height / 2;

// lunar constants
const SYNODIC = 29.530588853; // days per cycle
const KNOWN_NEW = Date.UTC(2000, 0, 6, 18, 14); // known new moon
const DAY = 86400000; // ms per day

// -----------------------------------------------------
// helpers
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
// star field (twinkle)
const STAR_COUNT = 120;
const stars = [];
for (let i = 0; i < STAR_COUNT; i++) {
  stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.5 + 0.5,
    baseAlpha: Math.random() * 0.6 + 0.2,
    phase: Math.random() * Math.PI * 2
  });
}
function drawStars() {
  const time = performance.now() / 1000;
  stars.forEach(s => {
    const alpha = s.baseAlpha + 0.3 * Math.sin(time * 2 + s.phase);
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

// -----------------------------------------------------
// draw moon for fraction f (0 = new, 1 = new again)
function drawPhase(f) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // sky background
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // stars
  drawStars();

  // full moon disc in shadow colour
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // lit part – using ellipse to cut the disc
  const angle = 2 * Math.PI * f; // 0..2π
  const waxing = f < 0.5; // true when right side lit
  const cosA = Math.cos(angle);
  const rx = radius * Math.abs(cosA);

  ctx.fillStyle = '#f0f0f0';
  ctx.beginPath();
  // outer arc – start at top, go half way depending on waxing
  ctx.arc(cx, cy, radius, -Math.PI / 2, Math.PI / 2, !waxing);
  // terminator ellipse – draws the curved edge of illumination
  ctx.ellipse(cx, cy, rx, radius, 0, Math.PI / 2, -Math.PI / 2, waxing);
  ctx.closePath();
  ctx.fill();
}

// -----------------------------------------------------
// UI handling
function show(offset) {
  const date = new Date(Date.now() + offset * DAY);
  const f = moonAge(date);
  const lit = Math.round((1 - Math.cos(2 * Math.PI * f)) / 2 * 100);
  drawPhase(f);
  const when = offset === 0 ? 'today' : (offset > 0 ? '+' : '') + offset + ' days';
  label.textContent = `${when} (${date.toLocaleDateString()}): ${phaseName(f)}, ${lit}% lit`;
}

let animationId = null;
let targetF = 0;
let currentF = 0;
function animate() {
  const diff = targetF - currentF;
  if (Math.abs(diff) < 0.001) {
    currentF = targetF;
    cancelAnimationFrame(animationId);
    animationId = null;
    drawPhase(currentF);
    return;
  }
  currentF += diff * 0.1; // easing factor
  drawPhase(currentF);
  animationId = requestAnimationFrame(animate);
}

function handleSlider() {
  const offset = parseInt(slider.value, 10);
  const date = new Date(Date.now() + offset * DAY);
  targetF = moonAge(date);
  if (!animationId) animationId = requestAnimationFrame(animate);
  const lit = Math.round((1 - Math.cos(2 * Math.PI * targetF)) / 2 * 100);
  const when = offset === 0 ? 'today' : (offset > 0 ? '+' : '') + offset + ' days';
  label.textContent = `${when} (${date.toLocaleDateString()}): ${phaseName(targetF)}, ${lit}% lit`;
}

// initial load
show(0);
slider.addEventListener('input', handleSlider);
