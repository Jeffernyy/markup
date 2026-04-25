// — I-register ang duha ka GSAP plugins —
// ScrollTrigger = nag-tie sa animations sa scroll position
// ScrollSmoother = nag-provide og smooth, inertia-based scrolling (GSAP Club plugin)
gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

/* ═══════════════════════════════════════════════════════════════
   SCROLLSMOOTHER SETUP
   Nag-create og smooth scroll experience pinaagi sa #smooth-wrapper
   ug #smooth-content structure.

   Kini nga duha ka divs GIKINAHANGLAN ni ScrollSmoother:
   → #smooth-wrapper: ang visible, fixed-position viewport shell
   → #smooth-content: ang actual content nga gi-translate via transform

   smooth: 2 = 2 seconds nga inertia/lag sa BISAN UNSANG scroll event
   (mas taas = mas "buttery" pero mas delayed ang response)
═══════════════════════════════════════════════════════════════ */
const smoother = ScrollSmoother.create({
  wrapper: "#smooth-wrapper",
  content: "#smooth-content",
  smooth: 2,               // inertia duration sa scroll response (seconds)
  normalizeScroll: true,   // i-normalize ang scroll events sa all devices para consistent ang behavior
  // (labi na sa mobile — nagtanggal sa browser scroll quirks)
  ignoreMobileResize: true, // dili mag-recalculate pag nag-hide/show ang mobile URL bar
  // (nakalikay og jarring re-layout habang nag-scroll ang user sa mobile)
  preventDefault: true,    // i-prevent ang native scroll sa underlying page
  // (ang ScrollSmoother ang exclusive nga mag-handle sa tanan nga scroll)
});

/* ═══════════════════════════════════════════════════════════════
   HORIZONTAL SCROLL GALLERIES
   Para sa matag .horiz-gallery-wrapper:
   → I-pin ang wrapper sa viewport
   → I-move ang .horiz-gallery-strip padulong sa wala (negative x)
     base sa scroll progress

   Resulta: ang vertical scroll sa user = horizontal movement sa gallery
═══════════════════════════════════════════════════════════════ */
if (document.getElementById("portfolio")) {

  // I-kolekta ang tanan nga horizontal gallery sections
  // (Supports multiple galleries sa usa ka page)
  const horizontalSections = gsap.utils.toArray(".horiz-gallery-wrapper");

  horizontalSections.forEach(function (sec) {

    // Ang strip = ang actual nga row sa mga images (ang gi-animate sa GSAP)
    const pinWrap = sec.querySelector(".horiz-gallery-strip");

    // — Viewport-dependent measurements —
    // Gitago sulod sa refresh() para ma-recalculate pag mag-resize ang window
    let pinWrapWidth;          // total width sa tanan nga images (scrollWidth)
    let horizontalScrollLength; // kung pila ka pixels ang kinahanglan mag-scroll padulong sa wala

    /* ── refresh(): Recalculate dimensions ─────────────────────
       Gitawag sa setup ug pag mag-"refreshInit" ang ScrollTrigger
       (e.g., pag mag-resize ang window o mag-load ang bag-ong content)

       pinWrapWidth = total nga lapad sa tanan nga images sabay
       horizontalScrollLength = pinWrapWidth - viewport width
         = kung pila ang "gawas-sa-screen" nga portion sa gallery
         = katumbas sa maximum x-movement sa animation
    ─────────────────────────────────────────────────────────────── */
    function refresh() {
      pinWrapWidth = pinWrap.scrollWidth;
      horizontalScrollLength = pinWrapWidth - window.innerWidth;
    }

    // I-run dayon pag-setup para ma-initialize ang measurements
    refresh();

    // — I-create ang pinned horizontal scroll animation —
    gsap.to(pinWrap, {
      scrollTrigger: {
        scrub: true,   // scrub: true = katumbas sa scrub: 1 (1 second smoothing)
        // Nag-tie ang animation progress sa scroll position
        trigger: sec,  // ang .horiz-gallery-wrapper ang trigger element
        pin: sec,      // ang sama nga wrapper ang gi-pin sa viewport habang nag-playing
        start: "center center", // mag-pin pag ma-center ang gallery sa viewport
        // end: total width sa strip — nagtino kung pila katagal ang pin mo-hold
        // (Mas taas kaysa horizontalScrollLength para naa'y extra "dwell time" sa katapusan)
        end: () => `+=${pinWrapWidth}`,
        invalidateOnRefresh: true, // mag-recalculate ang end value pag mag-refresh ang ScrollTrigger
      },
      // Ang gallery mag-move padulong sa wala — gikan x:0 ngadto sa negative horizontalScrollLength
      // Pananglitan: kung ang gallery = 2800px wide ug viewport = 1920px,
      //   ang x mag-animate gikan 0 → -880px
      x: () => -horizontalScrollLength,
      ease: "none", // linear — ang scroll speed = animation speed (consistent feel)
    });

    // — I-re-run ang refresh() sa matag ScrollTrigger "refreshInit" event —
    // Gitawag kini pag mag-resize ang window o pag mag-invalidate ang ScrollTrigger
    // para ma-ensure nga ang pinWrapWidth ug horizontalScrollLength kay accurate
    ScrollTrigger.addEventListener("refreshInit", refresh);
  });
}
