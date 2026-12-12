"use strict";
(() => {
  const stage = document.querySelector(".orbital");
  const art = stage.querySelector(".orbit-art");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const motion = byId("motion");
  let angle = 0;
  let drag;
  function applyMotion() {
    const preference = safeStore.get("rm.motion");
    const running = preference ? preference === "on" : !reduced.matches;
    document.documentElement.classList.toggle("still", !running);
    motion.textContent = running ? "Pause motion" : "Enable motion";
    if (!running) resetTilt();
  }
  function resetTilt() {
    stage.style.setProperty("--x", "0deg");
    stage.style.setProperty("--y", "0deg");
  }
  motion.onclick = () => {
    safeStore.set("rm.motion", document.documentElement.classList.contains("still") ? "on" : "off");
    applyMotion();
  };
  reduced.addEventListener("change", applyMotion);
  applyMotion();
  stage.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, angle };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("turning");
  });
  stage.addEventListener("pointermove", e => {
    if (drag) {
      angle = drag.angle + (e.clientX - drag.x) * 0.35;
      art.style.setProperty("--turn", angle + "deg");
      return;
    }
    if (e.pointerType === "touch" || document.documentElement.classList.contains("still")) return;
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty("--x", ((e.clientX - rect.left) / rect.width - 0.5) * 16 + "deg");
    stage.style.setProperty("--y", ((e.clientY - rect.top) / rect.height - 0.5) * -16 + "deg");
  });
  stage.addEventListener("lostpointercapture", () => {
    drag = null;
    stage.classList.remove("turning");
  });
  stage.addEventListener("pointerleave", resetTilt);
  const target = byId("audio-open");
  new IntersectionObserver(([entry]) => {
    target.hidden = entry.isIntersecting;
  }).observe(document.querySelector(".mini-player"));
})();
