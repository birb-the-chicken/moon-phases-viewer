/* moon.js */
// grab elements
const canvas = document.getElementById('moonCanvas');
const ctx = canvas.getContext('2d');
const slider = document.getElementById('daySlider');
const label = document.getElementById('phaseLabel');

const radius = 120;
const cx = canvas.width / 2;
const cy = canvas.height / 2;

// the real lunar cycle: 29.53 days from new moon to new moon.
// a known new moon: 6 january 2000, 18:14 utc. count from there.
const SYNODIC = 29.530588853;
const KNOWN_NEW = Date.UTC(2000, 0, 6, 18, 14);
const DAY = 86400000;

// how far into the cycle we are on a date: 0 = new, 0.5 = full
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

// draw the moon for a cycle fraction f (0..1), as seen from the northern half of the earth
function drawPhase(f) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // the whole moon, in shadow
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // the lit part: one half of the edge, closed off by the terminator (an ellipse)
  const c = Math.cos(2 * Math.PI * f);
  const waxing = f < 0.5;       // waxing = lit on the right
  const gibbous = c < 0;        // more than half lit
  const rx = radius * Math.abs(c);
  ctx.fillStyle = '#f0f0f0';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI / 2, Math.PI / 2, !waxing);
  ctx.ellipse(cx, cy, rx, radius, 0, Math.PI / 2, -Math.PI / 2, waxing ? !gibbous : gibbous);
  ctx.closePath();
  ctx.fill();
}

function show(offset) {
  const date = new Date(Date.now() + offset * DAY);
  const f = moonAge(date);
  const lit = Math.round((1 - Math.cos(2 * Math.PI * f)) / 2 * 100);
  drawPhase(f);
  const when = offset === 0 ? 'today' : (offset > 0 ? '+' : '') + offset + ' days';
  label.textContent = `${when} (${date.toLocaleDateString()}): ${phaseName(f)}, ${lit}% lit`;
}

// initial: today
show(0);

slider.addEventListener('input', () => {
  show(parseInt(slider.value, 10)); // slider ranges -14..+14 days from today
});
