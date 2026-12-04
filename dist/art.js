// Closed copper coil. Geometry is prepared once. Only its projection changes per frame.
(() => {
  const canvas = document.getElementById("field");
  const pause = document.getElementById("motion");
  const rotate = document.getElementById("rotate");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let preference = null;
  try {
    preference = localStorage.getItem("rm.motion");
  } catch {}
  let moving = preference ? preference === "on" : !reduced.matches;
  let angle = -0.38, tilt = -0.27, visible = true, drag = null, frame = 0, last = 0;
  const tau = Math.PI * 2;
  const unit = a => {
    const n = Math.hypot(...a);
    return a.map(v => v/n);
  };
  const cross = (a, b) => [a[1] * b[2]-a[2] * b[1], a[2] * b[0]-a[0] * b[2], a[0] * b[1]-a[1] * b[0]];
  function spine(t) {
    const radius = .68 + .24 * Math.cos(3 * t);
    return [radius * Math.cos(2 * t), radius * Math.sin(2 * t), .40 * Math.sin(3 * t)];
  }
  const rings = Array.from({length:168}, (_, i) => {
    const t = tau * i/168;
    const center = spine(t);
    const ahead = spine(t + .0001);
    const tangent = unit(ahead.map((v, j) => v-center[j]));
    const side = unit(cross(tangent, [0, 0, 1]));
    const up = cross(tangent, side);
    const points = Array.from({length:32}, (_, j) => {
      const u = tau * j/32;
      const width = .17 + .023 * Math.cos(t * 3);
      return center.map((v, k) => v + width * (side[k] * Math.cos(u) + up[k] * Math.sin(u)));
    });
    return {center, points, t};
  });
  function paint() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)){
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const light = document.documentElement.dataset.theme === "light";
    ctx.fillStyle = light?"#bcb7ad":"#43403b";
    for (let x = 15;x < w;x += 23)for (let y = 15;y < h;y += 23){
      ctx.globalAlpha = .43;
      ctx.fillRect(x, y, .85, .85);
    }
    ctx.globalAlpha = 1;
    const sy = Math.sin(angle), cy = Math.cos(angle), sx = Math.sin(tilt), cx = Math.cos(tilt);
    const sz = Math.sin(-.44), cz = Math.cos(-.44);
    const size = Math.min(w * .415, h * .425);
    function project(p) {
      const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy;
      const y = p[1] * cx-z * sx, depth = p[1] * sx + z * cx;
      const perspective = 3.6/(3.6-depth * .33);
      return [w * .51 + (x * cz-y * sz) * size * perspective, h * .48 + (x * sz + y * cz) * size * perspective, depth];
    }
    const sorted = rings.map(r => ({r, p:project(r.center)})).sort((a, b) => a.p[2]-b.p[2]);
    for (const {r, p} of sorted){
      const depth = (p[2] + 1.1)/2.2, sheen = (Math.sin(r.t * 4-angle * 1.1) + 1) * .5;
      const tone = .68 * depth + .32 * sheen;
      ctx.beginPath();
      r.points.forEach((v, i) => {
        const q = project(v);
        if (i === 0)ctx.moveTo(q[0], q[1]);else ctx.lineTo(q[0], q[1]);
      });
      ctx.closePath();
      ctx.fillStyle = 'hsl(' + (13 + tone * 10) + ' 64% ' + (11 + tone * 21) + '%)';
      ctx.fill();
      ctx.lineWidth = Math.max(.85, Math.min(w/500, 1.55));
      ctx.strokeStyle = 'hsl(' + (14 + tone * 12) + ' ' + (74 + tone * 19) + '% ' + (30 + tone * 48) + '%)';
      ctx.stroke();
    }
  }
  function animate(now){
    frame = 0;
    if (!visible || document.hidden || !moving || drag)return;
    if (now-last > 38){
      angle += last?Math.min((now-last) * .000105, .017):0;
      last = now;
      paint();
    }
    frame = requestAnimationFrame(animate);
  }
  function restart(){
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    paint();
    if (visible && !document.hidden && moving && !drag)frame = requestAnimationFrame(animate);
  }
  function controls(){
    pause.setAttribute("aria-label", moving?"Pause animations":"Play animations");
    pause.title = pause.getAttribute("aria-label");
    pause.firstElementChild.dataset.icon = moving?"pause":"play";
    if (window.renderIcons)window.renderIcons(pause);
    document.documentElement.classList.toggle("still", !moving);
    restart();
  }
  pause.addEventListener("click", () => {
    moving = !moving;
    preference = moving?"on":"off";
    try{
      localStorage.setItem("rm.motion", preference)
    } catch{}
    controls();
  });
  rotate.addEventListener("click", () => {
    angle += .5;
    paint();
  });
  canvas.addEventListener("pointerdown", e => {
    drag = {x:e.clientX, y:e.clientY, a:angle, t:tilt};
    canvas.setPointerCapture(e.pointerId);
    restart();
  });
  canvas.addEventListener("pointermove", e => {
    if (!drag)return;
    angle = drag.a + (e.clientX-drag.x) * .009;
    tilt = Math.max(-1, Math.min(1, drag.t + (e.clientY-drag.y) * .006));
    paint();
  });
  canvas.addEventListener("lostpointercapture", () => {
    drag = null;
    restart();
  });
  reduced.addEventListener("change", () => {
    if (!preference){
      moving = !reduced.matches;
      controls();
    }
  });
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    restart();
  }).observe(canvas);
  new ResizeObserver(restart).observe(canvas);
  document.addEventListener("visibilitychange", restart);
  document.addEventListener("palettechange", paint);
  controls();
})();
