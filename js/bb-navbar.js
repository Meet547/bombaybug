/* ==========================================================================
   Bombay Bug — Unified Navbar, Smooth Scroll Sync, & Modal Orchestration
   ========================================================================== */
(function () {
    "use strict";

    function ready(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn, { once: true });
        } else {
            fn();
        }
    }

    function normalizePath(pathname) {
        var file = (pathname || "").split("/").pop() || "index.html";
        if (file === "" || file === "/") return "index.html";
        return file.toLowerCase();
    }

    function markActiveLinks() {
        var current = normalizePath(window.location.pathname);
        var links = document.querySelectorAll(
            ".website-header-section .web-menu-link, " +
            ".website-header-section .ds-menu-item-link"
        );
        links.forEach(function (link) {
            var href = link.getAttribute("href");
            if (!href || href.charAt(0) === "#" || href.indexOf("http") === 0) return;
            var target = normalizePath(href.split("#")[0]);
            if (target === current) {
                link.classList.add("w--current");
                link.setAttribute("aria-current", "page");
                var parentDropdown = link.closest(".web-menu-item.sm-exist");
                if (parentDropdown) {
                    var topTrigger = parentDropdown.querySelector(":scope > .web-menu-link");
                    if (topTrigger) topTrigger.classList.add("w--current");
                }
            } else {
                link.classList.remove("w--current");
                if (link.getAttribute("aria-current") === "page") {
                    link.removeAttribute("aria-current");
                }
            }
        });
    }

    function setLenisPaused(paused) {
        var lenis = window.__bbLenis;
        if (!lenis) return;
        if (paused && typeof lenis.stop === "function") lenis.stop();
        if (!paused && typeof lenis.start === "function") lenis.start();
    }

    function initNavbar() {
        var header = document.querySelector(".website-header-section");
        var body = document.body;
        if (!header || !body) return;

        // Clear any stale legacy classes so navbar never gets stuck hidden
        header.classList.remove("hidden");
        body.classList.remove("menu-reached", "dark-menu-active");

        markActiveLinks();

        // Single rAF-throttled scroll listener solely for compact pill elevation
        var ticking = false;
        function updateFixedState() {
            ticking = false;
            var y = window.scrollY || window.pageYOffset || 0;
            header.classList.toggle("fixed", y >= 36);
        }

        window.addEventListener("scroll", function () {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(updateFixedState);
        }, { passive: true });
        updateFixedState();

        // Desktop Services dropdown click/keyboard toggle (in addition to hover)
        var serviceDropdowns = document.querySelectorAll(".website-header-section .web-menu-item.sm-exist");
        serviceDropdowns.forEach(function (item) {
            var trigger = item.querySelector(":scope > .web-menu-link");
            if (!trigger) return;
            trigger.setAttribute("aria-haspopup", "true");
            trigger.setAttribute("aria-expanded", "false");

            trigger.addEventListener("click", function (e) {
                var href = trigger.getAttribute("href");
                if (!href || href === "#" || href === "##") {
                    e.preventDefault();
                    e.stopPropagation();
                    var nextOpen = !item.classList.contains("is-open");
                    serviceDropdowns.forEach(function (other) {
                        other.classList.remove("is-open");
                        var t = other.querySelector(":scope > .web-menu-link");
                        if (t) t.setAttribute("aria-expanded", "false");
                    });
                    item.classList.toggle("is-open", nextOpen);
                    trigger.setAttribute("aria-expanded", nextOpen ? "true" : "false");
                }
            });
        });

        // Mobile menu toggle
        var mobileBtn = document.querySelector(".website-header-section .website-btn-link.scroll");
        var mobileDrawer = document.querySelector(".website-header-section .website-menu-main.mobilemenu");

        function setMobileOpen(open) {
            body.classList.toggle("menu-expanded", open);
            if (mobileBtn) mobileBtn.setAttribute("aria-expanded", open ? "true" : "false");
            setLenisPaused(open || body.classList.contains("scroll-form-active"));
        }

        if (mobileBtn) {
            mobileBtn.setAttribute("role", "button");
            mobileBtn.setAttribute("aria-expanded", "false");
            mobileBtn.addEventListener("click", function (e) {
                e.preventDefault();
                e.stopPropagation();
                setMobileOpen(!body.classList.contains("menu-expanded"));
            });
        }

        // Mobile Services accordion
        var mobileSubmenus = document.querySelectorAll(".website-header-section .web-menu-item.mob.is-submenu > a");
        mobileSubmenus.forEach(function (subTrigger) {
            subTrigger.addEventListener("click", function (e) {
                e.preventDefault();
                subTrigger.parentElement.classList.toggle("is-sub-active");
            });
        });

        // Close mobile drawer when clicking a real navigation link inside it
        if (mobileDrawer) {
            mobileDrawer.addEventListener("click", function (e) {
                var link = e.target.closest("a");
                if (!link) return;
                var href = link.getAttribute("href");
                if (href && href !== "#" && href !== "##") {
                    setMobileOpen(false);
                }
            });
        }

        // Contact popup open/close
        document.addEventListener("click", function (e) {
            var openBtn = e.target.closest(".openform-btn");
            if (openBtn) {
                e.preventDefault();
                body.classList.add("scroll-form-active");
                setLenisPaused(true);
                return;
            }
            if (e.target.closest(".cp-close") || e.target.classList.contains("cpoverlay")) {
                e.preventDefault();
                body.classList.remove("scroll-form-active");
                setLenisPaused(body.classList.contains("menu-expanded"));
                return;
            }
            // Close desktop dropdown when clicking outside
            if (!e.target.closest(".web-menu-item.sm-exist")) {
                serviceDropdowns.forEach(function (item) {
                    item.classList.remove("is-open");
                    var t = item.querySelector(":scope > .web-menu-link");
                    if (t) t.setAttribute("aria-expanded", "false");
                });
            }
            // Close mobile drawer when clicking outside
            if (
                body.classList.contains("menu-expanded") &&
                !e.target.closest(".website-menu-main.mobilemenu") &&
                !e.target.closest(".website-btn-link.scroll")
            ) {
                setMobileOpen(false);
            }
        });

        document.addEventListener("keydown", function (e) {
            if (e.key !== "Escape") return;
            if (body.classList.contains("menu-expanded")) setMobileOpen(false);
            if (body.classList.contains("scroll-form-active")) {
                body.classList.remove("scroll-form-active");
                setLenisPaused(false);
            }
            serviceDropdowns.forEach(function (item) {
                item.classList.remove("is-open");
                var t = item.querySelector(":scope > .web-menu-link");
                if (t) t.setAttribute("aria-expanded", "false");
            });
        });

        window.addEventListener("resize", function () {
            if (window.innerWidth >= 768 && body.classList.contains("menu-expanded")) {
                setMobileOpen(false);
            }
        }, { passive: true });
    }

    function initSmoothScroll() {
        var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        var isWebflowEditor = typeof window.Webflow !== "undefined" &&
            typeof window.Webflow.env === "function" &&
            window.Webflow.env("editor") !== undefined;

        if (reducedMotion || isIOS || isWebflowEditor || typeof window.Lenis !== "function") {
            return;
        }

        if (window.__bbLenis) return;

        var lenis = new window.Lenis({
            lerp: 0.09,
            wheelMultiplier: 0.9,
            gestureOrientation: "vertical",
            normalizeWheel: false,
            smoothTouch: false
        });
        window.__bbLenis = lenis;

        if (window.gsap && typeof window.gsap.ticker === "object") {
            if (window.ScrollTrigger && typeof window.ScrollTrigger.update === "function") {
                lenis.on("scroll", window.ScrollTrigger.update);
            }
            window.gsap.ticker.add(function (time) {
                lenis.raf(time * 1000);
            });
            window.gsap.ticker.lagSmoothing(0);
        } else {
            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);
        }

        var startBtn = document.querySelector("[data-lenis-start]");
        var stopBtn = document.querySelector("[data-lenis-stop]");
        var toggleBtn = document.querySelector("[data-lenis-toggle]");

        if (startBtn) startBtn.addEventListener("click", function () { lenis.start(); });
        if (stopBtn) stopBtn.addEventListener("click", function () { lenis.stop(); });
        if (toggleBtn) {
            toggleBtn.addEventListener("click", function () {
                this.classList.toggle("stop-scroll");
                if (this.classList.contains("stop-scroll")) lenis.stop();
                else lenis.start();
            });
        }
    }

    ready(function () {
        initNavbar();
        initSmoothScroll();
    });
})();
