/* ============================================================
   Preloader Transition
   Dependencies: GSAP (gsap.min.js), imagesLoaded
   ============================================================ */

// Respect user's motion preference (accessibility)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const images = document.querySelectorAll("img");
let isLoaded = false;
let isLoadingAnimationEnd = false;

// Track image loading via imagesLoaded library
const imgLoad = imagesLoaded(images);

/* ------------------------------------------------------------
   SVG mask wipe animation (the white shape that sweeps across)
   ------------------------------------------------------------ */
const maskAnimation = () => {
  const tl = gsap.timeline();
  const start = "M 0 100 V 50 Q 50 0 100 50 V 100 z";
  const end = "M 0 100 V 0 Q 50 0 100 0 V 100 z";

  gsap.set(".mask", { autoAlpha: 1 });

  tl.to(".path", {
    duration: 0.8,
    attr: { d: start },
    ease: "power2.in"
  }).to(".path", {
    duration: 0.4,
    attr: { d: end },
    ease: "power2.out"
  });

  return tl;
};

/* ------------------------------------------------------------
   Slide the loading image upward out of view
   ------------------------------------------------------------ */
const loadingAnimationOut = () => {
  const tl = gsap.timeline();

  tl.to(".loading", {
    autoAlpha: 0,         // hides overlay for screen readers once it leaves
    duration: 0.01,
    delay: 1.1            // fire just after image exits
  });

  tl.to(".loading-image", {
    y: -window.innerHeight,
    duration: 1.3,
    ease: "power2.inOut"
  }, 0);

  return tl;
};

/* ------------------------------------------------------------
   Main entrance: mask wipe + loading out + page reveal
   ------------------------------------------------------------ */
const entranceAnimation = () => {
  // Skip animation entirely for reduced-motion preference
  if (prefersReducedMotion) {
    gsap.set(".loading", { autoAlpha: 0 });
    gsap.set(".page", { opacity: 1 });
    return;
  }

  const tl = gsap.timeline();

  tl.add(maskAnimation())
    .add(loadingAnimationOut(), 0.2)
    .to(".page", {
      opacity: 1,
      duration: 0.3
    }, 0.8)
    .from(".image", {
      duration: 1,
      opacity: 0,
      y: 60,          // reduced from 100 — feels snappier, less layout-shifting
      stagger: 0.15,
      ease: "power2.out"
    }, 0.85);
};

/* ------------------------------------------------------------
   Loading screen entrance animation
   ------------------------------------------------------------ */
const loadingAnimation = () => {
  if (prefersReducedMotion) return; // skip for reduced-motion

  gsap
    .timeline({
      onComplete: () => {
        isLoadingAnimationEnd = true;
        if (isLoaded) entranceAnimation();
      }
    })
    .from(".loading-image", {
      y: window.innerHeight, // FIX: was yPercent which expects %, not px
      duration: 1.5,
      ease: "power2.out"
    }, 0.5);
};

/* ------------------------------------------------------------
   Boot sequence
   ------------------------------------------------------------ */
loadingAnimation();

imgLoad.on("always", function () {
  isLoaded = true;

  // If loading animation already finished, run entrance immediately
  if (isLoadingAnimationEnd || prefersReducedMotion) {
    entranceAnimation();
  }
});

