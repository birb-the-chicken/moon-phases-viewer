/* moon.js */
// grab elements
const canvas = document.getElementById('moonCanvas');
const ctx = canvas.getContext('2d');
const slider = document.getElementById('daySlider');

const radius = 120;
const cx = canvas.width / 2;
const cy = canvas.height / 2;

// 28‑day cycle labels
const phaseLabels = [
  'new moon',
  'waxing crescent', 'waxing crescent',
  'first quarter',
  'waxing gibbous', 'waxing gibbous', 'waxing gibbous',
  'full moon',
  'waning gibbous', 'waning gibbous', 'waning gibbous',
  'last quarter',
  'waning crescent', 'waning crescent', 'waning crescent',
  'new moon',
  'waxing crescent', 'waxing crescent',
  'first quarter',
  'waxing gibbous', 'waxing gibbous', 'waxing gibbous',
  'full moon',
  'waning gibbous', 'waning gibbous', 'waning gibbous',
  'last quarter',
  'waning crescent', 'waning crescent', 'waning crescent'
];

// draw a single phase; offset 0..27
function drawPhase(offset) {
  const phase = offset % 28;
  const phaseFrac = phase / 28; // 0..1
  const shift = (phaseFrac - 0.5) * 2 * radius; // -radius..+radius

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // light part
  ctx.fillStyle = '#f0f0f0';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // dark part
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(cx + shift, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // label
  ctx.fillStyle = '#fff';
  ctx.font = '18px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(phaseLabels[phase], cx, cy + radius + 30);
}

// initial
drawPhase(0);

slider.addEventListener('input', () => {
  const val = parseInt(slider.value, 10);
  drawPhase(val + 14); // slider ranges -14..+14
});
