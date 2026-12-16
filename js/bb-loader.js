(function () {
    "use strict";

    var loader = document.getElementById("bb-loader");
    var logo = document.getElementById("bb-logo-anim");
    var root = document.documentElement;
    var body = document.body;

    function unlockScroll() {
        root.classList.remove("bb-loading");
        if (body) {
            body.classList.remove("bb-loading");
            body.classList.add("bb-revealed");
        }
    }

    if (!loader || !body) {
        unlockScroll();
        return;
    }

    root.classList.add("bb-loading");
    body.classList.add("bb-loading");

    var reducedMotionQuery = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    var isReducedMotion = !!(reducedMotionQuery && reducedMotionQuery.matches);

    var FONT_WAIT_MS = 280;
    var MERGE_DELAY_MS = 560;
    var MIN_INTRO_MS = 1600;
    var MAX_PAGE_WAIT_MS = 3800;
    var NAVBAR_REVEAL_OFFSET_MS = 740;
    var EXIT_FALLBACK_MS = 1550;

    var introStartedAt = 0;
    var exited = false;
    var done = false;
    var pageReady = false;
    var introDone = false;

    function refreshScrollTriggers() {
        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
            window.ScrollTrigger.refresh();
        }
    }

    function completeExit() {
        if (done) return;
        done = true;
        unlockScroll();
        if (body) {
            body.classList.remove("bb-exiting");
        }
        loader.classList.add("is-done");
        loader.hidden = true;
        if ((window.scrollY || window.pageYOffset || 0) < 10) {
            refreshScrollTriggers();
        }
    }

    function tryStartExit() {
        if (exited || !pageReady || !introDone) return;
        exited = true;
        refreshScrollTriggers();

        // Double rAF guarantees initial paint & font layout settle before compositor sweep
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                body.classList.add("bb-exiting");
                loader.classList.add("is-exit");

                if (isReducedMotion) {
                    unlockScroll();
                    setTimeout(completeExit, 320);
                    return;
                }

                // Reveal the fixed header smoothly once the rising wave clears the top bar
                setTimeout(function () {
                    unlockScroll();
                }, NAVBAR_REVEAL_OFFSET_MS);

                loader.addEventListener("transitionend", function onEnd(event) {
                    if (event.target !== loader) return;
                    if (event.propertyName !== "transform" && event.propertyName !== "opacity") return;
                    loader.removeEventListener("transitionend", onEnd);
                    completeExit();
                });

                setTimeout(completeExit, EXIT_FALLBACK_MS);
            });
        });
    }

    function waitForFonts() {
        if (!document.fonts || !document.fonts.ready) {
            return Promise.resolve();
        }
        var loadUnbounded = typeof document.fonts.load === "function"
            ? document.fonts.load('900 48px "Unbounded"').catch(function () {})
            : Promise.resolve();

        return Promise.race([
            Promise.all([document.fonts.ready, loadUnbounded]),
            new Promise(function (resolve) { setTimeout(resolve, FONT_WAIT_MS); })
        ]);
    }

    function waitForCriticalImages() {
        var criticalImgs = Array.prototype.slice.call(
            document.querySelectorAll('.website-header-section img, .website-hero-section img, img[loading="eager"]')
        );
        if (!criticalImgs.length) return Promise.resolve();

        var tasks = criticalImgs.map(function (img) {
            if (img.complete) {
                return typeof img.decode === "function"
                    ? img.decode().catch(function () {})
                    : Promise.resolve();
            }
            return new Promise(function (resolve) {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
            });
        });

        return Promise.race([
            Promise.all(tasks),
            new Promise(function (resolve) { setTimeout(resolve, 1800); })
        ]);
    }

    function waitForWindowLoad() {
        if (document.readyState === "complete") {
            return Promise.resolve();
        }
        return new Promise(function (resolve) {
            window.addEventListener("load", resolve, { once: true });
        });
    }

    function waitForHeroVideo() {
        var video = document.getElementById("hero-video");
        if (!video || video.readyState >= 2) return Promise.resolve();
        return Promise.race([
            new Promise(function (resolve) {
                video.addEventListener("loadeddata", resolve, { once: true });
                video.addEventListener("canplay", resolve, { once: true });
                video.addEventListener("error", resolve, { once: true });
            }),
            new Promise(function (resolve) { setTimeout(resolve, 1400); })
        ]);
    }

    // Track overall page readiness with a strict upper bound so external scripts never hang the site
    Promise.race([
        Promise.all([waitForWindowLoad(), waitForFonts(), waitForCriticalImages(), waitForHeroVideo()]),
        new Promise(function (resolve) { setTimeout(resolve, MAX_PAGE_WAIT_MS); })
    ]).then(function () {
        pageReady = true;
        tryStartExit();
    });

    if (isReducedMotion) {
        if (logo) logo.classList.add("is-ready", "is-merged");
        setTimeout(function () {
            introDone = true;
            tryStartExit();
        }, 280);
    } else {
        waitForFonts().then(function () {
            introStartedAt = performance.now();
            if (logo) logo.classList.add("is-ready");

            setTimeout(function () {
                if (logo) logo.classList.add("is-merged");
            }, MERGE_DELAY_MS);

            var elapsed = performance.now() - introStartedAt;
            var remaining = Math.max(0, MIN_INTRO_MS - elapsed);
            setTimeout(function () {
                introDone = true;
                tryStartExit();
            }, remaining);
        });
    }

    // Ensure browser back/forward cache restores never trap the user on the loader
    window.addEventListener("pageshow", function (event) {
        if (event.persisted) {
            completeExit();
        }
    });
})();
