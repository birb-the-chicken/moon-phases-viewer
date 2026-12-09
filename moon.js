/* moon.js */
// get elements
const canvas = document.getElementById('moonCanvas');
const ctx = canvas.getContext('2d');
const slider = document.getElementById('daySlider');

const radius = 120;
const centerX = canvas.width / 2;
const centerY = canvas.height / 2;

// simple phase names for 0..14
const phaseNames = [
  'new', 'waxing crescent', 'first quarter', 'waxing gibbous',
  'full', 'waning gibbous', 'last quarter', 'waning crescent'
];

function getPhaseName(phase) {
  // 0..1 -> 0..1 mapping
  const idx = Math.round(phase * 7);
  return phaseNames[idx % 8];
}

function drawPhase(offset) {
  // offset 0 = new moon, -14 = waxing, +14 = waning
  const phase = (offset + 14) / 28; // 0..1
  const lightRadius = radius;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // full moon
  ctx.fillStyle = '#f0f0f0';
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fill();

  // dark part
  ctx.fillStyle = '#000';
  ctx.beginPath();
  // shift by phase * PI horizontally
  const shiftX = (phase - 0.5) * 2 * radius;
  ctx.arc(centerX + shiftX, centerY, lightRadius, 0, Math.PI * 2);
  ctx.fill();

  // phase label
  ctx.fillStyle = '#fff';
  ctx.font = '18px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(getPhaseName(phase), centerX, centerY + radius + 30);
}

// initial draw
drawPhase(0);

slider.addEventListener('input', () => {
  const val = parseInt(slider.value, 10);
  drawPhase(val);
});
