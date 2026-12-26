(function () {
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function showEverything() {
        const hiddenCandidates = document.querySelectorAll(
            ".content-bg, .hero h1, .hero h2, .aboutme-item img, .description, .btn, .resume-section, .work-item, .education-item, .project-item, .involvement-item, .classes span, .site-nav"
        );
        hiddenCandidates.forEach(function (el) {
            el.style.opacity = "1";
            el.style.visibility = "visible";
            el.style.transform = "none";
        });
    }

    function startTypingAnimation() {
        const nameType = document.querySelector(".hero h1");
        const titleType = document.querySelector(".hero h2");

        if (!nameType || !titleType) return;
        if (reduceMotionQuery.matches) return;

        const fullName = nameType.textContent;
        const fullTitle = titleType.textContent;

        nameType.textContent = "";
        titleType.textContent = "";

        function addCursor(element) {
            element.style.borderRight = "3px solid #232C33";
            element.style.paddingRight = "5px";
        }

        function removeCursor(element) {
            element.style.borderRight = "none";
        }

        function typeText(element, text, speed, callback) {
            let charIndex = 0;

            function typeNextChar() {
                if (charIndex < text.length) {
                    element.textContent += text.charAt(charIndex);
                    charIndex++;
                    setTimeout(typeNextChar, speed);
                } else if (callback) {
                    setTimeout(callback, 300);
                }
            }
            typeNextChar();
        }

        function startAnimation() {
            addCursor(nameType);

            typeText(nameType, fullName, 125, function () {
                removeCursor(nameType);
                addCursor(titleType);

                typeText(titleType, fullTitle, 80, function () {
                    setTimeout(function () {
                        removeCursor(titleType);
                    }, 500);
                });
            });
        }

        setTimeout(startAnimation, 280);
    }

    function navOffset() {
        const nav = document.querySelector(".site-nav");
        return nav ? nav.getBoundingClientRect().height + 8 : 80;
    }

    function setActiveNav(id) {
        document.querySelectorAll(".nav-links a").forEach(function (link) {
            const isActive = link.getAttribute("data-nav") === id;
            link.classList.toggle("is-active", isActive);
            if (isActive) {
                link.setAttribute("aria-current", "true");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function bindSectionJumps(smooth) {
        document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
            anchor.addEventListener("click", function (event) {
                const hash = anchor.getAttribute("href");
                if (!hash || hash === "#") return;
                const target = document.querySelector(hash);
                if (!target) return;

                event.preventDefault();
                const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navOffset());

                if (smooth && window.gsap && window.ScrollToPlugin) {
                    gsap.to(window, {
                        duration: 0.9,
                        ease: "power3.inOut",
                        scrollTo: { y: top, autoKill: true }
                    });
                } else {
                    window.scrollTo(0, top);
                }

                if (history.replaceState) {
                    history.replaceState(null, "", hash);
                }
            });
        });
    }

    function initActiveNavFallback() {
        const sections = document.querySelectorAll("header[id], main section[id]");
        function update() {
            let current = "about";
            const marker = window.scrollY + navOffset() + 24;
            sections.forEach(function (section) {
                if (section.offsetTop <= marker) {
                    current = section.id;
                }
            });
            setActiveNav(current);
        }
        window.addEventListener("scroll", update, { passive: true });
        update();
    }

    function initPortfolioMotion() {
        if (!window.gsap) {
            showEverything();
            bindSectionJumps(false);
            initActiveNavFallback();
            startTypingAnimation();
            return;
        }

        gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

        const mm = gsap.matchMedia();

        mm.add(
            {
                reduceMotion: "(prefers-reduced-motion: reduce)",
                allowMotion: "(prefers-reduced-motion: no-preference)"
            },
            function (context) {
                if (context.conditions.reduceMotion) {
                    showEverything();
                    gsap.set(
                        ".content-bg, .hero h1, .hero h2, .aboutme-item img, .description, .resume-section, .work-item, .education-item, .project-item, .involvement-item, .classes span, .site-nav",
                        { autoAlpha: 1, x: 0, y: 0, scale: 1, clearProps: "transform" }
                    );
                    bindSectionJumps(false);
                    initActiveNavFallback();
                    return;
                }

                bindSectionJumps(true);
                startTypingAnimation();

                gsap.set(".site-nav", { y: -16, autoAlpha: 0 });
                gsap.set(".content-bg", { y: 36, autoAlpha: 0 });
                gsap.set(".aboutme-item img", { scale: 0.86, autoAlpha: 0 });
                gsap.set(".description", { y: 18, autoAlpha: 0 });
                gsap.set(".hero .btn", { y: 12, autoAlpha: 0 });

                const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
                heroTl
                    .to(".site-nav", { y: 0, autoAlpha: 1, duration: 0.55 })
                    .to(".content-bg", { y: 0, autoAlpha: 1, duration: 0.8 }, "-=0.25")
                    .to(".aboutme-item img", { scale: 1, autoAlpha: 1, duration: 0.7 }, "-=0.45")
                    .to(".description", { y: 0, autoAlpha: 1, duration: 0.6 }, "-=0.4")
                    .to(".hero .btn", { y: 0, autoAlpha: 1, duration: 0.5 }, "-=0.35");

                gsap.to(".aboutme-item img", {
                    y: 8,
                    duration: 2.4,
                    ease: "sine.inOut",
                    yoyo: true,
                    repeat: -1,
                    delay: 1.2
                });

                gsap.to(".hero", {
                    backgroundPosition: "center 28%",
                    ease: "none",
                    scrollTrigger: {
                        trigger: ".hero",
                        start: "top top",
                        end: "bottom top",
                        scrub: 0.6
                    }
                });

                gsap.to(".hero .content-wrapper", {
                    y: 28,
                    ease: "none",
                    scrollTrigger: {
                        trigger: ".hero",
                        start: "top top",
                        end: "bottom top",
                        scrub: 0.8
                    }
                });

                gsap.utils.toArray(".resume-section").forEach(function (section) {
                    const heading = section.querySelector("h2");
                    const items = section.querySelectorAll(
                        ":scope > p, .work-item, .education-item, .project-item, .involvement-item, .classes span"
                    );

                    gsap.set(section, { autoAlpha: 0, y: 36 });
                    if (items.length) {
                        gsap.set(items, { autoAlpha: 0, y: 22 });
                    }

                    const tl = gsap.timeline({
                        defaults: { ease: "power3.out" },
                        scrollTrigger: {
                            trigger: section,
                            start: "top 82%",
                            once: true
                        }
                    });

                    tl.to(section, { autoAlpha: 1, y: 0, duration: 0.7 });
                    if (heading) {
                        tl.from(heading, { y: 12, duration: 0.45 }, "-=0.45");
                    }
                    if (items.length) {
                        tl.to(items, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.08 }, "-=0.35");
                    }
                });

                document.querySelectorAll("header[id], main section[id]").forEach(function (section) {
                    ScrollTrigger.create({
                        trigger: section,
                        start: "top 40%",
                        end: "bottom 40%",
                        onEnter: function () { setActiveNav(section.id); },
                        onEnterBack: function () { setActiveNav(section.id); }
                    });
                });

                document.querySelectorAll(".project-item, .involvement-item, .work-item").forEach(function (card) {
                    card.addEventListener("mouseenter", function () {
                        gsap.to(card, { y: -4, duration: 0.25, ease: "power3.out", overwrite: "auto" });
                    });
                    card.addEventListener("mouseleave", function () {
                        gsap.to(card, { y: 0, duration: 0.3, ease: "power3.out", overwrite: "auto" });
                    });
                });

                document.querySelectorAll(".project-item a, .demo-link, .btn, .social a").forEach(function (link) {
                    link.addEventListener("mouseenter", function () {
                        gsap.to(link, { scale: 1.04, duration: 0.2, ease: "power3.out", overwrite: "auto" });
                    });
                    link.addEventListener("mouseleave", function () {
                        gsap.to(link, { scale: 1, duration: 0.22, ease: "power3.out", overwrite: "auto" });
                    });
                });

                if (window.location.hash) {
                    const hashed = document.querySelector(window.location.hash);
                    if (hashed) {
                        const top = Math.max(0, hashed.getBoundingClientRect().top + window.scrollY - navOffset());
                        gsap.to(window, { duration: 0.8, ease: "power3.inOut", scrollTo: { y: top } });
                    }
                }

                ScrollTrigger.refresh();
                window.addEventListener("load", function () {
                    ScrollTrigger.refresh();
                });
            }
        );
    }

    document.addEventListener("DOMContentLoaded", initPortfolioMotion);
})();
