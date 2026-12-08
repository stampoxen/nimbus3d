const grid = document.querySelector("#products");
const template = document.querySelector("#product-template");
const filters = [...document.querySelectorAll("[data-filter]")];
const dialog = document.querySelector("#detail");
const detailImage = document.querySelector("#detail-img");
const thumbs = document.querySelector("#thumbs");
let currentProduct;
let photoIndex = 0;

function showPhoto(index) {
  const photos = currentProduct.photos;
  photoIndex = (index + photos.length) % photos.length;
  const source = photos[photoIndex];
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

function openGallery(product, number) {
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
  showPhoto(0);
}

function render(filter) {
  grid.replaceChildren();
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
    card.addEventListener("click", () => openGallery(product, number));
    grid.append(card);
  });
  const count = grid.childElementCount;
  document.querySelector("#result-count").textContent = `${count} ${count === 1 ? "peça" : "peças"}`;
}

filters.forEach(button => button.addEventListener("click", () => {
  filters.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
  render(button.dataset.filter);
}));
render("all");

document.querySelector("#prev").addEventListener("click", () => showPhoto(photoIndex - 1));
document.querySelector("#next").addEventListener("click", () => showPhoto(photoIndex + 1));
document.querySelector(".close").addEventListener("click", () => dialog.close());
document.querySelector("#detail-contact").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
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

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
}
