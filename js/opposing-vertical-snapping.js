(function () {

  // — I-register ang ScrollTrigger plugin —
  gsap.registerPlugin(ScrollTrigger);

  // — Kuhaon ang mga key elements gikan sa DOM —
  const verticalContainer = document.getElementById("verticalContainer");

  if (!verticalContainer) return; // Null check

  const leftSection = verticalContainer.querySelector(".left-section");
  const rightSection = verticalContainer.querySelector(".right-section");

  if (!leftSection || !rightSection) return; // Null checks

  // — Respect prefers-reduced-motion —
  // Kung nag-prefer ang user og reduced motion, i-skip ang scroll animation.
  // Ang CSS na ang mag-handle sa pag-display niini as normal columns.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* ═══════════════════════════════════════════════════════════════
     OPPOSING VERTICAL SNAPPING
     Ang duha ka columns (left ug right) nag-scroll sa KABALIGTARAN nga direksyon:
     → Left column:  nag-scroll PABABA (y: 0 → negative = panels mo-move up)
     → Right column: nag-scroll PAIBABAW (y: negative → 0 = panels mo-move up from below)
  ═══════════════════════════════════════════════════════════════ */

  // — I-calculate ang snap points para sa 5 panels —
  const containers = gsap.utils.toArray(".left-section .block");
  const snapPoints = containers.map((_, i) => i / (containers.length - 1));

  window.addEventListener("DOMContentLoaded", () => {

    /* ── Initial Right Column Position ─────────────────────────────
       Ang right column mag-sugod sa UBOS sa visible area.
       Ang JS mag-calculate niini automatically (e.g. 100vh - 500vh = -400vh)
    ─────────────────────────────────────────────────────────────── */
    gsap.set(rightSection, {
      y: window.innerHeight - leftSection.clientHeight,
    });

    gsap
      .timeline({
        defaults: {
          ease: "none", // linear ease — scrub controlled
        },
        scrollTrigger: {
          trigger: verticalContainer,
          start: "top top",
          // Dynamic end: mag-adapt sa dimensions para sa 5 panels
          end: () => `+=${leftSection.scrollHeight - window.innerHeight}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          scrub: 1,
          snap: snapPoints,
        },
      })
      // Phase 1: Left column mag-scroll PABABA
      .to(leftSection, {
        y: window.innerHeight - leftSection.clientHeight,
      })
      // Phase 2: Right column mag-scroll PAIBABAW (sabay sa Phase 1)
      .to(
        rightSection,
        { y: 0 },
        0, // sabay sa Phase 1
      );
  });

})();
