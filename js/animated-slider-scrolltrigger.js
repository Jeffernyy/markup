(function () {

  // — I-register ang GSAP plugins —
  gsap.registerPlugin(ScrollTrigger, SplitText);

  // — Null-checks: exit early kung wala ang sliders sa DOM —
  const sliderContainer = document.getElementById("slider-container");
  const hSliderContainer = document.getElementById("h-slider-container");
  if (!sliderContainer || !hSliderContainer) return;

  // — Respect prefers-reduced-motion —
  // CSS already shows all slides statically via @media query.
  // JS skips animation setup entirely.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* ═══════════════════════════════════════════════════════════════
     VERTICAL SLIDER
     Scroll progress (0–1) gi-map ngadto sa slide index.
     ScrollTrigger ang nag-pin sa slider ug nag-detect sa scroll direction.
  ═══════════════════════════════════════════════════════════════ */

  const sections = gsap.utils.toArray("#slider-container section");
  const images = gsap.utils.toArray("#slider-container .bg");
  const outerWrappers = gsap.utils.toArray("#slider-container .outer");
  const innerWrappers = gsap.utils.toArray("#slider-container .inner");
  const headings = gsap.utils.toArray("#slider-container .section-heading");

  // I-split ang matag heading ngadto sa individual chars para sa per-char animation
  // linesClass: "clip-text" = mag-wrap ang matag linya sa overflow:hidden div
  const splitHeadings = headings.map(
    h => new SplitText(h, { type: "chars,words,lines", linesClass: "clip-text" })
  );

  // Enter/leave animation definitions — lain-laing style per slide
  const textAnimDefs = [
    // Slide 1 – rise from below
    {
      enter: { autoAlpha: 0, yPercent: 120, xPercent: 0, scale: 1, rotationX: 0 },
      leave: { autoAlpha: 0, yPercent: -120, xPercent: 0, scale: 1, rotationX: 0 },
    },
    // Slide 2 – rush from left
    {
      enter: { autoAlpha: 0, yPercent: 0, xPercent: -120, scale: 1, rotationX: 0 },
      leave: { autoAlpha: 0, yPercent: 0, xPercent: 120, scale: 1, rotationX: 0 },
    },
    // Slide 3 – scale in from nothing
    {
      enter: { autoAlpha: 0, yPercent: 0, xPercent: 0, scale: 0.1, rotationX: 0 },
      leave: { autoAlpha: 0, yPercent: 0, xPercent: 0, scale: 3, rotationX: 0 },
    },
    // Slide 4 – 3D flip from top (X-axis)
    {
      enter: { autoAlpha: 0, yPercent: 0, xPercent: 0, scale: 1, rotationX: -90, transformOrigin: "50% 50% -60px" },
      leave: { autoAlpha: 0, yPercent: 0, xPercent: 0, scale: 1, rotationX: 90, transformOrigin: "50% 50% -60px" },
    },
    // Slide 5 – drop from above
    {
      enter: { autoAlpha: 0, yPercent: -120, xPercent: 0, scale: 1, rotationX: 0 },
      leave: { autoAlpha: 0, yPercent: 120, xPercent: 0, scale: 1, rotationX: 0 },
    },
  ];

  // Initial state: hide all, show only slide 0 instantly
  gsap.set(sections, { autoAlpha: 0 });
  gsap.set(outerWrappers, { yPercent: 100 });
  gsap.set(innerWrappers, { yPercent: -100 });

  gsap.set(sections[0], { autoAlpha: 1, zIndex: 1 });
  gsap.set(outerWrappers[0], { yPercent: 0 });
  gsap.set(innerWrappers[0], { yPercent: 0 });
  gsap.set(images[0], { yPercent: 0 });

  // Intro: animate text of first slide on load
  gsap.fromTo(
    splitHeadings[0].chars,
    textAnimDefs[0].enter,
    {
      autoAlpha: 1, yPercent: 0, xPercent: 0, scale: 1, rotationX: 0,
      stagger: { amount: 0.6 },
      ease: "power3.out",
      duration: 1,
      delay: 0.3,
    }
  );

  // Slide state tracking
  let currentIndex = 0;
  let animating = false;

  const DURATION = 1;
  const TEXT_DUR = 0.7;
  const EASE_WIPE = "power2.inOut";
  const EASE_TEXT = "power3.out";

  function gotoSlide(index, direction) {
    if (animating) return;
    animating = true;

    const prev = currentIndex;
    currentIndex = index;

    const prevSection = sections[prev];
    const nextSection = sections[currentIndex];
    const prevOuter = outerWrappers[prev];
    const prevInner = innerWrappers[prev];
    const nextOuter = outerWrappers[currentIndex];
    const nextInner = innerWrappers[currentIndex];
    const prevImage = images[prev];
    const nextImage = images[currentIndex];
    const defs = textAnimDefs[currentIndex];
    const pdefs = textAnimDefs[prev];
    const neutral = { autoAlpha: 1, yPercent: 0, xPercent: 0, scale: 1, rotationX: 0, transformOrigin: "50% 50%" };

    gsap.set(nextSection, { autoAlpha: 1, zIndex: currentIndex + 1 });
    gsap.set(prevSection, { zIndex: currentIndex });

    // direction 1 = scroll down → next slides in from below
    // direction -1 = scroll up → next slides in from above
    const yStart = direction === 1 ? 100 : -100;
    const yLeave = direction === 1 ? -15 : 15;
    const yEnter = direction === 1 ? 15 : -15;

    gsap.set(nextOuter, { yPercent: yStart });
    gsap.set(nextInner, { yPercent: -yStart });
    gsap.set(nextImage, { yPercent: yEnter });

    const tl = gsap.timeline({
      onComplete: () => { animating = false; }
    });

    tl.to(nextOuter, { yPercent: 0, ease: EASE_WIPE, duration: DURATION }, 0)
      .to(nextInner, { yPercent: 0, ease: EASE_WIPE, duration: DURATION }, 0)
      .to(nextImage, { yPercent: 0, ease: EASE_WIPE, duration: DURATION }, 0)
      .to(prevImage, { yPercent: yLeave, ease: EASE_WIPE, duration: DURATION }, 0)
      .to(splitHeadings[prev].chars, {
        ...pdefs.leave,
        stagger: { amount: 0.25, from: direction === 1 ? "start" : "end" },
        ease: "power2.in",
        duration: TEXT_DUR * 0.6,
      }, 0)
      .fromTo(
        splitHeadings[currentIndex].chars,
        defs.enter,
        {
          ...neutral,
          stagger: { amount: 0.5, from: direction === 1 ? "start" : "end" },
          ease: EASE_TEXT,
          duration: TEXT_DUR,
        },
        DURATION * 0.35
      )
      .set(prevSection, { autoAlpha: 0 }, DURATION)
      .set(prevOuter, { yPercent: 100 }, DURATION)
      .set(prevInner, { yPercent: -100 }, DURATION)
      .set(prevImage, { yPercent: 0 }, DURATION);
  }

  // Pin the slider and map scroll progress → slide index
  ScrollTrigger.create({
    trigger: "#slider-container",
    start: "top top",
    end: () => `+=${sections.length * window.innerHeight}`,
    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
    // markers: true,
    onUpdate(self) {
      const target = Math.min(
        Math.floor(self.progress * sections.length),
        sections.length - 1
      );
      if (target !== currentIndex) {
        gotoSlide(target, self.direction);
      }
    },
  });

  // Keyboard navigation: Arrow + Page keys
  // Active only when vertical slider is pinned (at viewport top)
  window.addEventListener("keydown", (e) => {
    const rect = sliderContainer.getBoundingClientRect();
    if (rect.top > 1 || rect.bottom < window.innerHeight - 1) return;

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
     Same architecture as vertical — wipe direction is X-axis.
  ═══════════════════════════════════════════════════════════════ */

  const hSections = gsap.utils.toArray("#h-slider-container section");
  const hImages = gsap.utils.toArray("#h-slider-container .h-bg");
  const hOuterWrappers = gsap.utils.toArray("#h-slider-container .h-outer");
  const hInnerWrappers = gsap.utils.toArray("#h-slider-container .h-inner");
  const hHeadings = gsap.utils.toArray("#h-slider-container .h-section-heading");

  const hSplitHeadings = hHeadings.map(
    h => new SplitText(h, { type: "chars,words,lines", linesClass: "clip-text" })
  );

  const hTextAnimDefs = [
    // Slide 1 – rush in from right
    {
      enter: { autoAlpha: 0, xPercent: 120, yPercent: 0, scale: 1, rotationY: 0 },
      leave: { autoAlpha: 0, xPercent: -120, yPercent: 0, scale: 1, rotationY: 0 },
    },
    // Slide 2 – scale in
    {
      enter: { autoAlpha: 0, xPercent: 0, yPercent: 0, scale: 0.1, rotationY: 0 },
      leave: { autoAlpha: 0, xPercent: 0, yPercent: 0, scale: 3, rotationY: 0 },
    },
    // Slide 3 – rush in from left
    {
      enter: { autoAlpha: 0, xPercent: -120, yPercent: 0, scale: 1, rotationY: 0 },
      leave: { autoAlpha: 0, xPercent: 120, yPercent: 0, scale: 1, rotationY: 0 },
    },
    // Slide 4 – 3D flip on Y axis
    {
      enter: { autoAlpha: 0, xPercent: 0, yPercent: 0, scale: 1, rotationY: -90, transformOrigin: "50% 50% -60px" },
      leave: { autoAlpha: 0, xPercent: 0, yPercent: 0, scale: 1, rotationY: 90, transformOrigin: "50% 50% -60px" },
    },
    // Slide 5 – drop from above
    {
      enter: { autoAlpha: 0, xPercent: 0, yPercent: -120, scale: 1, rotationY: 0 },
      leave: { autoAlpha: 0, xPercent: 0, yPercent: 120, scale: 1, rotationY: 0 },
    },
  ];

  gsap.set(hSections, { autoAlpha: 0 });
  gsap.set(hOuterWrappers, { xPercent: 100 });
  gsap.set(hInnerWrappers, { xPercent: -100 });

  gsap.set(hSections[0], { autoAlpha: 1, zIndex: 1 });
  gsap.set(hOuterWrappers[0], { xPercent: 0 });
  gsap.set(hInnerWrappers[0], { xPercent: 0 });
  gsap.set(hImages[0], { xPercent: 0 });

  gsap.fromTo(
    hSplitHeadings[0].chars,
    hTextAnimDefs[0].enter,
    {
      autoAlpha: 1, xPercent: 0, yPercent: 0, scale: 1, rotationY: 0,
      stagger: { amount: 0.6 },
      ease: "power3.out",
      duration: 1,
      delay: 0.3,
    }
  );

  let hCurrentIndex = 0;
  let hAnimating = false;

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
    const neutral = { autoAlpha: 1, xPercent: 0, yPercent: 0, scale: 1, rotationY: 0, transformOrigin: "50% 50%" };

    // direction 1 = scroll right → next slides in from right
    // direction -1 = scroll left → next slides in from left
    const xStart = direction === 1 ? 100 : -100;
    const xLeave = direction === 1 ? -15 : 15;
    const xEnter = direction === 1 ? 15 : -15;

    gsap.set(nextSection, { autoAlpha: 1, zIndex: hCurrentIndex + 1 });
    gsap.set(prevSection, { zIndex: hCurrentIndex });
    gsap.set(nextOuter, { xPercent: xStart });
    gsap.set(nextInner, { xPercent: -xStart });
    gsap.set(nextImage, { xPercent: xEnter });

    const tl = gsap.timeline({
      onComplete: () => { hAnimating = false; }
    });

    tl.to(nextOuter, { xPercent: 0, ease: EASE_WIPE, duration: DURATION }, 0)
      .to(nextInner, { xPercent: 0, ease: EASE_WIPE, duration: DURATION }, 0)
      .to(nextImage, { xPercent: 0, ease: EASE_WIPE, duration: DURATION }, 0)
      .to(prevImage, { xPercent: xLeave, ease: EASE_WIPE, duration: DURATION }, 0)
      .to(hSplitHeadings[prev].chars, {
        ...pdefs.leave,
        stagger: { amount: 0.25, from: direction === 1 ? "start" : "end" },
        ease: "power2.in",
        duration: TEXT_DUR * 0.6,
      }, 0)
      .fromTo(
        hSplitHeadings[hCurrentIndex].chars,
        defs.enter,
        {
          ...neutral,
          stagger: { amount: 0.5, from: direction === 1 ? "start" : "end" },
          ease: EASE_TEXT,
          duration: TEXT_DUR,
        },
        DURATION * 0.35
      )
      .set(prevSection, { autoAlpha: 0 }, DURATION)
      .set(prevOuter, { xPercent: 100 }, DURATION)
      .set(prevInner, { xPercent: -100 }, DURATION)
      .set(prevImage, { xPercent: 0 }, DURATION);
  }

  ScrollTrigger.create({
    trigger: "#h-slider-container",
    start: "top top",
    end: () => `+=${hSections.length * window.innerHeight}`,
    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
    // markers: true,
    onUpdate(self) {
      const target = Math.min(
        Math.floor(self.progress * hSections.length),
        hSections.length - 1
      );
      if (target !== hCurrentIndex) {
        gotoHSlide(target, self.direction);
      }
    },
  });

})();
