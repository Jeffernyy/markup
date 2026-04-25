document.querySelectorAll(".item").forEach((item) => {
  gsap.to(item, {
    scrollTrigger: {
      trigger: item,
      start: "top center",
      end: "20% center",
      scrub: true,
      markers: true,
    },
    duration: 0.8,
    opacity: 1,
    immediateRender: false,
  });

  gsap.to(item, {
    scrollTrigger: {
      trigger: item,
      start: "80% center",
      end: "bottom center",
      scrub: true,
      markers: true,
    },
    duration: 0.8,
    opacity: 0.2,
    immediateRender: false,
  });
});
