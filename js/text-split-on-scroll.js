(function () {

  // — I-register ang GSAP plugins —
  gsap.registerPlugin(SplitText, ScrollTrigger);

  // — Respect prefers-reduced-motion —
  // Kung nag-prefer ang user og reduced motion, i-skip tanan nga animations.
  // Ang CSS @media query na ang nag-handle sa .split opacity reveal.
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // — I-set ang opacity:1 sa tanan nga .split elements dayon —
  // Ang opacity:0 nakabutang sa CSS para mapugongan ang FOUC.
  // Ang GSAP ang mag-control sa visibility gikan karon.
  gsap.set(".split", { opacity: 1 });

  // — Early exit kung wala'y content o nag-prefer og reduced motion —
  if (prefersReducedMotion) return;

  /* ─── Animation Definitions ────────────────────────────────────
     Matag animation type kay naay kaugalingong "from" state.
     Ang JS mag-read sa data-animation attribute sa matag .container
     para ma-match ang usa ka animation gikan sa map.
  ─────────────────────────────────────────────────────────────── */
  const animations = {
    // Slide Up: ang mga linya mosaka gikan sa ubos sa mask
    "slide-up": { yPercent: 120 },
    // Slide Down: ang mga linya manaog gikan sa ibabaw sa mask
    "slide-down": { yPercent: -120 },
    // Skew: ang mga linya mosaka ug mag-rotate sa X-axis (3D editorial feel)
    skew: {
      yPercent: 100,
      rotationX: 45,
      transformOrigin: "0% 50% -20",
    },
    // Fade: ang mga linya mag-fade in ug gamay nga mosaka (subtler effect)
    fade: {
      opacity: 0,
      yPercent: 40,
    },
  };

  /* ─── Main Setup: Huwaton ang fonts antes mag-split ────────────
     Ngano fonts.ready?
     → Kung dili pa loaded ang fonts pag ma-call ang SplitText,
       ang character widths dili pa accurate → sayop ang line breaks.
  ─────────────────────────────────────────────────────────────── */
  document.fonts.ready.then(() => {

    /* ── Section 1: Scroll-Driven Line Reveals ──────────────── */
    const containers = gsap.utils.toArray(".container");
    if (!containers.length) return;

    containers.forEach((container) => {
      const text = container.querySelector(".split");
      if (!text) return;

      const animationType = container.dataset.animation || "slide-up";
      const fromVars = animations[animationType] || animations["slide-up"];

      SplitText.create(text, {
        type: "words,lines",
        mask: "lines",     // clips content sa gawas sa line boundary
        linesClass: "line",
        autoSplit: true,   // mag-re-split pag mag-resize ang window
        onSplit: (instance) => {
          return gsap.from(instance.lines, {
            ...fromVars,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: {
              trigger: container,
              // markers: true,
              scrub: 1,
              start: "top 75%", // mag-start pag 25% gikan sa bottom sa viewport
              end: "top 50%",   // ma-complete pag naka-center na sa viewport
            },
          });
        },
      });
    });

    /* ── Section 2: Pin-Fall Effect ─────────────────────────── */
    // Phase 1: matag pulong mo-slide in gikan sa katuo, staggered
    // Phase 2: matag letra mag-scatter ug mahulog (gravity + spin)
    const pinFallSections = gsap.utils.toArray(".pin-fall-section");

    pinFallSections.forEach((section) => {
      const text = section.querySelector(".pin-fall-text");
      if (!text) return;

      SplitText.create(text, {
        type: "chars,words",
        charsClass: "char",
        wordsClass: "word",
        autoSplit: true,
        onSplit: (instance) => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              pin: true,
              scrub: 1.5,
              start: "top top",
              end: "+=500%",
              // markers: true,
            },
          });

          // Phase 1: matag pulong mo-slide in gikan sa tuo
          // Functional value = ma-recalculate sa resize, dili hardcoded
          tl.from(instance.words, {
            x: () => window.innerWidth * 1.5,
            opacity: 0,
            ease: "none",
            duration: 1,
            stagger: { each: 0.06, from: "start" },
          });

          // Phase 2: matag letra mag-scatter ug mahulog pababa
          tl.to(instance.chars, {
            y: () => window.innerHeight + gsap.utils.random(200, 500),
            rotation: () => gsap.utils.random(-150, 150),
            opacity: 0,
            ease: "none",
            duration: 1.5,
            stagger: { each: 0.07, from: "random" },
          });

          return tl;
        },
      });
    });

  }); // end document.fonts.ready.then()

})();
