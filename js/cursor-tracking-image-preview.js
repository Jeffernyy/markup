/**
 * cursor-tracking-image-preview.js
 *
 * GSAP-powered hover effect:
 *  - Cursor-following image wrapper (quickTo for smooth lag)
 *  - Clip-path reveal animation on mouseenter (inset 100% -> 0%)
 *  - Internal image parallax with slight extra lag
 *  - Text slide (translateX) on hover
 *  - Sibling items dim on active hover
 *  - Keyboard focus support (mirrors hover behavior)
 *  - Respects prefers-reduced-motion
 */

(function () {

  // ──────────────────────────────────────────────
  // 0. Respect prefers-reduced-motion
  // ──────────────────────────────────────────────

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ──────────────────────────────────────────────
  // 1. Setup initial GSAP states
  // ──────────────────────────────────────────────

  const items = gsap.utils.toArray(".menu-item");

  gsap.set(".menu-item-image-wrapper", {
    xPercent: 20,
    yPercent: -50,
    autoAlpha: 0,
  });

  gsap.set(".menu-item-image-inner", {
    clipPath: "inset(100% 0% 0% 0%)",
  });

  gsap.set(".menu-item-image-inner img", {
    scale: 1.3,
    xPercent: 0,
    yPercent: 0,
  });

  // ──────────────────────────────────────────────
  // 2. Cached viewport dimensions (avoid reflow every frame)
  // ──────────────────────────────────────────────

  let vw = window.innerWidth;
  let vh = window.innerHeight;

  window.addEventListener("resize", () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
  }, { passive: true });

  // ──────────────────────────────────────────────
  // 3. Global mouse position tracker
  // ──────────────────────────────────────────────

  let mouseX = vw / 2;
  let mouseY = vh / 2;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  // ──────────────────────────────────────────────
  // 4. Per-item logic
  // ──────────────────────────────────────────────

  items.forEach((item, index) => {
    const imageWrapper = item.querySelector(".menu-item-image-wrapper");
    const imageInner = item.querySelector(".menu-item-image-inner");
    const image = item.querySelector(".menu-item-image-inner img");
    const textEl = item.querySelector(".menu-item-text");

    // QuickTo setters for ultra-smooth cursor following
    const setWrapperX = gsap.quickTo(imageWrapper, "x", { duration: 0.55, ease: "power3.out" });
    const setWrapperY = gsap.quickTo(imageWrapper, "y", { duration: 0.55, ease: "power3.out" });

    // Separate parallax quickTo for the inner image (more lag = more depth)
    const setImgX = gsap.quickTo(image, "xPercent", { duration: 0.9, ease: "power2.out" });
    const setImgY = gsap.quickTo(image, "yPercent", { duration: 0.9, ease: "power2.out" });

    let rafId = null;
    let isActive = false;

    // ── RAF loop: runs only while item is active ──
    function trackMouse() {
      if (!isActive) return;

      setWrapperX(mouseX);
      setWrapperY(mouseY);

      // Parallax: map cursor pos to small offset inside the image
      const px = ((mouseX / vw) - 0.5) * -12;
      const py = ((mouseY / vh) - 0.5) * -12;
      setImgX(px);
      setImgY(py);

      rafId = requestAnimationFrame(trackMouse);
    }

    // ── Shared enter/leave handlers (used by both mouse and keyboard) ──
    function handleEnter(clientX, clientY) {
      isActive = true;

      // Snap to position before revealing
      gsap.set(imageWrapper, { x: clientX, y: clientY });

      if (prefersReducedMotion) {
        // Skip animation — show/hide instantly
        gsap.set(imageWrapper, { autoAlpha: 1 });
        gsap.set(imageInner, { clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set(image, { scale: 1 });
      } else {
        gsap.to(imageWrapper, { autoAlpha: 1, duration: 0.05, ease: "none" });
        gsap.to(imageInner, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: "power4.out" });
        gsap.to(image, { scale: 1, duration: 0.75, ease: "power3.out" });
        gsap.to(textEl, { x: 18, duration: 0.45, ease: "power3.out" });

        items.forEach((other, i) => {
          if (i !== index) {
            gsap.to(other.querySelector(".menu-item-text"), {
              opacity: 0.25,
              duration: 0.4,
              ease: "power2.out",
            });
          }
        });
      }

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(trackMouse);
    }

    function handleLeave() {
      isActive = false;
      cancelAnimationFrame(rafId);

      if (prefersReducedMotion) {
        gsap.set(imageWrapper, { autoAlpha: 0 });
        gsap.set(imageInner, { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(image, { scale: 1.3, xPercent: 0, yPercent: 0 });
        gsap.set(textEl, { x: 0 });
        items.forEach((other) => {
          gsap.set(other.querySelector(".menu-item-text"), { opacity: 1 });
        });
      } else {
        gsap.to(imageInner, {
          clipPath: "inset(100% 0% 0% 0%)",
          duration: 0.45,
          ease: "power3.in",
          onComplete: () => {
            gsap.set(imageWrapper, { autoAlpha: 0 });
            gsap.set(imageInner, { clipPath: "inset(100% 0% 0% 0%)" });
            gsap.set(image, { scale: 1.3, xPercent: 0, yPercent: 0 });
          },
        });

        gsap.to(textEl, { x: 0, duration: 0.4, ease: "power3.out" });

        items.forEach((other) => {
          gsap.to(other.querySelector(".menu-item-text"), {
            opacity: 1,
            duration: 0.4,
            ease: "power2.out",
          });
        });
      }
    }

    // ── Mouse events ──
    item.addEventListener("mouseenter", (e) => handleEnter(e.clientX, e.clientY));
    item.addEventListener("mouseleave", handleLeave);

    // ── Keyboard / focus events (mirrors hover for accessibility) ──
    item.addEventListener("focus", () => {
      const rect = item.getBoundingClientRect();
      handleEnter(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
    item.addEventListener("blur", handleLeave);
  });

  // ──────────────────────────────────────────────
  // 5. Global mouseleave safety net
  //    When cursor exits the page quickly, individual
  //    item mouseleave may never fire. This resets everything.
  // ──────────────────────────────────────────────

  document.addEventListener("mouseleave", () => {
    items.forEach((item) => {
      const imageWrapper = item.querySelector(".menu-item-image-wrapper");
      const imageInner = item.querySelector(".menu-item-image-inner");
      const image = item.querySelector(".menu-item-image-inner img");
      const textEl = item.querySelector(".menu-item-text");

      // Kill any ongoing tweens on these elements to prevent conflicts
      gsap.killTweensOf([imageWrapper, imageInner, image, textEl]);

      // Instantly reset to default state
      gsap.set(imageWrapper, { autoAlpha: 0 });
      gsap.set(imageInner, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(image, { scale: 1.3, xPercent: 0, yPercent: 0 });
      gsap.set(textEl, { x: 0, opacity: 1 });
    });
  });

})();
