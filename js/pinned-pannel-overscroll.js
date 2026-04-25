(function () {

  // — I-register ang ScrollTrigger plugin para sa GSAP —
  gsap.registerPlugin(ScrollTrigger);

  // — Kolektaon ang tanan nga .section elements —
  const panels = gsap.utils.toArray(".section");
  if (!panels.length) return; // early exit kung wala sa DOM

  // — Respect prefers-reduced-motion —
  // Ang CSS @media query na ang nag-handle sa static display.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // — Ang pinakaulahi nga panel (Section 4) dili mag-scale out —
  // Mao ni ang "destination" — i-pop para ma-exclude sa animation loop
  panels.pop();

  // — Cache ang viewport height once — avoid repeated DOM reads sa loop —
  const windowHeight = window.innerHeight;

  panels.forEach((panel) => {

    const innerpanel = panel.querySelector(".section-inner");
    if (!innerpanel) return;

    // — Sukdon ang overflow sa content vs viewport —
    const panelHeight = innerpanel.offsetHeight;
    const difference = panelHeight - windowHeight;

    /* ── fakeScrollRatio Calculation ──────────────────────────────
       Kung ang content mas taas kaysa viewport, ang ratio nagtino
       kung pila ka porsyento sa timeline ang gigahin para sa fake-scroll
       BEFORE mag-scale out ang panel.

       Formula: difference / (difference + windowHeight)
       → difference = 0: ratio = 0 (no fake-scroll)
       → difference = 500, windowHeight = 800: ratio ≈ 0.38
    ─────────────────────────────────────────────────────────────── */
    const fakeScrollRatio =
      difference > 0 ? difference / (difference + windowHeight) : 0;

    // — I-extend ang scroll distance para ma-sync ang sunod nga section —
    if (fakeScrollRatio) {
      panel.style.marginBottom = panelHeight * fakeScrollRatio + "px";
    }

    // — I-create ang ScrollTrigger-pinned timeline para sa kini nga panel —
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: panel,
        start: "bottom bottom",
        end: () =>
          fakeScrollRatio ? `+=${innerpanel.offsetHeight}` : "bottom top",
        pinSpacing: false,
        pin: true,
        scrub: 1,
        // markers: true,
      },
    });

    /* ── Phase 1: Fake-Scroll (para sa overflowing content sections) ──
       Kung ang content mas taas kaysa viewport, ang .section-inner
       mag-scroll pataas BEFORE mag-scale out ang panel.
    ────────────────────────────────────────────────────────────── */
    if (fakeScrollRatio) {
      tl.to(innerpanel, {
        yPercent: -100,
        y: windowHeight,
        duration: 1 / (1 - fakeScrollRatio) - 1,
        ease: "none",
      });
    }

    /* ── Phase 2: Scale + Fade Out ────────────────────────────────
       Human ma-complete ang fake-scroll, ang panel mag-scale down
       ug mag-fade out para reveal ang sunod nga section.
    ────────────────────────────────────────────────────────────── */
    tl
      .fromTo(
        panel,
        { scale: 1, opacity: 1 },
        { scale: 0.9, opacity: 0.1, duration: 0.9 },
      )
      .to(panel, { opacity: 0, duration: 0.1 });
  });

})();
