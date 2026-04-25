(function () {

  // — I-register ang GSAP plugins nga gigamit sa kini nga component —
  gsap.registerPlugin(ScrollTrigger, Flip);

  // — Early exit kung wala ang gallery sa DOM —
  const galleryElement = document.querySelector("#gallery-8");
  if (!galleryElement) return;

  // — Respect prefers-reduced-motion —
  // Kung nag-prefer ang user og reduced motion, i-skip ang scroll animation.
  // Ang CSS @media query na ang nag-handle sa final expanded state display.
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  // — flipCtx: nagtipig sa GSAP context para ma-revert kung mag-resize ang window —
  // Gikinahanglan ni para ma-cleanup ang daan nga ScrollTrigger + Flip
  // antes mag-create og bag-o (para walay mag-stack nga duplicate animations)
  let flipCtx;

  // — Scoped resize timer (dili na global variable) —
  let resizeTimer;

  // — createTween: ang main function nga nag-setup sa buong scroll animation —
  // Gitawag sa load ug pag-resize sa window (debounced)
  const createTween = () => {
    const galleryItems = galleryElement.querySelectorAll(".gallery__item");

    // Kung naay existing context, i-revert una (para ma-cleanup ang daan nga tween)
    flipCtx && flipCtx.revert();

    // I-ensure nga naa sa initial (bento) state ang gallery before mag-capture og state
    galleryElement.classList.remove("gallery--final");

    // — Ang GSAP context mag-track sa tanan nga animations ug ScrollTriggers dinhi —
    // Para pag-revert, ma-cleanup tanan sa usa ka lakang
    flipCtx = gsap.context(() => {

      // — Flip State Capture Technique —
      // 1. Temporaryo nga i-add ang final class para makita sa browser ang final layout
      galleryElement.classList.add("gallery--final");
      // 2. I-capture ang final position/size sa matag gallery item
      const flipState = Flip.getState(galleryItems);
      // 3. I-remove ang final class para mabalik sa initial bento layout
      galleryElement.classList.remove("gallery--final");
      // Result: si Flip karon nahibaw-an ang "start" (bento) ug "end" (final) positions

      // — I-create ang Flip animation gikan sa captured state —
      // expoScale ease: mo-feel og dramatic zoom habang nag-expand ang grid
      const flip = Flip.to(flipState, {
        simple: true,
        ease: "expoScale(1, 5)", // gikan sa easepack.min.js
      });

      // — I-attach ang Flip animation sa usa ka scroll-scrubbed timeline —
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: galleryElement,
          start: "center center",        // mag-sugod pag-center ang gallery sa viewport
          end: "+=100%",                 // mag-end human ma-scroll og 100% ang viewport height
          scrub: 1,                      // ang scroll position = animation progress (1 second smoothing)
          pin: galleryElement.parentNode, // i-pin ang .gallery-wrap habang nag-animate
          anticipatePin: 1,              // nag-pre-compute sa pin BEFORE pa ma-reach ang trigger point
          // markers: true,             // ← i-uncomment para makita ang ScrollTrigger debug markers
        },
      });

      // I-add ang flip animation ngadto sa pinned timeline
      tl.add(flip);

      // — Cleanup function: gitawag sa Flip/GSAP pag ma-revert ang context —
      // I-clear ang inline styles sa matag gallery item para mabalik sa CSS defaults
      return () => gsap.set(galleryItems, { clearProps: "all" });
    });
  };

  // — I-run ang createTween sa page load —
  createTween();

  // — I-re-run ang createTween pag mag-resize ang window —
  // Gikinahanglan ni kay ang grid dimensions kay viewport-based (vw/vh)
  // Debounced og 300ms para dili mubuhag og daghang beses habang nag-resize
  // passive: true = nagsulti sa browser nga dili namo tawgon ang preventDefault()
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(createTween, 300);
  }, { passive: true });

})();
