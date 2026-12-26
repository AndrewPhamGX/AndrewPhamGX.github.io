(function () {
  const THEME_KEY = "theme";
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const sections = ["about", "experience", "projects", "involvement", "skills"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      /* Ignore storage failures so the toggle still works for this visit. */
    }
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    });
    window.dispatchEvent(new CustomEvent("themechange", { detail: { theme: theme } }));
  }

  applyTheme(currentTheme());

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  });

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("data-nav") === id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", function (event) {
      const id = link.getAttribute("data-nav");
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({
        top,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
      history.replaceState(null, "", "#" + id);
      setActiveNav(id);
    });
  });

  function initScrollSpy() {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible && visible.target.id) {
          setActiveNav(visible.target.id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] }
    );
    sections.forEach((section) => observer.observe(section));
  }

  initScrollSpy();
  setActiveNav("about");

  initField();
  initMotion();

  function initField() {
    const canvas = document.getElementById("field");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let running = false;
    let start = performance.now();
    let frameCount = 0;

    function palette() {
      const dark = currentTheme() === "dark";
      return dark
        ? {
            wash: "rgba(236, 233, 226, 0.035)",
            line: "rgba(236, 233, 226, 0.09)",
            mesh: "rgba(163, 158, 149, 0.07)",
          }
        : {
            wash: "rgba(95, 91, 84, 0.045)",
            line: "rgba(35, 33, 30, 0.08)",
            mesh: "rgba(95, 91, 84, 0.07)",
          };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(reduceMotion.matches ? 0 : (performance.now() - start) / 1000);
    }

    function waveY(x, t, row, driftX, driftY) {
      const nx = x / Math.max(width, 1);
      return (
        Math.sin(nx * 6.2 + t * 0.35 + row * 0.7) * 18 +
        Math.sin(nx * 11.4 - t * 0.22 + row) * 9 +
        Math.sin(nx * 2.4 + t * 0.12 + driftX * 1.4) * 14 +
        driftY * 10
      );
    }

    function draw(t) {
      const colors = palette();
      ctx.clearRect(0, 0, width, height);

      const driftX = (pointer.x - 0.5) * 2;
      const driftY = (pointer.y - 0.5) * 2;

      const glow = ctx.createRadialGradient(
        width * (0.5 + driftX * 0.08),
        height * (0.28 + driftY * 0.06),
        40,
        width * 0.5,
        height * 0.4,
        Math.max(width, height) * 0.72
      );
      glow.addColorStop(0, colors.wash);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.lineWidth = 1;
      ctx.strokeStyle = colors.line;
      const rows = 9;
      for (let row = 0; row < rows; row += 1) {
        const base = ((row + 0.6) / rows) * height;
        ctx.beginPath();
        for (let x = -20; x <= width + 20; x += 8) {
          const y = base + waveY(x, t, row, driftX, driftY);
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = colors.mesh;
      const cols = 7;
      for (let col = 0; col < cols; col += 1) {
        const baseX = ((col + 0.5) / cols) * width;
        ctx.beginPath();
        for (let y = -20; y <= height + 20; y += 10) {
          const x =
            baseX +
            Math.sin(y * 0.012 + t * 0.18 + col) * 16 +
            Math.cos(y * 0.007 - t * 0.11 + driftX) * 10 +
            driftX * 8;
          if (y === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      frameCount += 1;
      canvas.dataset.frames = String(frameCount);
      canvas.dataset.animating = running ? "true" : "false";
    }

    function tick(now) {
      if (!running) return;
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      draw((now - start) / 1000);
      rafId = window.requestAnimationFrame(tick);
    }

    function play() {
      if (reduceMotion.matches || document.hidden) {
        running = false;
        canvas.dataset.animating = "false";
        draw(0);
        return;
      }
      if (running) return;
      running = true;
      canvas.dataset.animating = "true";
      rafId = window.requestAnimationFrame(tick);
    }

    function pause() {
      running = false;
      canvas.dataset.animating = "false";
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", function (event) {
      pointer.tx = event.clientX / Math.max(window.innerWidth, 1);
      pointer.ty = event.clientY / Math.max(window.innerHeight, 1);
    });
    window.addEventListener("themechange", function () {
      draw(reduceMotion.matches ? 0 : (performance.now() - start) / 1000);
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) pause();
      else play();
    });
    reduceMotion.addEventListener("change", function () {
      pause();
      play();
    });

    resize();
    play();
  }

  function initMotion() {
    if (!window.gsap || !window.ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      {
        reduceMotion: "(prefers-reduced-motion: reduce)",
        allowMotion: "(prefers-reduced-motion: no-preference)",
      },
      function (context) {
        const { reduceMotion } = context.conditions;

        if (reduceMotion) {
          gsap.set(".hero-animate, .reveal", { clearProps: "all", autoAlpha: 1, y: 0, filter: "none" });
          return;
        }

        gsap.from(".hero-animate", {
          duration: 0.7,
          y: 10,
          filter: "blur(4px)",
          ease: "power2.out",
        });

        gsap.utils.toArray(".reveal").forEach((element) => {
          gsap.from(element, {
            y: 12,
            autoAlpha: 0,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: element,
              start: "top 90%",
              once: true,
            },
          });
        });
      }
    );
  }
})();
