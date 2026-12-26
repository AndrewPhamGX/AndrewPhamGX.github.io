(function () {
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rows = Array.from(document.querySelectorAll(".row"));

  function panelOf(row) {
    return row.querySelector(".row-panel");
  }

  function buttonOf(row) {
    return row.querySelector(".row-toggle");
  }

  function setExpanded(row, expanded) {
    const button = buttonOf(row);
    const panel = panelOf(row);
    button.setAttribute("aria-expanded", expanded ? "true" : "false");
    row.classList.toggle("is-open", expanded);
    panel.setAttribute("aria-hidden", expanded ? "false" : "true");
    if (expanded) {
      panel.removeAttribute("inert");
    } else {
      panel.setAttribute("inert", "");
    }
  }

  function collapseInstant(row) {
    const panel = panelOf(row);
    setExpanded(row, false);
    panel.style.height = "0px";
    panel.style.opacity = "0";
  }

  function expandInstant(row) {
    const panel = panelOf(row);
    setExpanded(row, true);
    panel.style.height = "auto";
    panel.style.opacity = "1";
  }

  function refreshScroll() {
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  }

  rows.forEach(collapseInstant);

  function toggleRow(row, animate) {
    const panel = panelOf(row);
    const open = buttonOf(row).getAttribute("aria-expanded") === "true";
    const gsapReady = typeof window.gsap !== "undefined";
    const useMotion = animate && gsapReady && !reduceQuery.matches;

    if (!useMotion) {
      if (open) {
        collapseInstant(row);
      } else {
        expandInstant(row);
      }
      refreshScroll();
      return;
    }

    window.gsap.killTweensOf(panel);

    if (open) {
      setExpanded(row, false);
      window.gsap.to(panel, {
        height: 0,
        opacity: 0,
        duration: 0.32,
        ease: "power2.inOut",
        onComplete: refreshScroll,
      });
      return;
    }

    setExpanded(row, true);
    window.gsap.set(panel, { height: "auto", opacity: 1 });
    const target = panel.offsetHeight;
    window.gsap.fromTo(
      panel,
      { height: 0, opacity: 0 },
      {
        height: target,
        opacity: 1,
        duration: 0.38,
        ease: "power2.out",
        onComplete: function () {
          panel.style.height = "auto";
          refreshScroll();
        },
      }
    );
  }

  rows.forEach(function (row) {
    buttonOf(row).addEventListener("click", function () {
      toggleRow(row, true);
    });
  });

  function showAllImmediately() {
    document.querySelectorAll(".reveal, .hero-photo, .hero-copy, .hero-about").forEach(function (el) {
      el.style.opacity = "1";
      el.style.transform = "none";
      el.style.visibility = "visible";
    });
  }

  if (typeof window.gsap === "undefined") {
    showAllImmediately();
    return;
  }

  const gsap = window.gsap;
  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  const mm = gsap.matchMedia();

  mm.add(
    {
      reduceMotion: "(prefers-reduced-motion: reduce)",
      motionOk: "(prefers-reduced-motion: no-preference)",
    },
    function (context) {
      const reduceMotion = context.conditions.reduceMotion;

      if (reduceMotion) {
        gsap.set(".reveal, .hero-photo, .hero-copy, .hero-about", {
          autoAlpha: 1,
          y: 0,
          clearProps: "transform",
        });
        showAllImmediately();
        return;
      }

      const hero = gsap.timeline({ defaults: { ease: "power2.out" } });
      hero.from(".hero-photo", { autoAlpha: 0, y: 12, duration: 0.45 });
      hero.from(".hero-copy", { autoAlpha: 0, y: 14, duration: 0.45 }, "-=0.28");
      hero.from(".hero-about", { autoAlpha: 0, y: 12, duration: 0.4 }, "-=0.22");

      if (window.ScrollTrigger) {
        gsap.utils.toArray(".reveal").forEach(function (section) {
          gsap.from(section, {
            autoAlpha: 0,
            y: 18,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "top 88%",
              once: true,
            },
          });
        });
      } else {
        gsap.set(".reveal", { autoAlpha: 1, y: 0 });
      }
    }
  );
})();
