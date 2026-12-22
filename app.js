const cards = Array.from(document.querySelectorAll(".poster-card"));
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const filterLinks = Array.from(document.querySelectorAll("[data-filter-link]"));
const posterDialog = document.getElementById("poster-dialog");
const dialogImage = document.getElementById("dialog-image");
const dialogCaption = document.getElementById("dialog-caption");
const dialogTitle = document.getElementById("dialog-title");
let activeCards = cards;
let activePosterIndex = 0;

function chooseFilter(filter) {
  const matchingButton = filterButtons.find((button) => button.dataset.filter === filter);
  const nextFilter = matchingButton ? filter : "all";

  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === nextFilter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  cards.forEach((card) => {
    const visible = nextFilter === "all" || card.dataset.category === nextFilter;
    card.hidden = !visible;
  });

  activeCards = cards.filter((card) => !card.hidden);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => chooseFilter(button.dataset.filter));
});

filterLinks.forEach((link) => {
  link.addEventListener("click", () => chooseFilter(link.dataset.filterLink));
});

function showPoster(index) {
  if (!activeCards.length) return;
  activePosterIndex = (index + activeCards.length) % activeCards.length;
  const card = activeCards[activePosterIndex];
  dialogImage.src = card.dataset.image;
  dialogImage.alt = card.querySelector("img").alt;
  dialogCaption.textContent = card.dataset.caption;
  dialogTitle.textContent = card.dataset.title;
}

cards.forEach((card) => {
  card.addEventListener("click", () => {
    activeCards = cards.filter((item) => !item.hidden);
    showPoster(activeCards.indexOf(card));
    posterDialog.showModal();
  });
});

posterDialog.querySelector(".dialog-close").addEventListener("click", () => posterDialog.close());
posterDialog.querySelectorAll("[data-dialog-step]").forEach((button) => {
  button.addEventListener("click", () => showPoster(activePosterIndex + Number(button.dataset.dialogStep)));
});
posterDialog.addEventListener("click", (event) => {
  if (event.target === posterDialog) posterDialog.close();
});
posterDialog.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showPoster(activePosterIndex + (event.key === "ArrowRight" ? 1 : -1));
});

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const parallaxItems = Array.from(document.querySelectorAll("[data-parallax]"));
let parallaxFrame;

function renderParallax() {
  parallaxFrame = undefined;
  if (motionPreference.matches) return;

  const viewportMidpoint = window.innerHeight / 2;
  parallaxItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    if (rect.bottom < -160 || rect.top > window.innerHeight + 160) {
      item.style.setProperty("--parallax-offset", "0px");
      item.style.setProperty("--parallax-rotation", "0deg");
      return;
    }

    const strength = Number.parseFloat(item.dataset.parallax) || 0;
    const limit = Number.parseFloat(item.dataset.parallaxMax) || 36;
    const centerOffset = viewportMidpoint - (rect.top + rect.height / 2);
    const offset = Math.max(-limit, Math.min(limit, centerOffset * strength));
    item.style.setProperty("--parallax-offset", `${offset.toFixed(1)}px`);
    const rotationRate = Number.parseFloat(item.dataset.parallaxRotate) || 0;
    const rotationLimit = Number.parseFloat(item.dataset.parallaxRotateMax) || 5;
    const rotation = Math.max(-rotationLimit, Math.min(rotationLimit, centerOffset * rotationRate));
    item.style.setProperty("--parallax-rotation", `${rotation.toFixed(2)}deg`);
  });
}

function queueParallax() {
  if (parallaxFrame !== undefined) return;
  parallaxFrame = window.requestAnimationFrame(renderParallax);
}

if (parallaxItems.length) {
  window.addEventListener("scroll", queueParallax, { passive: true });
  window.addEventListener("resize", queueParallax);
  motionPreference.addEventListener("change", (event) => {
    if (event.matches) {
      parallaxItems.forEach((item) => {
        item.style.setProperty("--parallax-offset", "0px");
        item.style.setProperty("--parallax-rotation", "0deg");
      });
    } else {
      queueParallax();
    }
  });
  queueParallax();
}

const revealItems = Array.from(document.querySelectorAll("[data-motion-reveal]"));
if (!motionPreference.matches && revealItems.length && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion-ready");
  document.querySelectorAll(".poster-card[data-motion-reveal]").forEach((card, index) => {
    card.style.setProperty("--motion-delay", `${Math.min(index, 6) * 70}ms`);
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-inview");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -4% 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
}
