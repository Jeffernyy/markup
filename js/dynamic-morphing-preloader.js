// Forked from Blake Bowen https://codepen.io/osublake/pen/BYwgBg
// Extended: real PerformanceObserver resource tracking + GSAP logo transition.

console.clear();

/* ============================================================
   Reduced-motion guard
   ============================================================ */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ============================================================
   Config — morph
   ============================================================ */
const numPoints = 10;
const delayPointsMax = 0.3;
const delayPerPath = 0.25;
const duration = 0.9;

/* ============================================================
   DOM refs
   ============================================================ */
const overlay = document.querySelector(".shape-overlays");
const paths = document.querySelectorAll(".shape-overlays__path");
const counterEl = document.getElementById("preloader-counter");
const circleProgress = document.getElementById("circle-progress");
const preloaderLogo = document.getElementById("preloader-logo");
const preloaderLogoWrap = document.getElementById("preloader-logo-wrap");
const hero = document.getElementById("hero");
const heroLogo = document.getElementById("hero-logo");

const numPaths = paths.length;

/* ============================================================
   State
   ============================================================ */
let pointsDelay = [];
let allPoints = [];
let exitStarted = false;

// Init all points to 100 (fully covering screen)
for (let i = 0; i < numPaths; i++) {
  const points = [];
  allPoints.push(points);
  for (let j = 0; j < numPoints; j++) {
    points.push(100);
  }
}

/* ============================================================
   Counter proxy
   ============================================================ */
const counterProxy = { value: 0 };

function updateCounterDisplay() {
  // Map proxy value (0-100) to stroke-dashoffset (478 to 0)
  const dashArray = 478;
  const offset = dashArray - (dashArray * (counterProxy.value / 100));
  circleProgress.style.strokeDashoffset = offset;
}

/* ============================================================
   Main morph GSAP timeline
   ============================================================ */
const morphTL = gsap.timeline({
  onUpdate: render,
  defaults: { ease: "power2.inOut", duration }
});

/* ============================================================
   SVG render — called every GSAP frame
   Closing direction only: paths sweep from bottom → top (100 → 0)
   ============================================================ */
function render() {
  for (let i = 0; i < numPaths; i++) {
    const path = paths[i];
    const points = allPoints[i];

    let d = `M 0 ${points[0]} C`;

    for (let j = 0; j < numPoints - 1; j++) {
      const p = (j + 1) / (numPoints - 1) * 100;
      const cp = p - (1 / (numPoints - 1) * 100) / 2;
      d += ` ${cp} ${points[j]} ${cp} ${points[j + 1]} ${p} ${points[j + 1]}`;
    }

    d += ` V 0 H 0`;
    path.setAttribute("d", d);
  }
}

/* ============================================================
   RESOURCE TRACKING (PerformanceObserver)
   - Watches every network resource as it finishes loading
   - Progress = loaded / estimated_total, clamped to 92%
   - window.load snaps to 100 and triggers exit
   ============================================================ */
let estimatedTotal = 0;
let loadedCount = 0;

function getEstimatedResourceCount() {
  const imgs = document.querySelectorAll("img[src]");
  const links = document.querySelectorAll("link[rel='stylesheet'], link[rel='preload']");
  const scripts = document.querySelectorAll("script[src]");
  const videos = document.querySelectorAll("video source[src]");
  return imgs.length + links.length + scripts.length + videos.length + 2; // +2 buffer
}

function getTrackedProgress() {
  return Math.min((loadedCount / Math.max(estimatedTotal, 1)) * 92, 92);
}

function startResourceTracking() {
  estimatedTotal = getEstimatedResourceCount();

  if (!("PerformanceObserver" in window)) {
    startCrawlFallback();
    return;
  }

  const observer = new PerformanceObserver((list) => {
    if (exitStarted) return; // Prevent late entries from interrupting the exit tween

    for (const entry of list.getEntries()) {
      if (entry.entryType === "resource") {
        loadedCount++;
        const trackedPct = getTrackedProgress();

        if (trackedPct > counterProxy.value) {
          gsap.to(counterProxy, {
            value: trackedPct,
            duration: 0.3,
            ease: "power1.out",
            overwrite: "auto",
            onUpdate: updateCounterDisplay
          });
        }
      }
    }
  });

  try {
    observer.observe({ type: "resource", buffered: true });
  } catch (e) {
    observer.observe({ entryTypes: ["resource"] });
  }
}

/* ============================================================
   Crawl fallback (PerformanceObserver not available)
   ============================================================ */
let crawlTween = null;

function startCrawlFallback() {
  crawlTween = gsap.to(counterProxy, {
    value: 85,
    duration: 2.5,
    ease: "power1.out",
    onUpdate: updateCounterDisplay
  });
}

/* ============================================================
   LOGO TRANSITION — flies the preloader logo directly to navbar
   ============================================================ */
function runLogoTransition() {
  if (prefersReducedMotion) {
    gsap.set(preloaderLogoWrap, { autoAlpha: 0 });
    gsap.set(heroLogo, { opacity: 1 });
    return;
  }

  // 1. Diri atoang kuhaon ang exact X/Y coordinates sa tunga sa preloader logo. (Setup for tracking)
  const wrapRect = preloaderLogoWrap.getBoundingClientRect();
  const preloaderCenterX = wrapRect.left + wrapRect.width / 2;
  const preloaderCenterY = wrapRect.top + wrapRect.height / 2;
  const originalLogoWidth = 72; // from HTML attributes

  // 2. I-show na nato daan ang layout sa Hero pero i-hide ang main logo para di mag-doble.
  gsap.set(hero, { visibility: "visible", opacity: 1 });
  gsap.set(heroLogo, { opacity: 0 });

  // 3. I-sukod nato kung asa dapit sa screen ang destination sa Logo (sa sulod sa Navbar).
  const heroRect = heroLogo.getBoundingClientRect();

  // 4. Kalkulahon nato kung unsa kalayo iyang latason gikan tunga padulong navbar.
  const dx = (heroRect.left + heroRect.width / 2) - preloaderCenterX;
  const dy = (heroRect.top + heroRect.height / 2) - preloaderCenterY;
  const scaleDest = heroRect.width / originalLogoWidth; // I-shrink ang logo aron sakto ang size pag-abot didto

  // 5. Timeline: POP OUT (Elastic Spring effect) unya FLY (lupad).
  const tl = gsap.timeline({
    onComplete: () => {
      // BATON PASS: Pagka-abot sa target, i-hide ang preloader logo, ipakita ang tinuod nga logo aron limpyo.
      gsap.set(preloaderLogoWrap, { autoAlpha: 0 });
      gsap.set(heroLogo, { opacity: 1 });
    }
  });

  // Kini ang "Fast-forward nga splash" o OVERSHOOT (back.out). Molapas siya gamay (1.15) una mouk-ok inig gawas kadyot.
  tl.to(preloaderLogo, {
    scale: 1,
    opacity: 1,
    duration: 0.4,
    ease: "back.out(5)" // Diri nimo i-adjust ang pag-bounce sa logo
    // 2.5 = gamay ra kaayo og bounce
    // 5 = dagko kaayo og bounce
  });

  // Kataposan, ipalupad na siya sa nakuha nato nga Coordinates (dx, dy).
  tl.to(preloaderLogo, {
    x: dx,
    y: dy,
    scale: scaleDest,
    filter: "drop-shadow(0 2px 8px rgba(0, 0, 0, 0.4))", // I-dim ang glow while flying!
    duration: 1.0,
    ease: "power3.inOut"
  }, "-=0.1"); // Mo-advance siyag lupad gamay while ga-pop pa lang.
}

/* ============================================================
   HERO REVEAL — staggered entrance
   Uses fromTo() — CSS opacity:0 would make gsap.from() animate 0→0!
   ============================================================ */
function revealHero() {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  // Gikan sa hidden state, atoa ng gi-tangtang ang "inert" blocker aron ma-tab 
  // sa keyboard ang mga navigation links inig show!
  hero.removeAttribute("inert");

  // HEAVY UNVEIL: Kini mubira sa blurred picture pa-katin. 
  // Dako ni siyag tabang para sa cinematic transition gikan luyo sa kurtina.
  tl.fromTo(".hero-bg__img",
    { scale: 1.1, filter: "blur(20px)" }, // matches setup in morphOut
    { scale: 1, filter: "blur(0px)", duration: 2.2, ease: "power3.inOut" }
    , 0);

  // STAGGERING EFFECT: Ubanan nag delay kada element para lami ang pagpanulod (Text rain effect)
  // Eyebrow
  tl.fromTo(".hero-eyebrow",
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.6 }
    , 0.15);

  // Headline
  tl.fromTo(".hero-headline",
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 0.75 }
    , 0.3);

  // Sub
  tl.fromTo(".hero-sub",
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, duration: 0.6 }
    , 0.5);

  // Actions
  tl.fromTo(".hero-actions",
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.55 }
    , 0.65);

  // Nav links + CTA
  tl.fromTo([".hero-nav__links", ".hero-nav__cta"],
    { opacity: 0, y: -12 },
    { opacity: 1, y: 0, stagger: 0.08, duration: 0.5 }
    , 0.4);

  // Scroll indicator
  tl.fromTo(".hero-scroll",
    { opacity: 0 },
    { opacity: 1, duration: 0.5 }
    , 0.9);

  return tl;
}

/* ============================================================
   EXIT SEQUENCE
   counter → 100 → counter out → morph overlay away → logo fly → hero reveal
   ============================================================ */
function runExitSequence() {
  if (prefersReducedMotion) {
    gsap.set(overlay, { autoAlpha: 0 });
    gsap.set(counterEl, { autoAlpha: 0 });
    gsap.set(preloaderLogoWrap, { autoAlpha: 0 });
    gsap.set(heroLogo, { opacity: 1 });
    gsap.set(hero, { visibility: "visible", opacity: 1 });
    document.body.style.overflow = "";
    return;
  }

  // 1. Snap counter to 100
  gsap.to(counterProxy, {
    value: 100,
    duration: 0.4,
    ease: "power2.out",
    onUpdate: updateCounterDisplay,
    onComplete: () => {

      // 2. Brief pause at 100%
      gsap.delayedCall(0.18, () => {

        // 3. Implosion! Counter and Logo shrink like a stone dropping in water

        // THE IMPLOSION (Stone Dropped in Water): Circle unseg higop!
        // `back.in` nagapasabot nga manukad (padako gamay) una molagpot diretso sa target nga scale: 0.
        gsap.to(counterEl, {
          autoAlpha: 0,
          scale: 0,
          duration: 0.45,
          ease: "back.in(2)",
          onComplete: () => { counterEl.style.display = "none"; }
        });

        // IMPLOSION 2: Sumunod usab higop ang logo. Naay delay nga 0.06 aron mag ulahi.
        // Ang `back.in(3.5)` grabeng padako usa hingpit mo-collapse!
        gsap.to(preloaderLogo, {
          scale: 0,
          opacity: 0,
          duration: 0.45,
          delay: 0.06,
          ease: "back.in(3.5)"
        });

        // 4. Morph SVG overlay away (just after counter starts leaving)
        gsap.delayedCall(0.08, () => morphOut());
      });
    }
  });
}

/* ============================================================
   MORPH OUT — one-way, sweeps the overlay off screen
   ============================================================ */
function morphOut() {
  morphTL.progress(0).clear();

  // SETUP: Reveal hero background early with a heavy blur so it's seen as curtain lifts
  gsap.set(hero, { visibility: "visible", opacity: 1 });
  gsap.set(heroLogo, { opacity: 0 });
  gsap.set(".hero-bg__img", { filter: "blur(20px)", scale: 1.1 });

  // Randomise per-point delays for organic feel
  for (let i = 0; i < numPoints; i++) {
    pointsDelay[i] = Math.random() * delayPointsMax;
  }

  // All paths: points sweep from 100 → 0
  for (let i = 0; i < numPaths; i++) {
    const points = allPoints[i];
    const pathDelay = delayPerPath * (numPaths - i - 1);

    for (let j = 0; j < numPoints; j++) {
      morphTL.to(points, { [j]: 0 }, pointsDelay[j] + pathDelay);
    }
  }

  // Gracefully clear out SVG container at the very end (waits for all paths to finish sweeping)
  morphTL.to(overlay, {
    autoAlpha: 0,
    duration: 0.25,
    onComplete: () => {
      overlay.style.pointerEvents = "none";
      document.body.style.overflow = "";

      // DRAMATIC PAUSE: Mutan-aw tag kadyot (100ms delay) didto sa background as build-up,
      // bag-o pa man kalit itukmod/revolve ang tanan mga elements (logo jump, text rain, blur clear).
      setTimeout(() => {
        runLogoTransition();
        revealHero();
      }, 100);
    }
  });
}

/* ============================================================
   BOOT SEQUENCE
   ============================================================ */

// 1. Draw initial full-screen overlay immediately
render();

// 2. Start watching resources load
startResourceTracking();

function triggerExit() {
  if (exitStarted) return;
  exitStarted = true;

  if (crawlTween) crawlTween.kill();

  runExitSequence();
}

if (document.readyState === "complete") {
  triggerExit();
} else {
  window.addEventListener("load", triggerExit);
}