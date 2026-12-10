const grid = document.querySelector("#products");
const cards = [...document.querySelectorAll("#products .product")];
const filters = [...document.querySelectorAll("[data-filter]")];
const dialog = document.querySelector("#detail");
const detailImage = document.querySelector("#detail-img");
const galleryStage = document.querySelector("#gallery-stage");
const thumbs = document.querySelector("#thumbs");
const customInput = document.querySelector("#custom-text");
const customPreview = document.querySelector("#custom-preview");
const previewSummary = document.querySelector("#preview-summary");
const swatchGroup = document.querySelector("#swatch-group");
const swatchList = document.querySelector("#swatch-list");
const copyOrderBtn = document.querySelector("#copy-order");
const copyLinkBtn = document.querySelector("#copy-link");

let currentProduct = PRODUCTS[0];
let photoIndex = 0;
let selectedColor = "";
let invocationCount = 0;

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
const desktopParallaxQuery = window.matchMedia("(min-width: 48rem)");

function isMotionAllowed() {
  return !reducedMotionQuery.matches && !document.hidden;
}

/* Seleção automática da versão sazonal ou anual do logótipo oficial. */
function applyBrandSeason() {
  const isAnnual = CONFIG.season === "anual";
  const src = isAnnual ? "assets/logo-nimbus.webp" : "assets/logo-nimbus-natal.webp";
  const w = isAnnual ? 428 : 460;
  const h = isAnnual ? 225 : 224;
  document.querySelectorAll("[data-brand-logo]").forEach(img => {
    img.src = src;
    img.width = w;
    img.height = h;
  });
}
applyBrandSeason();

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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function drawStar(c, x, y, r, alpha, lilac = false) {
    const inner = r * 0.27;
    c.save();
    c.translate(x, y);
    c.fillStyle = lilac
      ? `rgba(205, 207, 255, ${alpha.toFixed(3)})`
      : `rgba(255, 244, 200, ${alpha.toFixed(3)})`;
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

  function spawnOpenParticles(originX, originY, targetX, targetY, fast) {
    const mobile = window.innerWidth < 768;
    const wispCount = mobile ? 14 : 28;
    const orbitCount = mobile ? 10 : 18;
    const scaleDur = fast ? 0.72 : 1;
    const now = performance.now();
    particles = [];

    for (let i = 0; i < wispCount; i += 1) {
      const angle = (Math.PI * 2 * i) / wispCount + (Math.random() - 0.5) * 0.45;
      const spread = (mobile ? 44 : 84) * (0.4 + Math.random() * 0.7);
      const ctrlX = (originX + targetX) * 0.5 + Math.cos(angle) * spread;
      const ctrlY = (originY + targetY) * 0.5 + Math.sin(angle) * spread - 22;
      const endX = targetX + Math.cos(angle) * (mobile ? 85 : 180) * (0.35 + Math.random() * 0.65);
      const endY = targetY + Math.sin(angle) * (mobile ? 65 : 125) * (0.35 + Math.random() * 0.65);
      particles.push({
        mode: "wisp",
        start: now + i * 4,
        duration: (320 + Math.random() * 170) * scaleDur,
        ox: originX + (Math.random() - 0.5) * 28,
        oy: originY + (Math.random() - 0.5) * 28,
        cx: ctrlX,
        cy: ctrlY,
        tx: targetX + (Math.random() - 0.5) * 24,
        ty: targetY + (Math.random() - 0.5) * 20,
        ex: endX,
        ey: endY,
        r: 1.5 + Math.random() * 1.7,
        trail: [],
        star: i % 5 === 0,
        lilac: i % 4 === 0
      });
    }

    for (let i = 0; i < orbitCount; i += 1) {
      const theta = (Math.PI * 2 * i) / orbitCount + Math.random() * 0.3;
      const startDist = (mobile ? 120 : 230) + Math.random() * 80;
      particles.push({
        mode: "orbit",
        start: now + Math.random() * 70,
        duration: (500 + Math.random() * 180) * scaleDur,
        cx: targetX,
        cy: targetY,
        theta,
        startDist,
        r: 1.4 + Math.random() * 1.9,
        star: i % 3 === 0,
        lilac: i % 5 === 0
      });
    }
  }

  function spawnCloseParticles(rect) {
    const mobile = window.innerWidth < 768;
    const count = mobile ? 18 : 34;
    const now = performance.now();
    particles = [];

    for (let i = 0; i < count; i += 1) {
      const edge = i % 4;
      let px = rect.left + Math.random() * rect.width;
      let py = rect.top + Math.random() * rect.height;
      if (edge === 0) py = rect.top + Math.random() * 16;
      else if (edge === 1) px = rect.right - Math.random() * 16;
      else if (edge === 2) py = rect.bottom - Math.random() * 16;
      else px = rect.left + Math.random() * 16;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = Math.atan2(py - cy, px - cx) + (Math.random() - 0.5) * 0.5;
      const speed = 42 + Math.random() * 72;
      particles.push({
        mode: "ember",
        start: now + Math.random() * 30,
        duration: 240 + Math.random() * 110,
        x: px,
        y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 15,
        r: 1.7 + Math.random() * 2,
        trail: [],
        star: i % 3 === 0,
        lilac: i % 5 === 0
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
        if (p.trail.length > 4) p.trail.shift();

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0][0], p.trail[0][1]);
          for (let j = 1; j < p.trail.length; j += 1) {
            ctx.lineTo(p.trail[j][0], p.trail[j][1]);
          }
          ctx.strokeStyle = p.lilac
            ? `rgba(205, 207, 255, ${(alpha * 0.45).toFixed(3)})`
            : `rgba(242, 215, 72, ${(alpha * 0.48).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, p.r * 0.65);
          ctx.stroke();
        }

        if (p.star) {
          drawStar(ctx, x, y, p.r * 2.1, alpha, p.lilac);
        } else {
          ctx.fillStyle = p.lilac
            ? `rgba(205, 207, 255, ${alpha.toFixed(3)})`
            : `rgba(242, 215, 72, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.mode === "orbit") {
        const radius = u < 0.45
          ? p.startDist * (1 - 0.58 * (u / 0.45))
          : p.startDist * (0.42 + 0.72 * ((u - 0.45) / 0.55));
        const angle = p.theta + u * 1.35;
        const x = p.cx + Math.cos(angle) * radius;
        const y = p.cy + Math.sin(angle) * radius * 0.78;
        const alpha = (u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75) * 0.78;

        if (p.star) {
          drawStar(ctx, x, y, p.r * 2.1, alpha, p.lilac);
        } else {
          ctx.fillStyle = p.lilac
            ? `rgba(205, 207, 255, ${alpha.toFixed(3)})`
            : `rgba(230, 200, 117, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const x = p.x + p.vx * (elapsed / 1000);
        const y = p.y + p.vy * (elapsed / 1000);
        const alpha = (1 - u) * 0.9;
        p.trail.push([x, y]);
        if (p.trail.length > 4) p.trail.shift();
        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0][0], p.trail[0][1]);
          for (let j = 1; j < p.trail.length; j += 1) {
            ctx.lineTo(p.trail[j][0], p.trail[j][1]);
          }
          ctx.strokeStyle = `rgba(242, 215, 72, ${(alpha * 0.48).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.9, p.r * 0.58);
          ctx.stroke();
        }
        if (p.star) {
          drawStar(ctx, x, y, p.r * 2.1, alpha, p.lilac);
        } else {
          ctx.fillStyle = `rgba(255, 242, 200, ${alpha.toFixed(3)})`;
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
    const fast = invocationCount > 0;
    invocationCount += 1;
    const preDelay = fast ? 140 : 195;
    const totalDelay = fast ? 540 : 710;

    if (activeTrigger) activeTrigger.classList.add("is-invoking");

    const specimen = activeTrigger?.querySelector?.(".specimen") || activeTrigger;
    const rect = specimen?.getBoundingClientRect?.();
    const ox = rect && rect.width ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const oy = rect && rect.height ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const tx = window.innerWidth / 2;
    const ty = window.innerHeight / 2;

    showStage("is-opening");
    spawnOpenParticles(ox, oy, tx, ty, fast);
    rafId = requestAnimationFrame(stepParticles);

    timers.push(setTimeout(() => {
      if (phase !== "opening") return;
      if (activeTrigger) activeTrigger.classList.remove("is-invoking");
      dialogEl.classList.remove("is-dissipating");
      dialogEl.classList.add("has-invocation", "is-materializing");
      onPresent();
    }, preDelay));

    timers.push(setTimeout(() => {
      if (phase !== "opening") return;
      dialogEl.classList.remove("is-materializing", "has-invocation");
      hideStage();
      phase = "idle";
      onComplete?.();
    }, totalDelay));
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
    }, 255));

    timers.push(setTimeout(() => {
      hideStage();
      phase = "idle";
    }, 340));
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

function getIntermediateSrc(source) {
  if (source.endsWith("/arvore-05.webp")) return "";
  return source.replace(/[^/]+$/, "capa-$&");
}

function showPhoto(index, animate = true) {
  const photos = currentProduct.photos;
  photoIndex = (index + photos.length) % photos.length;
  const source = photos[photoIndex];
  const intermediate = getIntermediateSrc(source);
  if (animate && !reducedMotionQuery.matches) {
    detailImage.classList.remove("is-changing");
    void detailImage.offsetWidth;
    detailImage.classList.add("is-changing");
  }
  detailImage.srcset = intermediate
    ? `${intermediate} 600w, ${source} ${currentProduct.imageWidth || 1114}w`
    : "";
  detailImage.src = intermediate || source;
  document.querySelector("#original-photo").href = source;
  detailImage.alt = `${currentProduct.title} — fotografia ${photoIndex + 1} de ${photos.length}`;
  document.querySelector("#photo-count").textContent = `${photoIndex + 1} / ${photos.length}`;
  for (const [i, button] of [...thumbs.children].entries()) {
    button.setAttribute("aria-current", String(i === photoIndex));
  }
  const active = thumbs.children[photoIndex];
  if (active && (active.offsetLeft < thumbs.scrollLeft ||
      active.offsetLeft + active.offsetWidth > thumbs.scrollLeft + thumbs.clientWidth)) {
    thumbs.scrollLeft = active.offsetLeft - (thumbs.clientWidth - active.offsetWidth) / 2;
  }
}

function buildOrderSummaryText() {
  const inscription = customInput.value.trim();
  const parts = [`Peça: ${currentProduct.title} (${CHAPTER.title})`];
  if (selectedColor) parts.push(`Cor de referência: ${selectedColor}`);
  if (inscription) parts.push(`Inscrição pretendida: "${inscription}"`);
  return parts.join(" · ");
}

function updateCustomizationPreview() {
  const inscription = customInput.value.trim();
  if (!inscription && !selectedColor) {
    customPreview.classList.remove("is-active");
    previewSummary.textContent = "Escreve um nome para preparar o resumo da peça.";
    return;
  }
  customPreview.classList.add("is-active");
  previewSummary.textContent = buildOrderSummaryText();
}

function setupCustomizer(product) {
  selectedColor = "";
  customInput.value = "";
  customInput.placeholder = product.placeholder || "Ex.: Nome a personalizar";
  swatchList.replaceChildren();
  if (product.swatches && product.swatches.length) {
    swatchGroup.hidden = false;
    product.swatches.forEach(sw => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch-btn";
      btn.setAttribute("aria-pressed", "false");
      const dot = document.createElement("i");
      dot.style.setProperty("--sw", sw.color);
      dot.setAttribute("aria-hidden", "true");
      btn.append(dot, document.createTextNode(sw.name));
      btn.addEventListener("click", () => {
        selectedColor = selectedColor === sw.name ? "" : sw.name;
        [...swatchList.children].forEach(other => {
          other.setAttribute("aria-pressed", String(other === btn && Boolean(selectedColor)));
        });
        updateCustomizationPreview();
      });
      swatchList.append(btn);
    });
  } else {
    swatchGroup.hidden = true;
  }
  updateCustomizationPreview();
}

function openGallery(product, number, triggerEl) {
  magicInvocation.invoke({
    triggerEl,
    preload: () => {
      const preloadImg = new Image();
      preloadImg.src = product.preview || getIntermediateSrc(product.photos[0]) || product.photos[0];
    },
    onPresent: () => {
      currentProduct = product;
      document.querySelector("#detail-cat").textContent = `${CHAPTER.title} · Modelo ${number}`;
      document.querySelector("#detail-title").textContent = product.title;
      document.querySelector("#detail-desc").textContent = product.description;
      document.querySelector("#detail-label").textContent = product.label;
      setupCustomizer(product);
      thumbs.replaceChildren();
      product.photos.forEach((source, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", `Ver fotografia ${i + 1} de ${product.photos.length}`);
        const img = document.createElement("img");
        img.src = source.replace(/[^/]+$/, "mini-$&");
        img.width = 48;
        img.height = 50;
        img.alt = "";
        img.loading = "lazy";
        button.append(img);
        button.addEventListener("click", () => showPhoto(i));
        thumbs.append(button);
      });
      if (history.replaceState) {
        history.replaceState(null, "", `#peca-${product.id}`);
      }
      dialog.showModal();
      dialog.scrollTop = 0;
      showPhoto(0, false);
      syncMotionLoops();
    }
  });
}

function closeGallery() {
  if (history.replaceState && location.hash.startsWith("#peca-")) {
    history.replaceState(null, "", `${location.pathname}${location.search}`);
  }
  magicInvocation.dissipate({
    onClose: () => {
      if (dialog.open) dialog.close();
      syncMotionLoops();
    }
  });
}

customInput.addEventListener("input", updateCustomizationPreview);

function copyTextWithFeedback(text, button, feedbackLabel) {
  const original = button.textContent;
  const done = () => {
    button.textContent = feedbackLabel;
    setTimeout(() => { button.textContent = original; }, 1800);
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => {});
  } else {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    try { document.execCommand("copy"); done(); } catch {}
    area.remove();
  }
}

copyOrderBtn.addEventListener("click", () => {
  copyTextWithFeedback(
    `Olá! Gostaria de informações sobre esta peça da Nimbus 3D Print — ${buildOrderSummaryText()}.`,
    copyOrderBtn,
    "Resumo copiado ✓"
  );
});

copyLinkBtn.addEventListener("click", () => {
  const shareUrl = `${location.origin}${location.pathname}#peca-${currentProduct.id}`;
  copyTextWithFeedback(shareUrl, copyLinkBtn, "Ligação copiada ✓");
});

/* Observador de revelação progressiva. */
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

/* Melhoria progressiva sobre os 4 cartões HTML pré-renderizados. */
cards.forEach((card, index) => {
  const product = PRODUCTS.find(p => p.id === card.dataset.productId) || PRODUCTS[index];
  if (!product) return;
  const number = String(index + 1).padStart(2, "0");
  if (revealObserver && !reducedMotionQuery.matches) {
    card.style.setProperty("--reveal-delay", `${index * 60}ms`);
    card.classList.add("reveal");
    revealObserver.observe(card);
  }
  attachSpecimenSpotlight(card);
  card.addEventListener("click", () => openGallery(product, number, card));
});

function applyFilter(filter, animateCards = false) {
  let visibleCount = 0;
  cards.forEach(card => {
    const matches = filter === "all" || card.dataset.category === filter;
    card.hidden = !matches;
    card.classList.remove("card-enter");
    if (matches) {
      if (animateCards && !reducedMotionQuery.matches) {
        card.classList.add("visible");
        void card.offsetWidth;
        card.style.setProperty("--i", String(visibleCount));
        card.classList.add("card-enter");
      }
      visibleCount += 1;
    }
  });
  document.querySelector("#result-count").textContent = `${visibleCount} ${visibleCount === 1 ? "peça disponível" : "peças disponíveis"}`;
}

filters.forEach(button => button.addEventListener("click", () => {
  filters.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
  applyFilter(button.dataset.filter, true);
}));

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
  if (event.target === customInput) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPhoto(photoIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});

/* Gesto tátil swipe horizontal na galeria para telemóvel. */
let swipeStartX = 0;
let swipeStartY = 0;
let swiping = false;
galleryStage.addEventListener("pointerdown", event => {
  swipeStartX = event.clientX;
  swipeStartY = event.clientY;
  swiping = true;
});
galleryStage.addEventListener("pointerup", event => {
  if (!swiping) return;
  swiping = false;
  const dx = event.clientX - swipeStartX;
  const dy = event.clientY - swipeStartY;
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) {
    showPhoto(photoIndex + (dx < 0 ? 1 : -1));
  }
});
galleryStage.addEventListener("pointercancel", () => { swiping = false; });

document.querySelector("#year").textContent = new Date().getFullYear();
if (CONFIG.instagram) {
  const instagram = document.querySelector("#instagram");
  instagram.href = CONFIG.instagram;
  instagram.target = "_blank";
  instagram.rel = "noopener noreferrer";
  instagram.hidden = false;
  document.querySelector("#contact-note").hidden = true;
}

/* Abertura direta por hash (#peca-...) partilhado. */
function checkInitialProductHash() {
  if (!location.hash.startsWith("#peca-")) return;
  const targetId = location.hash.slice(6);
  const idx = PRODUCTS.findIndex(p => p.id === targetId);
  if (idx >= 0 && !dialog.open) {
    openGallery(PRODUCTS[idx], String(idx + 1).padStart(2, "0"), cards[idx]);
  }
}
window.addEventListener("hashchange", checkInitialProductHash);

/* Progresso, cabeçalho e parallax moderado num único ciclo de scroll. */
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
      document.documentElement.style.setProperty("--cover-shift", `${(ratio * 16).toFixed(1)}px`);
    }
  }

  if (atelierSection) {
    const rect = atelierSection.getBoundingClientRect();
    if (rect.bottom > -60 && rect.top < window.innerHeight + 60) {
      const centerOffset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      const shift = Math.max(-11, Math.min(11, centerOffset * 16));
      document.documentElement.style.setProperty("--study-shift", `${shift.toFixed(1)}px`);
    }
  }
}

function scheduleScrollEffects() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollEffects);
}

window.addEventListener("scroll", scheduleScrollEffects, { passive: true });
window.addEventListener("resize", scheduleScrollEffects, { passive: true });
updateScrollEffects();

/* Poeira dourada e estrelas lilás-gelo na capa, com ritmo controlado de fotogramas para poupar CPU móvel. */
const dustCanvas = document.querySelector(".atelier-dust");
let coverVisible = true;
let dustFrame = 0;
let dustLastDraw = 0;
let dustState = null;

function createDustParticles(width, height) {
  const mobile = width < 768;
  const moteCount = mobile ? 14 : 28;
  const starCount = mobile ? 4 : 8;
  const particles = [];

  for (let i = 0; i < moteCount; i += 1) {
    particles.push({
      kind: "mote",
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.6,
      vy: 6 + Math.random() * 10,
      driftAmp: 5 + Math.random() * 11,
      driftFreq: 0.35 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.24 + Math.random() * 0.46,
      tone: i % 4 === 0 ? "lilac" : (i % 2 === 0 ? "spell" : "warm")
    });
  }

  for (let i = 0; i < starCount; i += 1) {
    particles.push({
      kind: "star",
      x: Math.random() * width,
      y: Math.random() * height,
      r: 3.4 + Math.random() * 3.2,
      vy: 2.5 + Math.random() * 4.5,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 1 + Math.random() * 1.2,
      alpha: 0.32 + Math.random() * 0.42,
      lilac: i % 3 === 0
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
  const dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);
  dustCanvas.width = Math.floor(width * dpr);
  dustCanvas.height = Math.floor(height * dpr);
  const ctx = dustCanvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  dustState = {
    ctx,
    width,
    height,
    minInterval: width < 768 ? 33 : 22, // ~30 fps em mobile, ~45 fps em desktop
    particles: createDustParticles(width, height)
  };
}

function drawFourPointStar(ctx, x, y, radius, alpha, lilac) {
  const inner = radius * 0.26;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = lilac
    ? `rgba(205, 207, 255, ${alpha.toFixed(3)})`
    : `rgba(255, 250, 240, ${alpha.toFixed(3)})`;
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

  const elapsed = dustLastDraw ? now - dustLastDraw : dustState.minInterval;
  if (elapsed < dustState.minInterval) {
    dustFrame = requestAnimationFrame(stepDust);
    return;
  }
  const dt = Math.min(0.06, elapsed / 1000);
  dustLastDraw = now;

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
      const pulse = 0.72 + 0.28 * Math.sin(t * 1.5 + p.phase);
      const a = p.alpha * pulse;
      if (p.tone === "lilac") ctx.fillStyle = `rgba(205, 207, 255, ${a.toFixed(3)})`;
      else if (p.tone === "spell") ctx.fillStyle = `rgba(242, 215, 72, ${a.toFixed(3)})`;
      else ctx.fillStyle = `rgba(230, 200, 117, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * p.twinkleSpeed + p.phase));
      drawFourPointStar(ctx, p.x, p.y, p.r * (0.82 + 0.18 * pulse), p.alpha * pulse, p.lilac);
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
    s.life -= 0.04;
    if (s.life <= 0) continue;
    next.push(s);
    const alpha = s.life * 0.55;
    trailCtx.fillStyle = s.lilac
      ? `rgba(205, 207, 255, ${alpha.toFixed(3)})`
      : `rgba(242, 215, 72, ${alpha.toFixed(3)})`;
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
  if (now - lastTrailTime < 28 || dx * dx + dy * dy < 130) return;

  lastTrailTime = now;
  lastTrailX = event.clientX;
  lastTrailY = event.clientY;
  ensureTrailCanvas();
  if (!trailCtx) return;

  trailSparks.push({
    x: event.clientX + (Math.random() - 0.5) * 4,
    y: event.clientY + (Math.random() - 0.5) * 4,
    vx: (Math.random() - 0.5) * 0.42,
    vy: -0.35 - Math.random() * 0.42,
    r: 1.3 + Math.random() * 1.3,
    life: 1,
    lilac: Math.random() > 0.72
  });
  if (trailSparks.length > 22) trailSparks.shift();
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
    dustLastDraw = 0;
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
checkInitialProductHash();
