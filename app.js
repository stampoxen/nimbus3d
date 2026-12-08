const grid = document.querySelector("#products");
const template = document.querySelector("#product-template");
const filters = [...document.querySelectorAll("[data-filter]")];
const dialog = document.querySelector("#detail");
const detailImage = document.querySelector("#detail-img");
const thumbs = document.querySelector("#thumbs");
let currentProduct;
let photoIndex = 0;

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
const desktopParallaxQuery = window.matchMedia("(min-width: 48rem)");

function isMotionAllowed() {
  return !reducedMotionQuery.matches && !document.hidden;
}

if ("IntersectionObserver" in window && !reducedMotionQuery.matches) {
  document.documentElement.classList.add("js-motion");
}

/* Módulo reutilizável de invocação e dissipação mágica para produtos e fichas. */
function createMagicInvocation({ stage, dialogEl }) {
  const canvas = stage?.querySelector(".invocation-canvas");
  let phase = "idle";
  let activeTrigger = null;
  let timers = [];
  let rafId = 0;
  let particles = [];
  let ctx = null;

  function clearTimers() {
    timers.forEach(id => clearTimeout(id));
    timers = [];
  }

  function stopCanvas() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    particles = [];
    if (ctx && canvas) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function showStage(modeClass) {
    if (!stage) return;
    stage.hidden = false;
    stage.classList.remove("is-opening", "is-closing");
    void stage.offsetWidth;
    stage.classList.add(modeClass);
    if (typeof stage.showPopover === "function") {
      try {
        if (!stage.matches(":popover-open")) stage.showPopover();
      } catch {}
    }
  }

  function hideStage() {
    if (!stage) return;
    stage.classList.remove("is-opening", "is-closing");
    if (typeof stage.hidePopover === "function") {
      try {
        if (stage.matches(":popover-open")) stage.hidePopover();
      } catch {}
    }
    stage.hidden = true;
    stopCanvas();
  }

  function prepareCanvas() {
    if (!canvas) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function drawStar(c, x, y, r, alpha) {
    const inner = r * 0.28;
    c.save();
    c.translate(x, y);
    c.fillStyle = `rgba(255, 242, 206, ${alpha.toFixed(3)})`;
    c.beginPath();
    c.moveTo(0, -r);
    c.lineTo(inner, -inner);
    c.lineTo(r, 0);
    c.lineTo(inner, inner);
    c.lineTo(0, r);
    c.lineTo(-inner, inner);
    c.lineTo(-r, 0);
    c.lineTo(-inner, -inner);
    c.closePath();
    c.fill();
    c.restore();
  }

  function spawnOpenParticles(originX, originY, targetX, targetY) {
    const mobile = window.innerWidth < 768;
    const wispCount = mobile ? 18 : 34;
    const orbitCount = mobile ? 12 : 22;
    const now = performance.now();
    particles = [];

    for (let i = 0; i < wispCount; i += 1) {
      const angle = (Math.PI * 2 * i) / wispCount + (Math.random() - 0.5) * 0.45;
      const spread = (mobile ? 48 : 88) * (0.4 + Math.random() * 0.7);
      const ctrlX = (originX + targetX) * 0.5 + Math.cos(angle) * spread;
      const ctrlY = (originY + targetY) * 0.5 + Math.sin(angle) * spread - 24;
      const endX = targetX + Math.cos(angle) * (mobile ? 90 : 190) * (0.3 + Math.random() * 0.7);
      const endY = targetY + Math.sin(angle) * (mobile ? 70 : 130) * (0.3 + Math.random() * 0.7);
      particles.push({
        mode: "wisp",
        start: now + i * 5,
        duration: 340 + Math.random() * 200,
        ox: originX + (Math.random() - 0.5) * 32,
        oy: originY + (Math.random() - 0.5) * 32,
        cx: ctrlX,
        cy: ctrlY,
        tx: targetX + (Math.random() - 0.5) * 28,
        ty: targetY + (Math.random() - 0.5) * 24,
        ex: endX,
        ey: endY,
        r: 1.5 + Math.random() * 1.8,
        trail: [],
        star: i % 5 === 0
      });
    }

    for (let i = 0; i < orbitCount; i += 1) {
      const theta = (Math.PI * 2 * i) / orbitCount + Math.random() * 0.3;
      const startDist = (mobile ? 130 : 240) + Math.random() * 90;
      particles.push({
        mode: "orbit",
        start: now + Math.random() * 90,
        duration: 560 + Math.random() * 220,
        cx: targetX,
        cy: targetY,
        theta,
        startDist,
        r: 1.4 + Math.random() * 2.1,
        star: i % 3 === 0
      });
    }
  }

  function spawnCloseParticles(rect) {
    const mobile = window.innerWidth < 768;
    const count = mobile ? 24 : 42;
    const now = performance.now();
    particles = [];

    for (let i = 0; i < count; i += 1) {
      const edge = i % 4;
      let px = rect.left + Math.random() * rect.width;
      let py = rect.top + Math.random() * rect.height;
      if (edge === 0) py = rect.top + Math.random() * 18;
      else if (edge === 1) px = rect.right - Math.random() * 18;
      else if (edge === 2) py = rect.bottom - Math.random() * 18;
      else px = rect.left + Math.random() * 18;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = Math.atan2(py - cy, px - cx) + (Math.random() - 0.5) * 0.5;
      const speed = 42 + Math.random() * 76;
      particles.push({
        mode: "ember",
        start: now + Math.random() * 35,
        duration: 260 + Math.random() * 120,
        x: px,
        y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 16,
        r: 1.8 + Math.random() * 2.2,
        trail: [],
        star: i % 3 === 0
      });
    }
  }

  function stepParticles(now) {
    rafId = 0;
    if (!ctx || phase === "idle" || reducedMotionQuery.matches || document.hidden) {
      stopCanvas();
      return;
    }

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let alive = 0;

    for (const p of particles) {
      const elapsed = now - p.start;
      if (elapsed < 0) {
        alive += 1;
        continue;
      }
      const u = elapsed / p.duration;
      if (u >= 1) continue;
      alive += 1;

      if (p.mode === "wisp") {
        // Primeira parte converge para o centro; parte final dissipa suavemente à volta da janela.
        const split = 0.68;
        let x;
        let y;
        let alpha;
        if (u < split) {
          const t = u / split;
          const ease = 1 - Math.pow(1 - t, 2.2);
          const inv = 1 - ease;
          x = inv * inv * p.ox + 2 * inv * ease * p.cx + ease * ease * p.tx;
          y = inv * inv * p.oy + 2 * inv * ease * p.cy + ease * ease * p.ty;
          alpha = Math.min(1, t * 2.4) * 0.9;
        } else {
          const t = (u - split) / (1 - split);
          const ease = 1 - Math.pow(1 - t, 2);
          x = p.tx + (p.ex - p.tx) * ease;
          y = p.ty + (p.ey - p.ty) * ease;
          alpha = (1 - t) * 0.72;
        }

        p.trail.push([x, y]);
        if (p.trail.length > 5) p.trail.shift();

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0][0], p.trail[0][1]);
          for (let j = 1; j < p.trail.length; j += 1) {
            ctx.lineTo(p.trail[j][0], p.trail[j][1]);
          }
          ctx.strokeStyle = `rgba(222, 194, 141, ${(alpha * 0.45).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, p.r * 0.65);
          ctx.stroke();
        }

        if (p.star) {
          drawStar(ctx, x, y, p.r * 2.1, alpha);
        } else {
          ctx.fillStyle = `rgba(255, 240, 200, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.mode === "orbit") {
        const radius = u < 0.45
          ? p.startDist * (1 - 0.58 * (u / 0.45))
          : p.startDist * (0.42 + 0.72 * ((u - 0.45) / 0.55));
        const angle = p.theta + u * 1.45;
        const x = p.cx + Math.cos(angle) * radius;
        const y = p.cy + Math.sin(angle) * radius * 0.78;
        const alpha = (u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75) * 0.78;

        if (p.star) {
          drawStar(ctx, x, y, p.r * 2.2, alpha);
        } else {
          ctx.fillStyle = `rgba(222, 194, 141, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const x = p.x + p.vx * (elapsed / 1000);
        const y = p.y + p.vy * (elapsed / 1000);
        const alpha = (1 - u) * 0.92;
        p.trail.push([x, y]);
        if (p.trail.length > 4) p.trail.shift();
        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0][0], p.trail[0][1]);
          for (let j = 1; j < p.trail.length; j += 1) {
            ctx.lineTo(p.trail[j][0], p.trail[j][1]);
          }
          ctx.strokeStyle = `rgba(222, 194, 141, ${(alpha * 0.5).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.9, p.r * 0.6);
          ctx.stroke();
        }
        if (p.star) {
          drawStar(ctx, x, y, p.r * 2.2, alpha);
        } else {
          ctx.fillStyle = `rgba(255, 242, 204, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, p.r * (1 - u * 0.3), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (alive > 0) {
      rafId = requestAnimationFrame(stepParticles);
    } else {
      stopCanvas();
    }
  }

  function invoke({ triggerEl, preload, onPresent, onComplete }) {
    if (phase !== "idle") return;
    activeTrigger = triggerEl || document.activeElement;
    preload?.();

    if (reducedMotionQuery.matches || !stage || !prepareCanvas()) {
      dialogEl.classList.remove("has-invocation", "is-materializing", "is-dissipating");
      onPresent();
      onComplete?.();
      return;
    }

    clearTimers();
    phase = "opening";
    if (activeTrigger) activeTrigger.classList.add("is-invoking");

    const specimen = activeTrigger?.querySelector?.(".specimen") || activeTrigger;
    const rect = specimen?.getBoundingClientRect?.();
    const ox = rect && rect.width ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const oy = rect && rect.height ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const tx = window.innerWidth / 2;
    const ty = window.innerHeight / 2;

    showStage("is-opening");
    spawnOpenParticles(ox, oy, tx, ty);
    rafId = requestAnimationFrame(stepParticles);

    timers.push(setTimeout(() => {
      if (phase !== "opening") return;
      if (activeTrigger) activeTrigger.classList.remove("is-invoking");
      dialogEl.classList.remove("is-dissipating");
      dialogEl.classList.add("has-invocation", "is-materializing");
      onPresent();
    }, 210));

    timers.push(setTimeout(() => {
      if (phase !== "opening") return;
      dialogEl.classList.remove("is-materializing", "has-invocation");
      hideStage();
      phase = "idle";
      onComplete?.();
    }, 780));
  }

  function dissipate({ onClose }) {
    if (phase === "closing") return;
    clearTimers();
    if (activeTrigger) activeTrigger.classList.remove("is-invoking");

    const finishClose = () => {
      dialogEl.classList.remove("is-materializing", "has-invocation", "is-dissipating");
      if (dialogEl.open) onClose();
      if (activeTrigger && activeTrigger.isConnected) {
        activeTrigger.focus({ preventScroll: true });
      }
      activeTrigger = null;
    };

    if (reducedMotionQuery.matches || !dialogEl.open || !stage || !prepareCanvas()) {
      hideStage();
      phase = "idle";
      finishClose();
      return;
    }

    phase = "closing";
    const rect = dialogEl.getBoundingClientRect();
    dialogEl.classList.remove("is-materializing", "has-invocation");
    dialogEl.classList.add("is-dissipating");

    showStage("is-closing");
    spawnCloseParticles(rect);
    if (!rafId) rafId = requestAnimationFrame(stepParticles);

    timers.push(setTimeout(() => {
      finishClose();
    }, 270));

    timers.push(setTimeout(() => {
      hideStage();
      phase = "idle";
    }, 360));
  }

  function abort() {
    clearTimers();
    if (activeTrigger) activeTrigger.classList.remove("is-invoking");
    dialogEl.classList.remove("is-materializing", "has-invocation", "is-dissipating");
    hideStage();
    phase = "idle";
  }

  return { invoke, dissipate, abort, isActive: () => phase !== "idle" };
}

const magicInvocation = createMagicInvocation({
  stage: document.querySelector("#invocation-stage"),
  dialogEl: dialog
});

function showPhoto(index, animate = true) {
  const photos = currentProduct.photos;
  photoIndex = (index + photos.length) % photos.length;
  const source = photos[photoIndex];
  if (animate && !reducedMotionQuery.matches) {
    detailImage.classList.remove("is-changing");
    void detailImage.offsetWidth;
    detailImage.classList.add("is-changing");
  }
  detailImage.srcset = source === currentProduct.image && currentProduct.preview
    ? `${currentProduct.preview} 600w, ${source} ${currentProduct.imageWidth}w`
    : "";
  detailImage.src = source;
  document.querySelector("#original-photo").href = source;
  detailImage.alt = `${currentProduct.title} — fotografia ${photoIndex + 1}`;
  document.querySelector("#photo-count").textContent = `${photoIndex + 1} / ${photos.length}`;
  for (const [i, button] of [...thumbs.children].entries()) {
    button.setAttribute("aria-current", String(i === photoIndex));
  }
  const active = thumbs.children[photoIndex];
  if (active.offsetLeft < thumbs.scrollLeft ||
      active.offsetLeft + active.offsetWidth > thumbs.scrollLeft + thumbs.clientWidth) {
    thumbs.scrollLeft = active.offsetLeft - (thumbs.clientWidth - active.offsetWidth) / 2;
  }
}

function openGallery(product, number, triggerEl) {
  magicInvocation.invoke({
    triggerEl,
    preload: () => {
      const preloadImg = new Image();
      preloadImg.src = product.preview || product.photos[0];
    },
    onPresent: () => {
      currentProduct = product;
      document.querySelector("#detail-cat").textContent = `Cap. ${CHAPTER.number} · ${CHAPTER.title} · Peça ${number}`;
      document.querySelector("#detail-title").textContent = product.title;
      document.querySelector("#detail-desc").textContent = product.description;
      document.querySelector("#detail-label").textContent = product.label;
      thumbs.replaceChildren();
      product.photos.forEach((source, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", `Ver fotografia ${i + 1}`);
        const img = document.createElement("img");
        img.src = source.replace(/[^/]+$/, "mini-$&");
        img.alt = "";
        img.loading = "lazy";
        button.append(img);
        button.addEventListener("click", () => showPhoto(i));
        thumbs.append(button);
      });
      dialog.showModal();
      dialog.scrollTop = 0;
      showPhoto(0, false);
      syncMotionLoops();
    }
  });
}

function closeGallery() {
  magicInvocation.dissipate({
    onClose: () => {
      if (dialog.open) dialog.close();
      syncMotionLoops();
    }
  });
}

function attachSpecimenSpotlight(card) {
  if (!finePointerQuery.matches) return;
  const specimen = card.querySelector(".specimen");
  if (!specimen) return;
  specimen.addEventListener("pointermove", event => {
    if (reducedMotionQuery.matches) return;
    const rect = specimen.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    specimen.style.setProperty("--mx", `${x.toFixed(1)}%`);
    specimen.style.setProperty("--my", `${y.toFixed(1)}%`);
  });
}

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 })
  : null;

if (revealObserver) {
  document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));
}

function render(filter, animateCards = false) {
  grid.replaceChildren();
  let visibleIndex = 0;
  PRODUCTS.forEach((product, index) => {
    if (filter !== "all" && product.category !== filter) return;
    const card = template.content.firstElementChild.cloneNode(true);
    const number = String(index + 1).padStart(2, "0");
    card.querySelector("img").src = product.preview || product.image;
    card.querySelector(".specimen-id").textContent = `Fig. ${number}`;
    card.querySelector(".card-category").textContent = filters.find(
      button => button.dataset.filter === product.category
    )?.textContent || product.category;
    card.querySelector("strong").textContent = product.title;
    card.querySelector(".card-label").textContent = product.label;
    if (animateCards && !reducedMotionQuery.matches) {
      card.style.setProperty("--i", String(visibleIndex));
      card.classList.add("card-enter");
    } else if (revealObserver && !reducedMotionQuery.matches) {
      card.style.setProperty("--reveal-delay", `${visibleIndex * 65}ms`);
      card.classList.add("reveal");
      revealObserver.observe(card);
    }
    attachSpecimenSpotlight(card);
    card.addEventListener("click", () => openGallery(product, number, card));
    grid.append(card);
    visibleIndex += 1;
  });
  const count = grid.childElementCount;
  document.querySelector("#result-count").textContent = `${count} ${count === 1 ? "peça" : "peças"}`;
}

filters.forEach(button => button.addEventListener("click", () => {
  filters.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
  render(button.dataset.filter, true);
}));
render("all", false);

document.querySelector("#prev").addEventListener("click", () => showPhoto(photoIndex - 1));
document.querySelector("#next").addEventListener("click", () => showPhoto(photoIndex + 1));
document.querySelector(".close").addEventListener("click", closeGallery);
document.querySelector("#detail-contact").addEventListener("click", closeGallery);
dialog.addEventListener("click", event => {
  if (event.target === dialog) closeGallery();
});
dialog.addEventListener("cancel", event => {
  event.preventDefault();
  closeGallery();
});
dialog.addEventListener("close", syncMotionLoops);
dialog.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPhoto(photoIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
if (CONFIG.instagram) {
  const instagram = document.querySelector("#instagram");
  instagram.href = CONFIG.instagram;
  instagram.target = "_blank";
  instagram.rel = "noopener noreferrer";
  instagram.hidden = false;
  document.querySelector("#contact-note").hidden = true;
}

// Observador de revelação inicializado acima antes da primeira renderização.

/* Progresso editorial, cabeçalho e parallax moderado num único ciclo de scroll. */
const coverSection = document.querySelector(".cover");
const atelierSection = document.querySelector(".atelier");
let scrollFrame = 0;

function updateScrollEffects() {
  scrollFrame = 0;
  const scrollY = window.scrollY || window.pageYOffset || 0;
  document.body.classList.toggle("is-scrolled", scrollY > 24);

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
  document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));

  if (reducedMotionQuery.matches || !desktopParallaxQuery.matches) {
    document.documentElement.style.setProperty("--cover-shift", "0px");
    document.documentElement.style.setProperty("--study-shift", "0px");
    return;
  }

  if (coverSection) {
    const rect = coverSection.getBoundingClientRect();
    if (rect.bottom > -80 && rect.top < window.innerHeight + 80) {
      const ratio = Math.min(1, Math.max(-0.5, -rect.top / Math.max(rect.height, 1)));
      document.documentElement.style.setProperty("--cover-shift", `${(ratio * 18).toFixed(1)}px`);
    }
  }

  if (atelierSection) {
    const rect = atelierSection.getBoundingClientRect();
    if (rect.bottom > -60 && rect.top < window.innerHeight + 60) {
      const centerOffset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      const shift = Math.max(-12, Math.min(12, centerOffset * 18));
      document.documentElement.style.setProperty("--study-shift", `${shift.toFixed(1)}px`);
    }
  }
}

function scheduleScrollEffects() {
  if (!scrollFrame) {
    scrollFrame = requestAnimationFrame(updateScrollEffects);
  }
}

window.addEventListener("scroll", scheduleScrollEffects, { passive: true });
window.addEventListener("resize", scheduleScrollEffects, { passive: true });
updateScrollEffects();

/* Poeira dourada e pequenas estrelas na capa, pausadas fora de ecrã ou em segundo plano. */
const dustCanvas = document.querySelector(".atelier-dust");
let coverVisible = true;
let dustFrame = 0;
let dustLastTime = 0;
let dustState = null;

function createDustParticles(width, height) {
  const mobile = width < 768;
  const moteCount = mobile ? 18 : 34;
  const starCount = mobile ? 5 : 9;
  const particles = [];

  for (let i = 0; i < moteCount; i += 1) {
    particles.push({
      kind: "mote",
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.7,
      vy: 7 + Math.random() * 11,
      driftAmp: 6 + Math.random() * 12,
      driftFreq: 0.4 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.22 + Math.random() * 0.48,
      warm: Math.random() > 0.35
    });
  }

  for (let i = 0; i < starCount; i += 1) {
    particles.push({
      kind: "star",
      x: Math.random() * width,
      y: Math.random() * height,
      r: 3.5 + Math.random() * 3.5,
      vy: 3 + Math.random() * 5,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 1.1 + Math.random() * 1.3,
      alpha: 0.28 + Math.random() * 0.42
    });
  }
  return particles;
}

function setupDustCanvas() {
  if (!dustCanvas || !coverSection) return;
  const rect = coverSection.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width));
  const height = Math.max(1, Math.floor(rect.height));
  if (dustState && dustState.width === width && dustState.height === height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  dustCanvas.width = Math.floor(width * dpr);
  dustCanvas.height = Math.floor(height * dpr);
  const ctx = dustCanvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  dustState = { ctx, width, height, particles: createDustParticles(width, height) };
}

function drawFourPointStar(ctx, x, y, radius, alpha) {
  const inner = radius * 0.26;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = `rgba(255, 240, 200, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.lineTo(inner, -inner);
  ctx.lineTo(radius, 0);
  ctx.lineTo(inner, inner);
  ctx.lineTo(0, radius);
  ctx.lineTo(-inner, inner);
  ctx.lineTo(-radius, 0);
  ctx.lineTo(-inner, -inner);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function stepDust(now) {
  dustFrame = 0;
  if (!isMotionAllowed() || !coverVisible || dialog.open || !dustState) return;
  const dt = dustLastTime ? Math.min(0.05, (now - dustLastTime) / 1000) : 0.016;
  dustLastTime = now;

  const { ctx, width, height, particles } = dustState;
  ctx.clearRect(0, 0, width, height);
  const t = now / 1000;

  for (const p of particles) {
    p.y -= p.vy * dt;
    if (p.y < -14) {
      p.y = height + 12;
      p.x = Math.random() * width;
    }

    if (p.kind === "mote") {
      const x = p.x + Math.sin(t * p.driftFreq + p.phase) * p.driftAmp;
      const pulse = 0.72 + 0.28 * Math.sin(t * 1.6 + p.phase);
      const a = p.alpha * pulse;
      ctx.fillStyle = p.warm
        ? `rgba(222, 194, 141, ${a.toFixed(3)})`
        : `rgba(255, 244, 214, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * p.twinkleSpeed + p.phase));
      drawFourPointStar(ctx, p.x, p.y, p.r * (0.82 + 0.18 * pulse), p.alpha * pulse);
    }
  }

  dustFrame = requestAnimationFrame(stepDust);
}

if (dustCanvas && coverSection) {
  setupDustCanvas();
  window.addEventListener("resize", setupDustCanvas, { passive: true });
  if ("IntersectionObserver" in window) {
    const coverObserver = new IntersectionObserver(entries => {
      coverVisible = entries[0]?.isIntersecting ?? true;
      syncMotionLoops();
    }, { threshold: 0.02 });
    coverObserver.observe(coverSection);
  }
}

/* Rasto mágico discreto do cursor, exclusivo para dispositivos com ponteiro fino. */
let trailCanvas = null;
let trailCtx = null;
let trailSparks = [];
let trailFrame = 0;
let lastTrailTime = 0;
let lastTrailX = -999;
let lastTrailY = -999;

function ensureTrailCanvas() {
  if (trailCanvas || !finePointerQuery.matches || reducedMotionQuery.matches) return;
  trailCanvas = document.createElement("canvas");
  trailCanvas.className = "cursor-trail";
  trailCanvas.setAttribute("aria-hidden", "true");
  document.body.append(trailCanvas);
  trailCtx = trailCanvas.getContext("2d");
  resizeTrailCanvas();
  window.addEventListener("resize", resizeTrailCanvas, { passive: true });
}

function resizeTrailCanvas() {
  if (!trailCanvas || !trailCtx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  trailCanvas.width = Math.floor(window.innerWidth * dpr);
  trailCanvas.height = Math.floor(window.innerHeight * dpr);
  trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function stepTrail() {
  trailFrame = 0;
  if (!trailCtx || !isMotionAllowed() || dialog.open) {
    trailSparks = [];
    if (trailCtx) trailCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    return;
  }

  trailCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const next = [];
  for (const s of trailSparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.life -= 0.036;
    if (s.life <= 0) continue;
    next.push(s);
    const alpha = s.life * 0.55;
    trailCtx.fillStyle = s.brass
      ? `rgba(182, 134, 62, ${alpha.toFixed(3)})`
      : `rgba(232, 204, 146, ${alpha.toFixed(3)})`;
    trailCtx.beginPath();
    trailCtx.arc(s.x, s.y, s.r * (0.45 + 0.55 * s.life), 0, Math.PI * 2);
    trailCtx.fill();
  }
  trailSparks = next;
  if (trailSparks.length > 0) {
    trailFrame = requestAnimationFrame(stepTrail);
  }
}

window.addEventListener("pointermove", event => {
  if (!finePointerQuery.matches || !isMotionAllowed() || dialog.open || event.pointerType !== "mouse") return;
  const now = performance.now();
  const dx = event.clientX - lastTrailX;
  const dy = event.clientY - lastTrailY;
  if (now - lastTrailTime < 26 || dx * dx + dy * dy < 120) return;

  lastTrailTime = now;
  lastTrailX = event.clientX;
  lastTrailY = event.clientY;
  ensureTrailCanvas();
  if (!trailCtx) return;

  trailSparks.push({
    x: event.clientX + (Math.random() - 0.5) * 4,
    y: event.clientY + (Math.random() - 0.5) * 4,
    vx: (Math.random() - 0.5) * 0.45,
    vy: -0.35 - Math.random() * 0.45,
    r: 1.3 + Math.random() * 1.4,
    life: 1,
    brass: Math.random() > 0.55
  });
  if (trailSparks.length > 24) trailSparks.shift();
  if (!trailFrame) trailFrame = requestAnimationFrame(stepTrail);
}, { passive: true });

function syncMotionLoops() {
  if (document.hidden && magicInvocation.isActive()) {
    magicInvocation.abort();
  }
  const paused = !isMotionAllowed() || dialog.open;
  document.body.classList.toggle("page-paused", paused);

  if (reducedMotionQuery.matches) {
    document.documentElement.classList.remove("js-motion");
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("visible"));
  } else if ("IntersectionObserver" in window) {
    document.documentElement.classList.add("js-motion");
  }

  if (!paused && coverVisible && dustState && !dustFrame) {
    dustLastTime = 0;
    dustFrame = requestAnimationFrame(stepDust);
  } else if ((paused || !coverVisible) && dustFrame) {
    cancelAnimationFrame(dustFrame);
    dustFrame = 0;
  }

  if (paused && trailFrame) {
    cancelAnimationFrame(trailFrame);
    trailFrame = 0;
    trailSparks = [];
    if (trailCtx) trailCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
  scheduleScrollEffects();
}

document.addEventListener("visibilitychange", syncMotionLoops);
if (typeof reducedMotionQuery.addEventListener === "function") {
  reducedMotionQuery.addEventListener("change", syncMotionLoops);
}
syncMotionLoops();
