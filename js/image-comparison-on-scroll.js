(function () {

  // — I-register ang ScrollTrigger plugin para sa GSAP —
  gsap.registerPlugin(ScrollTrigger);

  // — Respect prefers-reduced-motion —
  // Kung nag-prefer ang user og reduced motion, i-skip ang animation entirely.
  // Ang CSS @media query na ang nag-handle sa static display (afterImage fully revealed).
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* ═══════════════════════════════════════════════════════════════
     IMAGE COMPARISON ON SCROLL — Clip Reveal (Counter-Animation)

     ─ .afterImage container: xPercent 100 → 0 (slides in from right)
     ─ .afterImage img: xPercent -100 → 0 (counter-moves to stay stationary)
     ─ Result: image appears stationary while the clip boundary moves
  ═══════════════════════════════════════════════════════════════ */
  gsap.utils.toArray(".comparisonSection").forEach((section) => {

    const afterImage = section.querySelector(".afterImage");
    const afterImg = section.querySelector(".afterImage img");

    // Null-check: exit this iteration kung wala ang expected elements
    if (!afterImage || !afterImg) return;

    // — I-set ang initial state via GSAP para mapugngan ang FOUC —
    gsap.set(afterImage, { xPercent: 100, x: 0 });
    gsap.set(afterImg, { xPercent: -100, x: 0 });

    // — I-create ang scroll-pinned timeline para sa reveal —
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "center center",
        // end = section width: 1px horizontal reveal = 1px vertical scroll
        end: () => "+=" + section.offsetWidth,
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        // markers: true,
      },
      defaults: { ease: "none" },
    });

    // Phase 1: .afterImage container slides in from right
    tl.fromTo(
      afterImage,
      { xPercent: 100, x: 0 },
      { xPercent: 0 },
    )

      // Phase 2 (simultaneous): counter-animate the img to stay stationary
      .fromTo(
        afterImg,
        { xPercent: -100, x: 0 },
        { xPercent: 0 },
        0, // start at same position in timeline as Phase 1
      );
  });

})();
