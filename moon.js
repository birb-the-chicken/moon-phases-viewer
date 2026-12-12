/* moon.js */
(function() {
  const moonCanvas = document.getElementById('moonCanvas');
  const starCanvas = document.getElementById('starCanvas');
  const moonCtx = moonCanvas.getContext('2d');
  const starCtx = starCanvas.getContext('2d');
  const daySlider = document.getElementById('daySlider');
  const label = document.getElementById('phaseLabel');
  const resetBtn = document.getElementById('resetBtn');
  const helpBtn = document.getElementById('helpBtn');
  const helpModal = document.getElementById('helpModal');
  const closeHelpBtn = document.getElementById('closeHelpBtn');

  // Create tooltip element for illumination
  const tooltip = document.createElement('div');
  tooltip.className = 'illum-tooltip';
  tooltip.style.position = 'absolute';
  tooltip.style.display = 'none';
  tooltip.style.background = 'rgba(20, 20, 35, 0.9)';
  tooltip.style.border = '1px solid #77a';
  tooltip.style.padding = '4px 8px';
  tooltip.style.borderRadius = '4px';
  tooltip.style.fontSize = '0.8rem';
  tooltip.style.color = '#fff';
  tooltip.style.zIndex = '10';
  tooltip.style.pointerEvents = 'none';
  document.body.appendChild(tooltip);

  // Ensure label stays on top of star canvas with subtle translucent styling
  if (label) {
    label.style.position = 'relative';
    label.style.zIndex = '5';
    label.style.background = 'rgba(15, 20, 40, 0.75)';
    label.style.border = '1px solid rgba(120, 140, 200, 0.3)';
    label.style.padding = '6px 12px';
    label.style.borderRadius = '6px';
    label.style.cursor = 'help';
    
    label.addEventListener('mouseenter', () => {
      tooltip.textContent = 'Illumination percentage measures how much of the moon\'s visible disk is lit by the Sun.';
      tooltip.style.display = 'block';
      const rect = label.getBoundingClientRect();
      tooltip.style.left = rect.left + 'px';
      tooltip.style.top = (rect.bottom + 6) + 'px';
    });
    label.addEventListener('mouseleave', () => {
      tooltip.style.display = 'none';
    });
  }

  // Help modal controls
  function openHelp() {
    if (helpModal) helpModal.style.display = 'flex';
  }
  function closeHelp() {
    if (helpModal) helpModal.style.display = 'none';
  }
  if (helpBtn) helpBtn.addEventListener('click', openHelp);
  if (closeHelpBtn) closeHelpBtn.addEventListener('click', closeHelp);
  if (helpModal) {
    helpModal.addEventListener('click', (e) => {
      if (e.target === helpModal) closeHelp();
    });
  }

  function resizeStarCanvas() {
    starCanvas.width = window.innerWidth;
    starCanvas.height = window.innerHeight;
  }
  resizeStarCanvas();
  window.addEventListener('resize', resizeStarCanvas);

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
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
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
      starCtx.fillStyle = `rgba(255,255,255,${Math.max(0, Math.min(1, alpha)).toFixed(2)})`;
      starCtx.beginPath();
      starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      starCtx.fill();
    });
  }

  function drawPhase(f) {
    moonCtx.clearRect(0, 0, moonCanvas.width, moonCanvas.height);
    moonCtx.fillStyle = '#06060c';
    moonCtx.fillRect(0, 0, moonCanvas.width, moonCanvas.height);

    moonCtx.fillStyle = '#2b2b33';
    moonCtx.beginPath();
    moonCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    moonCtx.fill();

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

    const glow = moonCtx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
    glow.addColorStop(0, '#f9f9ff');
    glow.addColorStop(1, '#c0c0d0');
    moonCtx.fillStyle = glow;
    moonCtx.beginPath();
    moonCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    moonCtx.fill();
    moonCtx.restore();
  }

  let targetOffset = 0;
  let currentOffset = 0;
  let targetF = 0;
  let currentF = 0;

  function illuminationPercent(f) {
    return ((1 - Math.cos(2 * Math.PI * f)) / 2 * 100);
  }

  function updateLabel(offset, f) {
    const date = new Date(Date.now() + Math.round(offset) * DAY);
    const lit = illuminationPercent(f);
    const litStr = lit.toFixed(1).replace(/\.0$/, '');
    const roundOff = Math.round(offset);
    const when = roundOff === 0 ? 'today' : (roundOff > 0 ? '+' : '') + roundOff + ' days';
    if (label) {
      label.textContent = `${when} (${date.toLocaleDateString()}): ${phaseName(f)}, ${litStr}% lit`;
    }
  }

  function handleSlider() {
    targetOffset = parseFloat(daySlider.value) || 0;
    targetF = moonAge(new Date(Date.now() + targetOffset * DAY));
    updateLabel(targetOffset, targetF);
  }

  let isResetting = false;
  function resetViewer() {
    targetOffset = 0;
    if (daySlider) {
      daySlider.value = 0;
    }
    targetF = moonAge(new Date());
    updateLabel(0, targetF);

    if (moonCanvas && !isResetting) {
      isResetting = true;
      moonCanvas.style.transition = 'opacity 0.25s ease-out';
      moonCanvas.style.opacity = '0.3';
      setTimeout(() => {
        moonCanvas.style.transition = 'opacity 0.35s ease-in';
        moonCanvas.style.opacity = '1';
        setTimeout(() => {
          isResetting = false;
        }, 350);
      }, 250);
    }
  }

  function renderLoop() {
    // Smooth spring/critically damped easing for continuous slider interaction
    const diffF = targetF - currentF;
    if (Math.abs(diffF) > 0.0001) {
      currentF += diffF * 0.14;
    } else {
      currentF = targetF;
    }

    const diffOff = targetOffset - currentOffset;
    if (Math.abs(diffOff) > 0.01) {
      currentOffset += diffOff * 0.14;
    } else {
      currentOffset = targetOffset;
    }

    drawStars();
    drawPhase(currentF);
    requestAnimationFrame(renderLoop);
  }

  if (daySlider) {
    daySlider.min = -15;
    daySlider.max = 15;
    daySlider.step = 1;
    daySlider.value = 0;
  }

  currentF = targetF = moonAge(new Date());
  targetOffset = currentOffset = 0;
  updateLabel(0, targetF);
  requestAnimationFrame(renderLoop);

  if (daySlider) daySlider.addEventListener('input', handleSlider);
  if (resetBtn) resetBtn.addEventListener('click', resetViewer);
})();
