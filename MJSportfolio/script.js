// Section tabs

function showSection(id, tab) {
  const target = document.getElementById(id);

  document.querySelectorAll(".content").forEach(section => section.classList.add("hidden"));
  target.classList.remove("hidden");

  document.querySelectorAll("nav li").forEach(li => li.classList.remove("active"));
  if (tab) tab.classList.add("active");

  const lookText = document.querySelector(".take-a-look");
  if (lookText) lookText.style.display = "none";

  window.scrollTo({ top: document.querySelector("nav").offsetTop, behavior: "smooth" });

  // Game iframes keep their address in data-src so they don't load (or play
  // sound) until their tab is open. Leaving the tab clears src, which stops
  // any audio right away.
  document.querySelectorAll(".content iframe[data-src]").forEach(frame => {
    if (target.contains(frame)) {
      if (!frame.getAttribute("src")) {
        frame.src = frame.dataset.src;
        frame.addEventListener("load", resizeGameEmbeds, { once: true });
      }
    } else if (frame.getAttribute("src")) {
      frame.removeAttribute("src");
    }
  });

  resizeGameEmbeds();
}

document.querySelectorAll("[data-section]").forEach(button => {
  button.addEventListener("click", () => showSection(button.dataset.section, button.closest("nav li")));
});


// Parallax for the background shapes (and doodles, once they're added)

const doodles = document.querySelectorAll(".doodle");

function updateParallax() {
  const scrollY = window.scrollY;
  doodles.forEach(el => {
    const speed = parseFloat(el.dataset.speed) || 0.2;
    el.style.transform = `translateY(${scrollY * speed}px) rotate(${scrollY * speed * 0.05}deg)`;
  });
}

let ticking = false;
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(() => {
    updateParallax();
    ticking = false;
  });
});
updateParallax();


// Projects slide in the first time they scroll into view

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in-view");
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.15 });

document.querySelectorAll(".project").forEach(project => revealObserver.observe(project));


// Game embeds
// Each game is a fixed-size page, so scale it down to fit the screen
// instead of cropping it. The native size comes from the data-base-width
// and data-base-height attributes.

function resizeGameEmbeds() {
  document.querySelectorAll(".game-embed-inner").forEach(inner => {
    const frame = inner.querySelector("iframe");
    if (!frame) return;

    const baseWidth = parseInt(inner.dataset.baseWidth, 10) || frame.width || 1000;
    const baseHeight = parseInt(inner.dataset.baseHeight, 10) || frame.height || 560;
    const availableWidth = inner.parentElement.clientWidth;

    // hidden tab, the ResizeObserver below runs this again once it's visible
    if (!availableWidth) return;

    const scale = Math.min(1, availableWidth / baseWidth);

    frame.style.width = baseWidth + "px";
    frame.style.height = baseHeight + "px";
    frame.style.transform = `scale(${scale})`;
    inner.style.height = (baseHeight * scale) + "px";
  });
}

window.addEventListener("resize", resizeGameEmbeds);
window.addEventListener("load", resizeGameEmbeds);
resizeGameEmbeds();

// Plain resize events miss a hidden tab becoming visible, this doesn't
if (window.ResizeObserver) {
  const embedObserver = new ResizeObserver(resizeGameEmbeds);
  document.querySelectorAll(".game-embed-wrap").forEach(wrap => embedObserver.observe(wrap));
}


// Event photo carousel
// Arrows scroll one slide, phones swipe (scroll-snap), and the mouse drag
// below covers desktop since the scrollbar is hidden.

const carouselTrack = document.getElementById("carousel-track");

function carouselMove(direction) {
  const slide = carouselTrack && carouselTrack.querySelector(".carousel-slide");
  if (!slide) return;

  const gap = 16;
  const distance = slide.getBoundingClientRect().width + gap;
  carouselTrack.scrollBy({ left: direction * distance, behavior: "smooth" });
}

document.querySelectorAll("[data-carousel]").forEach(button => {
  button.addEventListener("click", () => carouselMove(Number(button.dataset.carousel)));
});

if (carouselTrack) {
  let isDragging = false;
  let didDrag = false;
  let dragStartX = 0;
  let scrollStartLeft = 0;

  carouselTrack.addEventListener("mousedown", e => {
    isDragging = true;
    didDrag = false;
    dragStartX = e.pageX;
    scrollStartLeft = carouselTrack.scrollLeft;
    carouselTrack.classList.add("dragging");
  });

  window.addEventListener("mousemove", e => {
    if (!isDragging) return;
    e.preventDefault();

    const distance = e.pageX - dragStartX;
    if (Math.abs(distance) > 4) didDrag = true;
    carouselTrack.scrollLeft = scrollStartLeft - distance;
  });

  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    carouselTrack.classList.remove("dragging");
  });

  // a drag shouldn't count as a click on the photo under the cursor
  carouselTrack.addEventListener("click", e => {
    if (!didDrag) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
}
