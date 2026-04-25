// — I-register ang ScrollTrigger plugin —
gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════════════════════════════
   MIXED OBSERVER AND HORIZONTAL SCROLLING
   Dunay duha ka major na sections dinhi:

   1. SWIPE SECTION (ScrollTrigger.observe)
      → Nag-intercept sa wheel/touch events para mag-control sa
        vertical swipe panels WALAY paggamit sa native scroll
      → Ang panels nag-stack sa ibabaw sa usag usa (position: absolute)
      → Pag-swipe pababa = current panel mag-slide paibabaw (yPercent: -100)
      → Human sa katapusang panel, mag-resume ang native scroll

   2. HORIZONTAL SECTION (ScrollTrigger + scrub)
      → Standard pinned horizontal scroll
      → Vertical scroll = horizontal movement sa tanan nga panels
═══════════════════════════════════════════════════════════════ */

/* ─── Shared State Variables ────────────────────────────────────
   allowScroll: flag nga nag-control kung pwede pa mag-swipe ang user
   → false habang nag-animate ang panel transition (para dili mag-skip og panels)
   → gi-reset balik sa true pinaagi sa scrollTimeout

   scrollTimeout: 1-second delay antes ma-allow ang next swipe
   → Nag-prevent og "double-swipe" kung bug-as ang user sa scroll gesture
─────────────────────────────────────────────────────────────── */
let allowScroll = true;
let scrollTimeout = gsap.delayedCall(1, () => allowScroll = true).pause();
let currentIndex = 0; // nagtipig sa index sa currently visible swipe panel

// — Kolektaon ang tanan nga swipe panels sa .swipe-section —
let swipePanels = gsap.utils.toArray(".swipe-section .panel");

/* ─── Touch Device Detection ─────────────────────────────────────
   ScrollTrigger.isTouch: 0 = no touch (desktop), 1 = touch-only (mobile)
   Kung touch device, i-normalize ang scroll para ma-intercept ang touch events
   (Gikinahanglan para matrabaho ang observe() sa iOS/Android)
─────────────────────────────────────────────────────────────── */
const isTouch = ScrollTrigger.isTouch;
if (isTouch === 1) {
  ScrollTrigger.normalizeScroll(true);
}

/* ─── Initial Z-Index Setup ──────────────────────────────────────
   Ang panels nag-stack sa ibabaw sa usag usa — ang una (index 0) kay pinaka-ibabaw
   Panel 1 z-index = 4 (visible)
   Panel 2 z-index = 3 (below Panel 1)
   Panel 3 z-index = 2
   Panel 4 z-index = 1 (pinaka-ubos)
   Pag mag-slide ang Panel 1 paibabaw (yPercent: -100), ang Panel 2 mobanaw
─────────────────────────────────────────────────────────────── */
gsap.set(swipePanels, { zIndex: i => swipePanels.length - i });

/* ─── intentObserver: Scroll/Touch Event Interceptor ────────────
   Nag-listen sa wheel ug touch events HABANG naka-enable kini.
   → Gibuhat na disabled — mag-enable ra siya pag ma-enter ang .swipe-section

   onUp:   nag-call og gotoPanel(currentIndex - 1) = previous panel
   onDown: nag-call og gotoPanel(currentIndex + 1) = next panel

   tolerance: 10 = mag-ignore ang micro-movements nga mas ubos sa 10px
     (para dili ma-trigger ang swipe by accidental scroll jitter)

   scrollSpeed: -1 sa desktop = nag-invert sa wheel direction para natural ang feel
     +1 sa touch = normal direction sa swipe gesture

   onEnable: Nag-freeze ang native scroll position para dili mag-drift
     Gikinahanglan labi na sa Mac trackpad ug iOS momentum-scroll
   onDisable: Nag-cleanup sa event listener para dili mag-leak ang memory
─────────────────────────────────────────────────────────────── */
let intentObserver = ScrollTrigger.observe({
  type: "wheel,touch",
  onUp: () => allowScroll && gotoPanel(currentIndex - 1, false),
  onDown: () => allowScroll && gotoPanel(currentIndex + 1, true),
  tolerance: 10,
  scrollSpeed: isTouch === 1 ? 1 : -1,
  preventDefault: true,
  onEnable(self) {
    allowScroll = false;
    scrollTimeout.restart(true);
    // I-save ang scroll position ug i-freeze kini
    // Para sa Mac momentum-scroll ug iOS bounce — kung mag-drift ang native scroll,
    // i-force kini balik sa saved position
    let savedScroll = self.scrollY();
    self._restoreScroll = () => self.scrollY(savedScroll);
    document.addEventListener("scroll", self._restoreScroll, { passive: false });
  },
  onDisable: self => document.removeEventListener("scroll", self._restoreScroll),
});
intentObserver.disable(); // Disabled sa unang higayon — mag-enable ra pag ma-enter ang swipe section

/* ─── gotoPanel(): Swipe Panel Transition Handler ───────────────
   Nag-animate sa transition tali sa mga swipe panels.

   index: ang target nga panel index
   isScrollingDown: true = nag-scroll pababa (padulong sa next panel)

   Exit conditions (mag-resume ang native scroll):
   → index === swipePanels.length && isScrollingDown:
     → Nag-scroll pababa past ang last panel = exit sa ubos
   → index === -1 && !isScrollingDown:
     → Nag-scroll paibabaw past ang first panel = exit sa taas

   Animation logic:
   → isScrollingDown: ang CURRENT panel (currentIndex) mag-slide PAIBABAW (yPercent: -100)
     → Si target = swipePanels[currentIndex] (ang magsunod na magtago)
   → isScrollingUp: ang PREVIOUS panel (index) mag-slide PABABA balik sa view (yPercent: 0)
     → Si target = swipePanels[index] (ang mag-appear pag-usab)
─────────────────────────────────────────────────────────────── */
function gotoPanel(index, isScrollingDown) {
  // Kung exit condition — i-disable ang observer para magsunod ang native scroll
  if (
    (index === swipePanels.length && isScrollingDown) ||
    (index === -1 && !isScrollingDown)
  ) {
    intentObserver.disable();
    return;
  }

  // I-prevent ang double-swipe habang nag-animate
  allowScroll = false;
  scrollTimeout.restart(true);

  let target = isScrollingDown ? swipePanels[currentIndex] : swipePanels[index];
  gsap.to(target, {
    yPercent: isScrollingDown ? -100 : 0,
    duration: 0.75,
  });

  currentIndex = index;
}

/* ─── Swipe Section ScrollTrigger ───────────────────────────────
   Nag-pin sa .swipe-section ug nag-enable/disable sa intentObserver.

   end: "+=200" = gamay lang nga pin distance — dili need nga dako
     Ang function sa pin dili mag-scrub animation —
     ang purpose lang mao ang mag-intercept sa scroll enter/exit events

   onEnter: pag ma-scroll INTO ang section gikan sa taas
     → scroll(self.start + 1) = nag-hold ang scroll position 1px past start
       para dili ma-release ang pin sa fast-scroll situations
     → intentObserver.enable() = nag-intercept sa scroll events

   onEnterBack: pag ma-scroll BACK INTO ang section gikan sa ubos
     → scroll(self.end - 1) = nag-hold ang scroll position 1px before end
     → intentObserver.enable() = nag-intercept pag-usab

   (ang if (intentObserver.isEnabled) guard: para dili mag-double-enable
    kung ang native scroll suddenly nag-jump past ang boundary ug
    gi-force balik sa _restoreScroll)
─────────────────────────────────────────────────────────────── */
ScrollTrigger.create({
  trigger: ".swipe-section",
  pin: true,
  start: "top top",
  end: "+=200", // gamay ra — dili para sa animation kundi para sa scroll interception
  onEnter: (self) => {
    if (intentObserver.isEnabled) { return; }
    self.scroll(self.start + 1);  // nag-hold sa scroll position
    intentObserver.enable();      // nag-intercept sa scroll events
  },
  onEnterBack: (self) => {
    if (intentObserver.isEnabled) { return; }
    self.scroll(self.end - 1);    // nag-hold sa scroll position
    intentObserver.enable();      // nag-intercept pag-usab
  },
});

/* ─── Horizontal Scroll Section ─────────────────────────────────
   Standard pinned horizontal scroll pinaagi sa ScrollTrigger + scrub.

   xPercent: -100 * (length - 1):
   → Nag-move sa TANAN nga panels sa sama nga xPercent destination
   → Kay naa sila sa flex row, ang relative positions nag-maintain
   → Pananglitan: 4 panels (100vw each):
       Start: P1 at x=0, P2 at x=100vw, P3 at x=200vw, P4 at x=300vw
       End:   P1 at x=-300vw, P2 at x=-200vw, P3 at x=-100vw, P4 at x=0
     → Resulta: P1 visible sa start, P4 visible sa end

   end: dynamic = (panels - 1) × viewport width
   → Mas responsive kaysa hardcoded "+=3500" (works sa bisan unsang screen size)
   → invalidateOnRefresh: true = mag-recalculate pag mag-resize ang window

   scrub: 1 = 1 second smoothing sa animation vs. scroll position

   anticipatePin: 1 = mag-pre-calculate sa GSAP kung kanus-a mag-approach
   ang section sa pin point, unya mag-prepare sa pin BEFORE pa ma-reach ang start.
   → Nag-eliminate sa visual "jump" o "jerk" kung nag-fast-scroll ang user
     padulong sa pinned section
   → Labi na needed kung naa'y momentum scroll (trackpad, mobile touch)
─────────────────────────────────────────────────────────────── */
let horizontalSections = gsap.utils.toArray(".horizontal .panel");
gsap.to(horizontalSections, {
  xPercent: -100 * (horizontalSections.length - 1),
  ease: "none",
  scrollTrigger: {
    trigger: ".horizontal",
    pin: true,
    anticipatePin: 1,          // nag-pre-pin para smooth ang entry — walay jump pag fast scroll
    scrub: 1,
    // Dynamic end: (panels - 1) × viewport width — responsive sa bisan unsang screen
    end: () => "+=" + (horizontalSections.length - 1) * window.innerWidth,
    invalidateOnRefresh: true, // mag-recalculate pag mag-resize ang window
    // markers: true,          // ← i-uncomment para makita ang ScrollTrigger debug markers
  },
});
