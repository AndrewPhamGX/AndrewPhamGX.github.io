(function () {
  const THEME_KEY = "theme";
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const sections = ["about", "experience", "projects", "involvement", "skills"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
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
        const mobileNav = link.closest(".mobile-nav");
        if (mobileNav) {
          const left = link.offsetLeft - (mobileNav.clientWidth - link.clientWidth) / 2;
          mobileNav.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
        }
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
      const offset = window.matchMedia("(max-width: 1023px)").matches ? 72 : 24;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({
        top,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
      history.replaceState(null, "", "#" + id);
      setActiveNav(id);
    });
  });

  function initScrollSpyFallback() {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible && visible.target.id) {
          setActiveNav(visible.target.id);
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0.15, 0.4, 0.7] }
    );
    sections.forEach((section) => observer.observe(section));
  }

  if (!window.gsap || !window.ScrollTrigger) {
    initScrollSpyFallback();
    setActiveNav("about");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();

  mm.add(
    {
      reduceMotion: "(prefers-reduced-motion: reduce)",
      allowMotion: "(prefers-reduced-motion: no-preference)",
    },
    function (context) {
      const { reduceMotion } = context.conditions;

      sections.forEach((section) => {
        ScrollTrigger.create({
          trigger: section,
          start: "top 40%",
          end: "bottom 40%",
          onToggle: function (self) {
            if (self.isActive) setActiveNav(section.id);
          },
        });
      });

      if (reduceMotion) {
        setActiveNav("about");
        return;
      }

      gsap.from(".hero-animate", {
        duration: 0.45,
        y: 16,
        stagger: 0.06,
        ease: "power3.out",
      });

      gsap.utils.toArray(".reveal").forEach((element) => {
        gsap.from(element, {
          y: 20,
          duration: 0.45,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true,
          },
        });
      });
    }
  );

  setActiveNav("about");
})();
