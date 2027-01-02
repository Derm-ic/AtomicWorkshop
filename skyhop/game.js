// The islands: tap one and the player hops there; fetch the gem.
"use strict";
(() => {
  const scene = document.querySelector(".scene");
  // where you can stand on each island: from, to, and how high (in the drawing's own units)
  const LANDS = [[-4, 36, 51], [58, 110, 47], [136, 170, 41], [196, 244, 50]];
  const player = scene.querySelector('use[href="#player"]'), gem = scene.querySelector('use[href="#gem"]');
  const SIZE = 6, calm = matchMedia("(prefers-reduced-motion: reduce)");
  let x = +player.getAttribute("x"), y = +player.getAttribute("y"), gems = 0, run = 0;
  const put = (e, a, b) => { e.setAttribute("x", a); e.setAttribute("y", b); };
  // which part of the drawing can be seen (small screens cut the sides off)
  const seen = () => { const m = scene.getScreenCTM().inverse(), b = scene.getBoundingClientRect(); return [m.a * b.left + m.e + 4, m.a * b.right + m.e - 10]; };
  let at = [0, 0];
  const newGem = () => {
    const [l, r] = seen(), spots = [];
    for (const [a, b, top] of LANDS) for (let s = a; s <= b - SIZE; s += 5) if (s > l && s < r && Math.abs(s - x) > 14) spots.push([s, top - 8]);
    at = spots[Math.floor(Math.random() * spots.length)] || [121, 21]; put(gem, ...at);
  };
  scene.addEventListener("click", e => {
    const m = scene.getScreenCTM().inverse(), to = m.a * e.clientX + m.e - SIZE / 2;
    const land = LANDS.map(l => [Math.max(l[0], Math.min(l[1] - SIZE, to)), l[2] - SIZE - 1]).sort((a, b) => Math.abs(a[0] - to) - Math.abs(b[0] - to))[0];
    const x0 = x, y0 = y, high = 8 + Math.abs(land[0] - x0) / 8, time = calm.matches ? 1 : 260 + Math.abs(land[0] - x0) * 5, start = performance.now(), mine = ++run;
    const step = now => {
      if (mine !== run) return;
      const k = Math.min(1, (now - start) / time);
      x = x0 + (land[0] - x0) * k; y = y0 + (land[1] - y0) * k - high * 4 * k * (1 - k); put(player, x, y);
      if (Math.abs(x - at[0]) < 5 && Math.abs(y - at[1]) < 7) { gems++; document.getElementById("score").textContent = gems + (gems === 1 ? " gem" : " gems"); newGem(); }
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  newGem();
})();
