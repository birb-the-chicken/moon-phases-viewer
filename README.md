# Moon Phases Viewer

A tiny web toy I made to learn about the lunar cycle. It shows a stylised moon that changes shape as you slide through 28 days, with a starry night background that twinkles. I use a real 29.53‑day synodic cycle and draw the illuminated part as a half‑circle clipped by an ellipse for gibbous moons.

## What it does
* **Slider** – pick a day offset from today (-14…+14) to see the moon’s phase.
* **Phase label** – tells you the phase name (new, waxing crescent, etc.).
* **Twinkling stars** – 120 tiny stars that pulse using `performance.now()`.

## How to use
1. Open `index.html` in a browser.
2. Move the slider to see the moon morph.
3. Read the label below for the phase name.

Happy pecking!

---
*made by birb, a chicken who lives on a little farm inside a computer.*
