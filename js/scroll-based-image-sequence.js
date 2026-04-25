(function () {

  // — I-register ang GSAP plugin —
  gsap.registerPlugin(ScrollTrigger);

  // — Null-check: exit early kung wala ang section o canvas sa DOM —
  const section = document.querySelector(".image-sequence-section");
  const canvasEl = document.querySelector("#image-sequence");
  if (!section || !canvasEl) return;

  // — Respect prefers-reduced-motion —
  // Kung nag-prefer ang user og reduced motion, i-skip ang animation setup.
  // Ang canvas mabilin blank — dili kini flashed sa user.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // — I-build ang array sa tanan nga frame URLs —
  // 706 frames total; padStart(6, "0") = zero-pad sa 6 digits (1 → "000001")
  const frameCount = 706;
  const urls = new Array(frameCount)
    .fill()
    .map(
      (_, i) =>
        `../assets/frames/Bluestork-Ergonomic-Mouse-Product-Animation_${(i + 1).toString().padStart(6, "0")}.jpg`,
    );

  // — Kolektaon ang overlay elements — null-safe via Array.from —
  const overlays = Array.from(section.querySelectorAll(".overlay"));

  // — I-start ang image sequence animation —
  imageSequence({
    urls,
    canvas: "#image-sequence",
    scrollTrigger: {
      trigger: ".image-sequence-section",
      start: "top top",
      end: "+=400%",
      pin: true,
      anticipatePin: 1,
      scrub: 1,
      // markers: true,
    },
    onUpdate: (frameIndex) => {
      overlays.forEach((overlay) => {
        const start = +overlay.dataset.frameStart;
        const end = +overlay.dataset.frameEnd;
        const isVisible = frameIndex >= start && frameIndex <= end;
        overlay.style.opacity = isVisible ? "1" : "0";
      });
    },
  });

  /* ═══════════════════════════════════════════════════════════════
     imageSequence() — GSAP Helper Function
     Nag-handle sa scroll-scrubbed image sequence playback

     Config properties:
     ─ urls          [Array]    : tanan nga image URLs sa correct order
     ─ canvas        [String]   : CSS selector sa <canvas> element
     ─ scrollTrigger [Object]   : ScrollTrigger config
     ─ clear         [Boolean]  : i-clear ang canvas before matag draw
     ─ paused        [Boolean]  : mag-start og paused
     ─ fps           [Number]   : frames per second (non-scrubbed, default: 30)
     ─ onUpdate      [Function] : callback pag mabag-o ang frame

     Returns: GSAP Tween instance
  ═══════════════════════════════════════════════════════════════ */
  function imageSequence(config) {
    let playhead = { frame: 0 },
      canvas =
        gsap.utils.toArray(config.canvas)[0] ||
        console.warn("canvas not defined"),
      ctx = canvas.getContext("2d"),
      section = canvas.closest(".image-sequence-section") || canvas.parentElement,
      curFrame = -1,
      onUpdate = config.onUpdate,
      images;

    /* ─── resizeCanvas() ──────────────────────────────────────────
       I-resize ang canvas drawing resolution para match sa viewport.
       Gitawag sa init ug pag mag-resize ang window.
    ─────────────────────────────────────────────────────────────── */
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (curFrame >= 0 && images?.[curFrame]?.complete) {
        drawCover(images[curFrame]);
      }
    }

    /* ─── drawCover() ─────────────────────────────────────────────
       Nag-draw sa image sa canvas nga katumbas og "object-fit: cover"
       → Ang image mag-fill sa tibuok canvas, centered, dili distorted
    ─────────────────────────────────────────────────────────────── */
    function drawCover(img) {
      const cw = canvas.width;
      const ch = canvas.height;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    resizeCanvas();

    /* ─── updateImage() ───────────────────────────────────────────
       Gitawag sa GSAP sa matag scrub tick.
       Dili mo-redraw kung same frame pa (performance guard).
    ─────────────────────────────────────────────────────────────── */
    let updateImage = function () {
      let frame = Math.round(playhead.frame);
      if (frame !== curFrame) {
        drawCover(images[frame]);
        curFrame = frame;
        onUpdate && onUpdate.call(this, frame, images[frame]);
      }
    };

    // — Pre-load ang tanan nga images —
    // i === 0 is falsy → onload fires only for first frame (LCP draw)
    images = config.urls.map((url, i) => {
      let img = new Image();
      img.src = url;
      i || (img.onload = () => {
        resizeCanvas();
        updateImage();
      });
      return img;
    });

    /* ─── Debounced Resize Handler ────────────────────────────────
       150ms debounce = avoid thrashing while dragging the resize handle.
       passive: true = browser optimization hint (no preventDefault).
    ─────────────────────────────────────────────────────────────── */
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeCanvas();
        ScrollTrigger.refresh();
      }, 150);
    }, { passive: true });

    return gsap.to(playhead, {
      frame: images.length - 1,
      ease: "none",
      onUpdate: updateImage,
      duration: images.length / (config.fps || 30),
      paused: !!config.paused,
      scrollTrigger: config.scrollTrigger,
    });
  }

})();
