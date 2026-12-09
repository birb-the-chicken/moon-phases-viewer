<file>
/* moon.js */
const canvas = document.getElementById('moonCanvas');
const ctx = canvas.getContext('2d');
const slider = document.getElementById('daySlider');
const labelEl = document.getElementById('phaseLabel');

const R = 100;
const cx = 150;
const cy = 150;

// 8 phase names for quarter steps
const names = ['new', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full', 'waning gibbous', 'last quarter', 'waning crescent'];

function getPhase(d) {
  // d is day offset from today: -14..14
  const p = (d / 14) * 0.5; // fraction of cycle
  return p;
}

function draw(d) {
  ctx.clearRect(0, 0, 300, 300);
  const angle = getPhase(d) * Math.PI * 2;
  // draw dark moon
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI*2);
  ctx.fill();
  
  // draw lit part using a clip and offset circle
  // For a phase at angle t (0=new, 0.5=full), the terminator is a vertical line offset by cos(t*PI) * R? 
  // Standard approach: lit side is a semicircle plus/minus a half-ellipse.
  // Simplified: use two circles. The lit area is the intersection of the moon circle and a circle 
  // offset by 2*R*cos(theta) where theta is the phase angle? 
  
  // Let's use the "two overlapping circles" method.
  // Shift = R * cos(phase * 2 * PI)
  // Actually, for a waxing moon, the light is on the right. 
  
  // Better visual approximation:
  // 1. Draw the full moon (light color)
  // 2. Draw the shadow using a path: A semicircle on the "dark" side, and an ellipse for the terminator.
  
  // Let's try the standard canvas way:
  ctx.save();
  ctx.clearRect(0,0,300,300);
  
  // Background dark circle (shadow base)
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI*2);
  ctx.fill();

  // Lit area
  ctx.fillStyle = '#eee';
  
  // We construct the lit shape manually
  // If d is 0..1 (0=new, 0.5=full, 1=new)
  // Let's map offset -14..14 to 0..1
  const phase = (d + 14) / 28; 
  // 0 = new, 0.5 = full
  
  // Calculate offset of the terminator ellipse semi-axis
  // r = R * cos(2 * PI * phase) 
  // This gives the horizontal position of the terminator.
  
  // Simplified robust method for
