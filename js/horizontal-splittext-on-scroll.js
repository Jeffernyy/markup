/**
 * Optimized GSAP Horizontal SplitText Animation
 * - Performance: Utilizes gsap.context() for clean memory allocation and scoping.
 * - Performance: Implements will-change hinting dynamically and fastScrollEnd.
 * - Accessibility: Implements prefers-reduced-motion media query.
 * - Best Practices: Defers execution until DOM load.
 */

document.addEventListener("DOMContentLoaded", () => {
  // Defensive check to ensure plugins exist
  if (typeof gsap === "undefined" || typeof SplitText === "undefined" || typeof ScrollTrigger === "undefined") {
    console.warn("GSAP, SplitText, or ScrollTrigger missing.");
    return;
  }

  gsap.registerPlugin(SplitText, ScrollTrigger);

  // Use gsap.context for robust management (best practice for cleanup)
  const ctx = gsap.context(() => {
    const wrapper = document.querySelector(".Horizontal");
    const text = document.querySelector(".Horizontal__text");

    if (!wrapper || !text) return;

    // Check motion preference for a11y
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Create split text instance (new SplitText is the modern standard)
    const split = new SplitText(text, { type: "chars, words" });

    if (!split.chars || split.chars.length === 0) return;

    // Performance: Provide compositing hints for smoother frame rates
    gsap.set(text, { willChange: "transform" });

    // Foundation scroll timeline
    const scrollTween = gsap.to(text, {
      xPercent: -100,
      ease: "none",
      scrollTrigger: {
        trigger: wrapper,
        pin: true,
        end: "+=5000px",
        scrub: 1,
        // Performance: prevents logic build-up on fast scroll
        fastScrollEnd: true,
      }
    });

    // Skip chaotic character animations for accessibility/motion sickness
    if (!prefersReducedMotion) {
      split.chars.forEach((char) => {
        gsap.from(char, {
          yPercent: "random(-200, 200)",
          rotation: "random(-20, 20)",
          ease: "back.out(1.2)",
          scrollTrigger: {
            trigger: char,
            containerAnimation: scrollTween,
            start: "left 100%",
            end: "left 30%",
            scrub: 1,
            // Performance: resolves end states quickly on fast scrolls without visual glitching
            fastScrollEnd: true,
          }
        });
      });
    }
  });

  // Best Practice: Handle viewport resizing efficiently
  let resizeTimeout;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250); // 250ms debounce
  });

  // Example cleanup if used in SPA / frameworks:
  // return () => ctx.revert();
});
