// — I-register ang duha ka GSAP plugins nga gigamit sa kini nga component —
// Observer = nag-handle sa wheel, touch, ug drag events
// SplitText = nag-split sa mga heading ngadto sa individual characters para sa per-char animation
gsap.registerPlugin(Observer, SplitText);

/* ═══════════════════════════════════════════════════════════════
   VERTICAL SLIDER
   Nag-wipe ang mga slides SA IBABAW O UBOS (Y-axis)
   Gi-trigger pinaagi sa GSAP Observer (wheel, touch, drag, keyboard)
═══════════════════════════════════════════════════════════════ */

// — Kolektaon ang tanan nga elements sa vertical slider —
const sections = gsap.utils.toArray("#slider-container section");
const images = gsap.utils.toArray("#slider-container .bg");
const outerWrappers = gsap.utils.toArray("#slider-container .outer");
const innerWrappers = gsap.utils.toArray("#slider-container .inner");
const headings = gsap.utils.toArray("#slider-container .section-heading");

// — I-split ang matag heading ngadto sa individual chars para ma-animate per-character —
// linesClass: "clip-text" = mag-wrap ang matag linya sa usa ka div nga may overflow:hidden
// (para ma-hide ang chars nga nag-animate pa pa-enter gikan sa gawas)
const splitHeadings = headings.map(
  (h) =>
    new SplitText(h, { type: "chars,words,lines", linesClass: "clip-text" }),
);

// — Ang enter/leave animation para sa text sa matag slide —
// Matag slide kay naay lain-laing animation style para ma-varied ang effect
const textAnimDefs = [
  // Slide 1 – rise from below: text mosaka gikan sa ubos
  {
    enter: { autoAlpha: 0, yPercent: 120, xPercent: 0, scale: 1, rotationX: 0 },
    leave: { autoAlpha: 0, yPercent: -120, xPercent: 0, scale: 1, rotationX: 0 },
  },
  // Slide 2 – rush from the left: text mudagan gikan sa wala
  {
    enter: { autoAlpha: 0, yPercent: 0, xPercent: -120, scale: 1, rotationX: 0 },
    leave: { autoAlpha: 0, yPercent: 0, xPercent: 120, scale: 1, rotationX: 0 },
  },
  // Slide 3 – scale in from nothing: text mu-zoom in gikan sa gamay
  {
    enter: { autoAlpha: 0, yPercent: 0, xPercent: 0, scale: 0.1, rotationX: 0 },
    leave: { autoAlpha: 0, yPercent: 0, xPercent: 0, scale: 3, rotationX: 0 },
  },
  // Slide 4 – 3-D flip from top: text mag-flip sa X-axis (3D effect)
  {
    enter: {
      autoAlpha: 0,
      yPercent: 0,
      xPercent: 0,
      scale: 1,
      rotationX: -90,
      transformOrigin: "50% 50% -60px",
    },
    leave: {
      autoAlpha: 0,
      yPercent: 0,
      xPercent: 0,
      scale: 1,
      rotationX: 90,
      transformOrigin: "50% 50% -60px",
    },
  },
  // Slide 5 – drop from above: text manaog gikan sa ibabaw
  {
    enter: { autoAlpha: 0, yPercent: -120, xPercent: 0, scale: 1, rotationX: 0 },
    leave: { autoAlpha: 0, yPercent: 120, xPercent: 0, scale: 1, rotationX: 0 },
  },
];

/* ─── Initial State: ipakita lang ang Slide 0 sa load ─────────── */
// I-hide tanan para magsugod sa clean state
gsap.set(sections, { autoAlpha: 0 });
gsap.set(outerWrappers, { yPercent: 100 });  // naka-park sa ubos (off-screen)
gsap.set(innerWrappers, { yPercent: -100 }); // counter-translate para dili mag-shift ang content

// I-show ang unang slide dayon (walay animation, instant lang)
gsap.set(sections[0], { autoAlpha: 1, zIndex: 1 });
gsap.set(outerWrappers[0], { yPercent: 0 });
gsap.set(innerWrappers[0], { yPercent: 0 });
gsap.set(images[0], { yPercent: 0 });

// Intro animation: i-animate ang text sa unang slide pagkahuman mu-load ang page
gsap.fromTo(splitHeadings[0].chars, textAnimDefs[0].enter, {
  ...{ autoAlpha: 1, yPercent: 0, xPercent: 0, scale: 1, rotationX: 0 },
  stagger: { amount: 0.6 }, // 0.6 seconds total para magtapos ang tanan nga chars
  ease: "power3.out",
  duration: 1,
  delay: 0.3, // gamay nga delay para ma-feel nga "polished" ang entry
});

/* ─── Slide Transition Engine ────────────────────────────────── */
let currentIndex = 0;   // ang index sa currently visible slide
let animating = false;  // flag para dili ma-trigger og daghang transition sa usa ka higayon

const DURATION = 1;             // seconds para sa wipe animation
const TEXT_DUR = 0.7;           // seconds para sa text enter/leave animation
const EASE_WIPE = "power2.inOut"; // ease para sa slide wipe
const EASE_TEXT = "power3.out";   // ease para sa text animations

function gotoSlide(index, direction) {
  // Kung nag-animate pa, dili dawaton ang bag-ong input
  if (animating) return;
  animating = true;

  const prev = currentIndex;
  currentIndex = index;

  // Kuhaon ang mga element sa previous ug next slide
  const prevSection = sections[prev];
  const nextSection = sections[currentIndex];
  const prevOuter = outerWrappers[prev];
  const prevInner = innerWrappers[prev];
  const nextOuter = outerWrappers[currentIndex];
  const nextInner = innerWrappers[currentIndex];
  const prevImage = images[prev];
  const nextImage = images[currentIndex];

  const defs = textAnimDefs[currentIndex]; // text anim para sa next slide
  const pdefs = textAnimDefs[prev];          // text anim para sa prev slide

  // "Neutral" state = ang fully visible ug on-screen na nga estado
  const neutral = {
    autoAlpha: 1,
    yPercent: 0,
    xPercent: 0,
    scale: 1,
    rotationX: 0,
    transformOrigin: "50% 50%",
  };

  // I-set ang z-index para ang next slide mag-appear sa ibabaw sa prev
  gsap.set(nextSection, { autoAlpha: 1, zIndex: currentIndex + 1 });
  gsap.set(prevSection, { zIndex: currentIndex });

  // Wipe direction:
  //   direction  1 = scroll paubos  → next slide mosulod gikan sa UBOS
  //   direction -1 = scroll paibabaw → next slide mosulod gikan sa IBABAW
  const yStart = direction === 1 ? 100 : -100;  // starting position sa next slide
  const yLeave = direction === 1 ? -15 : 15;    // parallax exit para sa prev image
  const yEnter = direction === 1 ? 15 : -15;    // parallax entry para sa next image

  gsap.set(nextOuter, { yPercent: yStart });   // ibutang ang next slide off-screen
  gsap.set(nextInner, { yPercent: -yStart });  // counter-translate para stable ang content
  gsap.set(nextImage, { yPercent: yEnter });   // parallax starting position sa next image

  const tl = gsap.timeline({
    onComplete: () => {
      animating = false; // i-allow na ang next interaction human matapos ang animation
    },
  });

  tl
    // ── I-wipe IN ang next slide ──
    .to(nextOuter, { yPercent: 0, ease: EASE_WIPE, duration: DURATION }, 0)
    .to(nextInner, { yPercent: 0, ease: EASE_WIPE, duration: DURATION }, 0)
    .to(nextImage, { yPercent: 0, ease: EASE_WIPE, duration: DURATION }, 0)

    // ── Parallax push: i-push pahunong ang prev image para ma-feel ang depth ──
    .to(prevImage, { yPercent: yLeave, ease: EASE_WIPE, duration: DURATION }, 0)

    // ── I-exit ang text sa prev slide ──
    .to(
      splitHeadings[prev].chars,
      {
        ...pdefs.leave,
        stagger: { amount: 0.25, from: direction === 1 ? "start" : "end" },
        ease: "power2.in",
        duration: TEXT_DUR * 0.6,
      },
      0, // magsugod sa pulong sa timeline
    )

    // ── I-enter ang text sa next slide (gamay nga delay para ma-overlap nicely) ──
    .fromTo(
      splitHeadings[currentIndex].chars,
      defs.enter,
      {
        ...neutral,
        stagger: { amount: 0.5, from: direction === 1 ? "start" : "end" },
        ease: EASE_TEXT,
        duration: TEXT_DUR,
      },
      DURATION * 0.35, // delay = 35% sa wipe para masabtan ang overlap
    )

    // ── Human matapos ang wipe, i-clean up ang prev slide para maready para sa re-entry ──
    .set(prevSection, { autoAlpha: 0 }, DURATION)
    .set(prevOuter, { yPercent: 100 }, DURATION)
    .set(prevInner, { yPercent: -100 }, DURATION)
    .set(prevImage, { yPercent: 0 }, DURATION);
}

/* ─── Observer: Nag-detect sa Wheel, Touch, ug Drag ──────────── */
// wheelSpeed: -1 = i-invert ang wheel direction para natural ang feel
// onDown = ang scroll direction nga "positive" (pababa physically) → go to PREV slide
// onUp   = ang scroll direction nga "negative" (pataas physically) → go to NEXT slide
Observer.create({
  target: "#slider-container",
  type: "wheel,touch,pointer",
  wheelSpeed: -1,
  onDown: () => {
    // Scroll UP → adto sa prev slide
    if (currentIndex > 0) {
      gotoSlide(currentIndex - 1, -1);
    }
  },
  onUp: () => {
    // Scroll DOWN → adto sa next slide
    if (currentIndex < sections.length - 1) {
      gotoSlide(currentIndex + 1, 1);
    }
  },
  preventDefault: true, // punggan ang default scroll sa browser habang aktibo ang slider
  tolerance: 10,        // minimum movement (px) antes mag-trigger ang event
});

/* ─── Keyboard Support: Arrow keys ug Page keys ──────────────── */
// Active lang kung ang slider mao ang currently visible sa viewport
window.addEventListener("keydown", (e) => {
  const slider = document.getElementById("slider-container");
  const rect = slider.getBoundingClientRect();
  // Kung dili visible ang slider, dili mo-react sa keyboard
  if (rect.top > window.innerHeight || rect.bottom < 0) return;

  if (e.key === "ArrowDown" || e.key === "PageDown") {
    e.preventDefault();
    if (currentIndex < sections.length - 1) gotoSlide(currentIndex + 1, 1);
  }
  if (e.key === "ArrowUp" || e.key === "PageUp") {
    e.preventDefault();
    if (currentIndex > 0) gotoSlide(currentIndex - 1, -1);
  }
});

/* ═══════════════════════════════════════════════════════════════
   HORIZONTAL SLIDER
   Susama sa vertical pero ang wipe kay X-axis (left/right)
   Gi-trigger pinaagi sa GSAP Observer (wheel, touch, drag, keyboard)
═══════════════════════════════════════════════════════════════ */

// — Kolektaon ang mga element sa horizontal slider —
// Gibulag gikan sa vertical para dili mag-conflict ang selections
const hSections = gsap.utils.toArray("#h-slider-container .h-slide");
const hImages = gsap.utils.toArray("#h-slider-container .h-bg");
const hOuterWrappers = gsap.utils.toArray("#h-slider-container .h-outer");
const hInnerWrappers = gsap.utils.toArray("#h-slider-container .h-inner");
const hHeadings = gsap.utils.toArray("#h-slider-container .h-section-heading");

// I-split ang mga heading sa horizontal slider sa individual chars
const hSplitHeadings = hHeadings.map(
  (h) =>
    new SplitText(h, { type: "chars,words,lines", linesClass: "clip-text" }),
);

// — Text anim definitions para sa horizontal slider —
// Katong mga direction kay horizontal-themed (xPercent ang gamiton)
const hTextAnimDefs = [
  // Slide 1 – rise from below
  {
    enter: { autoAlpha: 0, yPercent: 120, xPercent: 0, scale: 1, rotationY: 0 },
    leave: { autoAlpha: 0, yPercent: -120, xPercent: 0, scale: 1, rotationY: 0 },
  },
  // Slide 2 – rush from the right
  {
    enter: { autoAlpha: 0, yPercent: 0, xPercent: 120, scale: 1, rotationY: 0 },
    leave: { autoAlpha: 0, yPercent: 0, xPercent: -120, scale: 1, rotationY: 0 },
  },
  // Slide 3 – scale in
  {
    enter: { autoAlpha: 0, yPercent: 0, xPercent: 0, scale: 0.1, rotationY: 0 },
    leave: { autoAlpha: 0, yPercent: 0, xPercent: 0, scale: 3, rotationY: 0 },
  },
  // Slide 4 – 3-D Y flip
  {
    enter: {
      autoAlpha: 0,
      yPercent: 0,
      xPercent: 0,
      scale: 1,
      rotationY: -90,
      transformOrigin: "50% 50% -60px",
    },
    leave: {
      autoAlpha: 0,
      yPercent: 0,
      xPercent: 0,
      scale: 1,
      rotationY: 90,
      transformOrigin: "50% 50% -60px",
    },
  },
  // Slide 5 – drop from above
  {
    enter: { autoAlpha: 0, yPercent: -120, xPercent: 0, scale: 1, rotationY: 0 },
    leave: { autoAlpha: 0, yPercent: 120, xPercent: 0, scale: 1, rotationY: 0 },
  },
];

/* ─── Initial state: ipakita lang ang unang h-slide ──────────── */
gsap.set(hSections, { autoAlpha: 0 });
gsap.set(hOuterWrappers, { xPercent: 100 });  // naka-park sa tuo (off-screen)
gsap.set(hInnerWrappers, { xPercent: -100 }); // counter-translate

gsap.set(hSections[0], { autoAlpha: 1, zIndex: 1 });
gsap.set(hOuterWrappers[0], { xPercent: 0 });
gsap.set(hInnerWrappers[0], { xPercent: 0 });
gsap.set(hImages[0], { xPercent: 0 });

// Intro animation para sa unang h-slide
gsap.fromTo(hSplitHeadings[0].chars, hTextAnimDefs[0].enter, {
  autoAlpha: 1,
  yPercent: 0,
  xPercent: 0,
  scale: 1,
  rotationY: 0,
  stagger: { amount: 0.6 },
  ease: "power3.out",
  duration: 1,
  delay: 0.3,
});

/* ─── Horizontal Slide Transition Engine ─────────────────────── */
let hCurrentIndex = 0;   // currently visible h-slide
let hAnimating = false; // animation guard

// Gigamit ang SAMA nga DURATION ug EASE values sa vertical slider
// para consistent ang feel sa duha ka sliders
const H_DURATION = 1;
const H_TEXT_DUR = 0.7;
const H_EASE_WIPE = "power2.inOut";
const H_EASE_TEXT = "power3.out";

function gotoHSlide(index, direction) {
  if (hAnimating) return;
  hAnimating = true;

  const prev = hCurrentIndex;
  hCurrentIndex = index;

  const prevSection = hSections[prev];
  const nextSection = hSections[hCurrentIndex];
  const prevOuter = hOuterWrappers[prev];
  const prevInner = hInnerWrappers[prev];
  const nextOuter = hOuterWrappers[hCurrentIndex];
  const nextInner = hInnerWrappers[hCurrentIndex];
  const prevImage = hImages[prev];
  const nextImage = hImages[hCurrentIndex];

  const defs = hTextAnimDefs[hCurrentIndex];
  const pdefs = hTextAnimDefs[prev];
  const neutral = {
    autoAlpha: 1,
    yPercent: 0,
    xPercent: 0,
    scale: 1,
    rotationY: 0,
    transformOrigin: "50% 50%",
  };

  gsap.set(nextSection, { autoAlpha: 1, zIndex: hCurrentIndex + 1 });
  gsap.set(prevSection, { zIndex: hCurrentIndex });

  // Wipe direction:
  //   direction  1 = scroll padong sa right → next slide mosulod gikan sa TUO
  //   direction -1 = scroll padong sa left  → next slide mosulod gikan sa WALA
  const xStart = direction === 1 ? 100 : -100;
  const xLeave = direction === 1 ? -15 : 15;
  const xEnter = direction === 1 ? 15 : -15;

  gsap.set(nextOuter, { xPercent: xStart });
  gsap.set(nextInner, { xPercent: -xStart });
  gsap.set(nextImage, { xPercent: xEnter });

  const tl = gsap.timeline({
    onComplete: () => { hAnimating = false; },
  });

  tl
    // Wipe next IN (horizontal)
    .to(nextOuter, { xPercent: 0, ease: H_EASE_WIPE, duration: H_DURATION }, 0)
    .to(nextInner, { xPercent: 0, ease: H_EASE_WIPE, duration: H_DURATION }, 0)
    .to(nextImage, { xPercent: 0, ease: H_EASE_WIPE, duration: H_DURATION }, 0)

    // Horizontal parallax push sa prev image
    .to(prevImage, { xPercent: xLeave, ease: H_EASE_WIPE, duration: H_DURATION }, 0)

    // Prev text EXIT
    .to(
      hSplitHeadings[prev].chars,
      {
        ...pdefs.leave,
        stagger: { amount: 0.25, from: direction === 1 ? "start" : "end" },
        ease: "power2.in",
        duration: H_TEXT_DUR * 0.6,
      },
      0,
    )

    // Next text ENTER
    .fromTo(
      hSplitHeadings[hCurrentIndex].chars,
      defs.enter,
      {
        ...neutral,
        stagger: { amount: 0.5, from: direction === 1 ? "start" : "end" },
        ease: H_EASE_TEXT,
        duration: H_TEXT_DUR,
      },
      H_DURATION * 0.35,
    )

    // Clean up prev slide human matapos ang wipe
    .set(prevSection, { autoAlpha: 0 }, H_DURATION)
    .set(prevOuter, { xPercent: 100 }, H_DURATION)
    .set(prevInner, { xPercent: -100 }, H_DURATION)
    .set(prevImage, { xPercent: 0 }, H_DURATION);
}

/* ─── Observer para sa Horizontal Slider ─────────────────────── */
// onLeft  = guyod/scroll ngadto sa wala → advance sa next slide (padong sa right)
// onRight = guyod/scroll ngadto sa tuo  → balik sa prev slide
// onUp/onDown = support pud para sa vertical wheel sa horizontal slider
Observer.create({
  target: "#h-slider-container",
  type: "wheel,touch,pointer",
  wheelSpeed: -1,
  onLeft: () => {
    if (hCurrentIndex < hSections.length - 1) gotoHSlide(hCurrentIndex + 1, 1);
  },
  onRight: () => {
    if (hCurrentIndex > 0) gotoHSlide(hCurrentIndex - 1, -1);
  },
  // Vertical wheel pud mo-trigger sa horizontal slide para convenience
  onUp: () => {
    if (hCurrentIndex < hSections.length - 1) gotoHSlide(hCurrentIndex + 1, 1);
  },
  onDown: () => {
    if (hCurrentIndex > 0) gotoHSlide(hCurrentIndex - 1, -1);
  },
  preventDefault: true,
  tolerance: 10,
});

/* ─── Keyboard Support para sa Horizontal Slider ─────────────── */
// Left/Right arrows para sa horizontal navigation
// Up/Down arrows pud mo-work para convenience
window.addEventListener("keydown", (e) => {
  const hSlider = document.getElementById("h-slider-container");
  const rect = hSlider.getBoundingClientRect();
  // Active lang kung visible ang h-slider sa viewport
  if (rect.top > window.innerHeight || rect.bottom < 0) return;

  if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
    e.preventDefault();
    if (hCurrentIndex < hSections.length - 1) gotoHSlide(hCurrentIndex + 1, 1);
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
    e.preventDefault();
    if (hCurrentIndex > 0) gotoHSlide(hCurrentIndex - 1, -1);
  }
});
