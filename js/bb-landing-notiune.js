/* ==========================================================================
   Bombay Bug — Notiune-Inspired Scroll Landing -> 3D Dusk -> "O" Portal
   ========================================================================== */
(function () {
    "use strict";

    var wrap = document.getElementById("bb-notiune-landing");
    if (!wrap) return;

    var body = document.body;
    body.classList.add("bb-has-notiune-landing");

    var heroEl = wrap.querySelector(".bb-notiune-hero");
    var heroHeadEl = wrap.querySelector(".bb-hero-head");
    var heroBottomEl = wrap.querySelector(".bb-hero-bottom");
    var ribbonCanvas = document.getElementById("bb-ribbon-canvas");
    var holdCue = document.getElementById("bb-hold-cue");
    var duskEl = wrap.querySelector(".bb-notiune-dusk");
    var duskCanvas = document.getElementById("bb-dusk-canvas");
    var duskOverlayEl = wrap.querySelector(".bb-dusk-overlay");
    var portalEl = document.getElementById("bb-o-portal");
    var workCue = wrap.querySelector(".bb-work-cue");

    var reducedMotionQuery = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    var isReducedMotion = !!(reducedMotionQuery && reducedMotionQuery.matches);

    /* ----------------------------------------------------------------------
       Math Helpers
       ---------------------------------------------------------------------- */
    function clamp(v, min, max) {
        return v < min ? min : v > max ? max : v;
    }

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function smoothstep(edge0, edge1, x) {
        var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
        return t * t * (3 - 2 * t);
    }

    function easeOutCubic(t) {
        t = clamp(t, 0, 1);
        return 1 - Math.pow(1 - t, 3);
    }

    function easeInOutCubic(t) {
        t = clamp(t, 0, 1);
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function mixColor(c1, c2, t) {
        t = clamp(t, 0, 1);
        return (
            "rgb(" +
            Math.round(lerp(c1[0], c2[0], t)) +
            ", " +
            Math.round(lerp(c1[1], c2[1], t)) +
            ", " +
            Math.round(lerp(c1[2], c2[2], t)) +
            ")"
        );
    }

    /* ----------------------------------------------------------------------
       Preloader Sync -> Trigger Hero Line-Mask Reveal
       ---------------------------------------------------------------------- */
    function triggerHeroReveal() {
        if (!body.classList.contains("bb-hero-play")) {
            body.classList.add("bb-hero-play");
        }
    }

    var loaderEl = document.getElementById("bb-loader");
    if (!loaderEl || isReducedMotion || body.classList.contains("bb-revealed") || !body.classList.contains("bb-loading")) {
        triggerHeroReveal();
    } else {
        var revealObserver = new MutationObserver(function () {
            if (body.classList.contains("bb-exiting") || body.classList.contains("bb-revealed") || !body.classList.contains("bb-loading")) {
                revealObserver.disconnect();
                setTimeout(triggerHeroReveal, 260);
            }
        });
        revealObserver.observe(body, { attributes: true, attributeFilter: ["class"] });
        setTimeout(triggerHeroReveal, 4500);
    }

    /* Smooth scroll for "see the work" cue */
    if (workCue) {
        workCue.addEventListener("click", function (e) {
            var target = document.getElementById("home-about") || document.querySelector(".home-about-section");
            if (!target) return;
            e.preventDefault();
            if (window.__bbLenis && typeof window.__bbLenis.scrollTo === "function") {
                window.__bbLenis.scrollTo(target, { duration: 1.4 });
            } else {
                target.scrollIntoView({ behavior: isReducedMotion ? "auto" : "smooth" });
            }
        });
    }

    /* ----------------------------------------------------------------------
       Scroll Progress Calculation (0.0 at top -> 1.0 when wrap finishes pin)
       ---------------------------------------------------------------------- */
    var progress = 0;
    var pointerX = 0.5;
    var pointerY = 0.5;
    var smoothPointerX = 0.5;
    var smoothPointerY = 0.5;
    var holdActive = false;
    var holdEnergy = 0;

    function computeScrollProgress() {
        var rect = wrap.getBoundingClientRect();
        var vh = window.innerHeight || 900;
        var scrollable = Math.max(1, rect.height - vh);
        progress = clamp(-rect.top / scrollable, 0, 1);
    }

    if (heroEl) {
        heroEl.addEventListener("pointermove", function (e) {
            var rect = heroEl.getBoundingClientRect();
            pointerX = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
            pointerY = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
        }, { passive: true });

        var startHold = function (e) {
            if (e.target && e.target.closest("a")) return;
            holdActive = true;
            if (ribbonCanvas) ribbonCanvas.classList.add("is-holding");
            if (holdCue) holdCue.classList.add("is-holding");
        };
        var endHold = function () {
            holdActive = false;
            if (ribbonCanvas) ribbonCanvas.classList.remove("is-holding");
            if (holdCue) holdCue.classList.remove("is-holding");
        };

        heroEl.addEventListener("pointerdown", startHold);
        window.addEventListener("pointerup", endHold);
        window.addEventListener("pointercancel", endHold);

        if (holdCue) {
            holdCue.addEventListener("keydown", function (e) {
                if (e.code === "Space" || e.code === "Enter") {
                    holdActive = true;
                    holdCue.classList.add("is-holding");
                }
            });
            holdCue.addEventListener("keyup", function (e) {
                if (e.code === "Space" || e.code === "Enter") {
                    holdActive = false;
                    holdCue.classList.remove("is-holding");
                }
            });
        }
    }

    /* ----------------------------------------------------------------------
       Stage 1: 2D Interactive Ribbon Canvas (Bombay Bug Coral -> Emerald -> Lime)
       ---------------------------------------------------------------------- */
    var ribbonCtx = ribbonCanvas ? ribbonCanvas.getContext("2d") : null;
    var ribbonW = 0;
    var ribbonH = 0;
    var ribbonDpr = 1;

    function resizeRibbon() {
        if (!ribbonCanvas || !heroEl) return;
        ribbonDpr = Math.min(window.devicePixelRatio || 1, 2);
        ribbonW = heroEl.clientWidth || window.innerWidth;
        ribbonH = heroEl.clientHeight || window.innerHeight;
        ribbonCanvas.width = Math.round(ribbonW * ribbonDpr);
        ribbonCanvas.height = Math.round(ribbonH * ribbonDpr);
    }

    function drawRibbon(timeSec) {
        if (!ribbonCtx || !ribbonW || !ribbonH) return;
        var ctx = ribbonCtx;
        ctx.save();
        ctx.scale(ribbonDpr, ribbonDpr);
        ctx.clearRect(0, 0, ribbonW, ribbonH);

        // Background transitions from warm cream (#FFFBF5) -> soft sage mist -> dark dusk (#041411)
        var lightToMist = smoothstep(0.05, 0.24, progress);
        var mistToDark = smoothstep(0.22, 0.34, progress);
        var bgCol = mistToDark > 0.01
            ? mixColor([223, 234, 228], [4, 20, 17], mistToDark)
            : mixColor([255, 251, 245], [223, 234, 228], lightToMist);
        if (heroEl) heroEl.style.backgroundColor = bgCol;

        // If completely inside dusk world, skip expensive ribbon stroke
        if (progress > 0.42 && !isReducedMotion) {
            ctx.restore();
            return;
        }

        var expandT = smoothstep(0.03, 0.31, progress);
        var splitT = smoothstep(0.20, 0.33, progress);
        var baseStroke = clamp(Math.min(ribbonW, ribbonH) * 0.052, 26, 56);
        var strokeW = lerp(baseStroke, Math.max(ribbonW, ribbonH) * 1.18, Math.pow(expandT, 1.55));

        var isPortrait = ribbonH > ribbonW * 1.1;
        var baseY = lerp(isPortrait ? ribbonH * 0.50 : ribbonH * 0.67, ribbonH * 0.5, expandT);
        var amp = lerp(isPortrait ? clamp(ribbonH * 0.075, 48, 74) : clamp(ribbonH * 0.16, 80, 165), ribbonH * 0.42, expandT);
        amp *= 1 + holdEnergy * 0.34;

        var phase = timeSec * (0.65 + holdEnergy * 1.9);
        var pointerPull = (smoothPointerY - 0.5) * 46 * (1 - expandT);

        // Bombay Bug gradient: Coral (#F58369) -> Emerald (#046353) -> Mint (#14BC7E) -> Lime (#C7D993)
        var grad = ctx.createLinearGradient(0, 0, ribbonW, 0);
        grad.addColorStop(0.0, "#F58369");
        grad.addColorStop(0.35, "#046353");
        grad.addColorStop(0.72, "#14BC7E");
        grad.addColorStop(1.0, "#C7D993");

        ctx.beginPath();
        var steps = 96;
        var loopCenter = lerp(0.62, 0.5, expandT);
        var loopWidth = lerp(0.18, 0.36, expandT);

        for (var i = 0; i <= steps; i++) {
            var u = i / steps;
            var x = -strokeW * 0.35 + u * (ribbonW + strokeW * 0.7);
            var env = Math.exp(-Math.pow((u - loopCenter) / loopWidth, 2));
            var env2 = Math.exp(-Math.pow((u - (loopCenter + 0.15)) / (loopWidth * 0.9), 2));

            var wave =
                Math.sin(u * Math.PI * 3.8 + phase) * 0.62 * env +
                Math.cos(u * Math.PI * 5.2 - phase * 0.8) * 0.38 * env2 +
                Math.sin(u * Math.PI * 1.6 + phase * 0.45) * 0.14;

            var ptrDist = Math.abs(u - smoothPointerX);
            var ptrRipple = Math.exp(-ptrDist * ptrDist * 22) * pointerPull;

            var y = baseY - wave * amp + ptrRipple;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }

        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = strokeW;
        ctx.shadowColor = "rgba(9, 41, 41, " + (0.14 * (1 - splitT)).toFixed(3) + ")";
        ctx.shadowBlur = lerp(24, 6, expandT);
        ctx.shadowOffsetY = lerp(12, 2, expandT);
        ctx.strokeStyle = grad;
        ctx.stroke();

        // Crisp dark horizon split matching Notiune's transition into dusk
        if (splitT > 0.005) {
            ctx.shadowColor = "transparent";
            ctx.fillStyle = "#041411";
            var slitH = Math.max(2, splitT * splitT * ribbonH);
            ctx.fillRect(0, ribbonH * 0.5 - slitH * 0.5, ribbonW, slitH);
        }

        ctx.restore();
    }

    /* ----------------------------------------------------------------------
       Stage 2 & 3: Three.js 3D "bombay bug" Dusk World + Zoom Into "O"
       ---------------------------------------------------------------------- */
    var duskState = {
        mode: "none",
        renderer: null,
        scene: null,
        camera: null,
        letters: [],
        mirrorLetters: [],
        oTarget: { x: -2.2, y: 0.58, z: 0 },
        oCoreMesh: null,
        oLight: null,
        horizonGroup: null,
        oScreen: { x: 0.5, y: 0.5, radiusPx: 40 }
    };

    /* ----------------------------------------------------------------------
       Build clean geometric rounded 2D Shapes for each letter in "bombay bug"
       ---------------------------------------------------------------------- */
    function createCircleRingShape(rOuter, rInner, cy) {
        var shape = new THREE.Shape();
        shape.absarc(0, cy, rOuter, 0, Math.PI * 2, false);
        var hole = new THREE.Path();
        hole.absarc(0, cy, rInner, 0, Math.PI * 2, true);
        shape.holes.push(hole);
        return shape;
    }

    function createPillRectShape(w, h, r) {
        var s = new THREE.Shape();
        var x = -w / 2;
        var y = 0;
        r = Math.min(r, w / 2, h / 2);
        s.moveTo(x + r, y);
        s.lineTo(x + w - r, y);
        s.quadraticCurveTo(x + w, y, x + w, y + r);
        s.lineTo(x + w, y + h - r);
        s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        s.lineTo(x + r, y + h);
        s.quadraticCurveTo(x, y + h, x, y + h - r);
        s.lineTo(x, y + r);
        s.quadraticCurveTo(x, y, x + r, y);
        return s;
    }

    function buildGlyphMesh(ch, material) {
        var extrude = {
            depth: 0.34,
            bevelEnabled: true,
            bevelThickness: 0.045,
            bevelSize: 0.03,
            bevelSegments: 4,
            curveSegments: 24
        };
        var grp = new THREE.Group();
        var geo;

        function addShape(shape, ox, oy, oz) {
            var g = new THREE.ExtrudeGeometry(shape, extrude);
            g.translate(ox || 0, oy || 0, (oz || 0) - 0.17);
            var m = new THREE.Mesh(g, material);
            m.castShadow = false;
            m.receiveShadow = false;
            grp.add(m);
        }

        var t = 0.21; // uniform monoline stroke thickness

        if (ch === "o") {
            var rOut = 0.56;
            var rIn = rOut - t;
            addShape(createCircleRingShape(rOut, rIn, rOut), 0, 0, 0);
            return { mesh: grp, width: 1.16, oCenterY: rOut, innerRadius: rIn };
        }

        if (ch === "b") {
            // Tall stem + clean circular bowl sitting at y = 0
            var stem = createPillRectShape(t, 1.66, t * 0.45);
            addShape(stem, -0.44, 0, 0);
            var bowlR = 0.54;
            var bowl = createCircleRingShape(bowlR, bowlR - t, bowlR);
            addShape(bowl, 0.02, 0, 0);
            return { mesh: grp, width: 1.18 };
        }

        if (ch === "a") {
            // Circular bowl + right stem resting at y = 0
            var aR = 0.53;
            addShape(createCircleRingShape(aR, aR - t, aR), -0.02, 0, 0);
            var aStem = createPillRectShape(t, 1.06, t * 0.45);
            addShape(aStem, 0.405, 0, 0);
            return { mesh: grp, width: 1.14 };
        }

        if (ch === "u") {
            // Smooth U-arch using single clean outer->inner path
            var s = new THREE.Shape();
            var w = 0.52;
            var h = 1.08;
            var rO = w;
            var rI = w - t;
            s.moveTo(-w, h);
            s.lineTo(-w, rO);
            s.absarc(0, rO, rO, Math.PI, Math.PI * 2, false);
            s.lineTo(w, h);
            s.quadraticCurveTo(w, h + 0.04, w - t * 0.5, h + 0.04);
            s.quadraticCurveTo(rI, h + 0.04, rI, h);
            s.lineTo(rI, rO);
            s.absarc(0, rO, rI, 0, Math.PI, true);
            s.lineTo(-rI, h);
            s.quadraticCurveTo(-rI, h + 0.04, -w + t * 0.5, h + 0.04);
            s.quadraticCurveTo(-w, h + 0.04, -w, h);
            addShape(s, 0, 0, 0);
            return { mesh: grp, width: 1.12 };
        }

        if (ch === "m") {
            // Single continuous twin-arch path (zero internal overlap seams)
            var mw = 0.36;
            var mh = 1.08;
            var mrO = mw;
            var mrI = mw - t;
            var x0 = -2 * mw + t * 0.5;
            var xMid = 0;
            var xRight = 2 * mw - t * 0.5;
            var archY = mh - mrO;

            var ms = new THREE.Shape();
            ms.moveTo(x0, 0);
            ms.lineTo(x0, archY);
            ms.absarc(x0 + mrO, archY, mrO, Math.PI, 0, true);
            ms.absarc(xMid + mrO, archY, mrO, Math.PI, 0, true);
            ms.lineTo(xRight, 0);
            ms.lineTo(xRight - t, 0);
            ms.lineTo(xRight - t, archY);
            ms.absarc(xMid + mrO, archY, mrI, 0, Math.PI, false);
            ms.lineTo(xMid + t * 0.5, 0);
            ms.lineTo(xMid - t * 0.5, 0);
            ms.lineTo(xMid - t * 0.5, archY);
            ms.absarc(x0 + mrO, archY, mrI, 0, Math.PI, false);
            ms.lineTo(x0 + t, 0);
            ms.closePath();
            addShape(ms, 0, 0, 0);
            return { mesh: grp, width: 1.44 };
        }

        if (ch === "y") {
            // Single unified geometric Y-cup + flat-seated stem (zero seam lines)
            var yw = 0.46;
            var yh = 1.12;
            var yrO = yw;
            var yrI = yw - t;
            var cupBase = 0.34;
            var stemH = t * 0.5;
            var stemTheta = Math.acos(clamp(stemH / yrO, -1, 1));

            var ys = new THREE.Shape();
            ys.moveTo(-yw, yh);
            ys.lineTo(-yw, cupBase + yrO);
            // Left outer curve down to stem left edge
            ys.absarc(0, cupBase + yrO, yrO, Math.PI, Math.PI * 1.5 - (Math.PI * 0.5 - stemTheta), false);
            ys.lineTo(-stemH, 0);
            ys.lineTo(stemH, 0);
            ys.lineTo(stemH, cupBase + yrO - Math.sqrt(Math.max(0, yrO * yrO - stemH * stemH)));
            // Right outer curve up to top right
            ys.absarc(0, cupBase + yrO, yrO, Math.PI * 1.5 + (Math.PI * 0.5 - stemTheta), Math.PI * 2, false);
            ys.lineTo(yw, yh);
            ys.lineTo(yrI, yh);
            ys.lineTo(yrI, cupBase + yrO);
            ys.absarc(0, cupBase + yrO, yrI, 0, Math.PI, true);
            ys.lineTo(-yrI, yh);
            ys.closePath();
            addShape(ys, 0, 0, 0);
            return { mesh: grp, width: 1.04 };
        }

        if (ch === "g") {
            // Clean geometric G/g ring with smooth right stem & inner bar
            var gR = 0.56;
            var gIn = gR - t;
            var startA = 0.44;
            var endA = Math.PI * 2 - 0.14;
            var gs = new THREE.Shape();
            gs.absarc(0, gR, gR, startA, endA, false);
            gs.lineTo(Math.cos(endA) * gIn, gR + Math.sin(endA) * gIn);
            gs.absarc(0, gR, gIn, endA, startA, true);
            gs.closePath();
            addShape(gs, 0, 0, 0);

            // Clean rounded crossbar terminating inside the right stem
            var bar = createPillRectShape(0.48, t * 0.96, t * 0.44);
            addShape(bar, 0.27, gR - t * 0.48, 0);
            var gStem = createPillRectShape(t, gR + t * 0.46, t * 0.45);
            addShape(gStem, 0.435, 0, 0);
            return { mesh: grp, width: 1.18 };
        }

        // Fallback box
        geo = new THREE.BoxGeometry(0.6, 1.0, 0.34);
        grp.add(new THREE.Mesh(geo, material));
        return { mesh: grp, width: 0.8 };
    }

    function createHorizonTexture() {
        var c = document.createElement("canvas");
        c.width = 512;
        c.height = 64;
        var g = c.getContext("2d");
        var horiz = g.createLinearGradient(0, 0, 512, 0);
        horiz.addColorStop(0.0, "rgba(245, 131, 105, 0.0)");
        horiz.addColorStop(0.12, "rgba(245, 131, 105, 0.95)");
        horiz.addColorStop(0.45, "rgba(20, 188, 126, 1.0)");
        horiz.addColorStop(0.84, "rgba(199, 217, 147, 0.95)");
        horiz.addColorStop(1.0, "rgba(199, 217, 147, 0.0)");

        g.fillStyle = horiz;
        g.fillRect(0, 29, 512, 6);

        var vert = g.createLinearGradient(0, 0, 0, 64);
        vert.addColorStop(0.0, "rgba(0,0,0,0)");
        vert.addColorStop(0.46, "rgba(255,255,255,0.45)");
        vert.addColorStop(0.5, "rgba(255,255,255,1)");
        vert.addColorStop(0.54, "rgba(255,255,255,0.45)");
        vert.addColorStop(1.0, "rgba(0,0,0,0)");
        g.globalCompositeOperation = "destination-in";
        g.fillStyle = vert;
        g.fillRect(0, 0, 512, 64);

        var tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
    }

    function initThreeDusk() {
        if (!duskCanvas || typeof window.THREE === "undefined") {
            duskState.mode = "2d";
            return;
        }

        try {
            var renderer = new THREE.WebGLRenderer({
                canvas: duskCanvas,
                antialias: true,
                alpha: false,
                powerPreference: "high-performance"
            });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.setClearColor(0x041411, 1);
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.08;

            var scene = new THREE.Scene();
            scene.fog = new THREE.FogExp2(0x041411, 0.028);

            var camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 80);
            camera.position.set(0, 0.72, 9.6);

            // Lighting matching Bombay Bug's emerald/coral/lime dusk palette
            var ambient = new THREE.AmbientLight(0xdaf0e4, 0.72);
            scene.add(ambient);

            var keyLight = new THREE.DirectionalLight(0xfffbf5, 1.15);
            keyLight.position.set(0.5, 4.2, 6.5);
            scene.add(keyLight);

            var coralRim = new THREE.PointLight(0xf58369, 2.6, 18);
            coralRim.position.set(-5.2, 0.85, 2.2);
            scene.add(coralRim);

            var mintCenter = new THREE.PointLight(0x14bc7e, 2.9, 16);
            mintCenter.position.set(0, 0.25, 2.6);
            scene.add(mintCenter);

            var limeRim = new THREE.PointLight(0xc7d993, 2.4, 18);
            limeRim.position.set(5.2, 0.85, 2.2);
            scene.add(limeRim);

            // Horizon glow plane + dark floor
            var horizonGroup = new THREE.Group();
            var hTex = createHorizonTexture();
            var beamMat = new THREE.MeshBasicMaterial({
                map: hTex,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            var beamPlane = new THREE.Mesh(new THREE.PlaneGeometry(34, 0.72), beamMat);
            beamPlane.position.set(0, 0.0, -0.35);
            horizonGroup.add(beamPlane);

            var glowMat = new THREE.MeshBasicMaterial({
                map: hTex,
                transparent: true,
                opacity: 0.65,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            var glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(36, 3.2), glowMat);
            glowPlane.position.set(0, 0.1, -0.45);
            horizonGroup.add(glowPlane);

            var floorMat = new THREE.MeshBasicMaterial({ color: 0x030e0c });
            var floorPlane = new THREE.Mesh(new THREE.PlaneGeometry(50, 24), floorMat);
            floorPlane.rotation.x = -Math.PI / 2;
            floorPlane.position.set(0, -0.02, 0);
            horizonGroup.add(floorPlane);

            scene.add(horizonGroup);

            // Letter material + soft mirror material
            var letterMat = new THREE.MeshStandardMaterial({
                color: 0xfbf9f3,
                roughness: 0.34,
                metalness: 0.06,
                emissive: 0x0b2e26,
                emissiveIntensity: 0.24
            });

            var mirrorMat = new THREE.MeshBasicMaterial({
                color: 0xa6d1c0,
                transparent: true,
                opacity: 0.34,
                depthWrite: false
            });

            // Wordmark: "bombay bug"
            var tokens = [
                { ch: "b", gap: 0.14 },
                { ch: "o", gap: 0.14, isO: true },
                { ch: "m", gap: 0.14 },
                { ch: "b", gap: 0.12 },
                { ch: "a", gap: 0.12 },
                { ch: "y", gap: 0.56 },
                { ch: "b", gap: 0.14 },
                { ch: "u", gap: 0.14 },
                { ch: "g", gap: 0 }
            ];

            var built = [];
            var totalWidth = 0;
            for (var i = 0; i < tokens.length; i++) {
                var info = buildGlyphMesh(tokens[i].ch, letterMat);
                built.push({ token: tokens[i], info: info });
                totalWidth += info.width + tokens[i].gap;
            }

            var cursorX = -totalWidth * 0.5;
            var letters = [];
            var mirrorLetters = [];

            var scatterOffsets = [
                { x: -3.4, y: 1.9, z: 2.2, rx: 0.9, ry: -0.8, rz: 0.5 },
                { x: -2.2, y: -1.4, z: 3.1, rx: -0.7, ry: 0.6, rz: -0.4 },
                { x: -0.8, y: 2.3, z: 1.6, rx: 1.1, ry: 0.4, rz: 0.7 },
                { x: 0.4, y: -1.8, z: 2.8, rx: -0.8, ry: -0.9, rz: 0.3 },
                { x: 1.6, y: 2.1, z: 1.9, rx: 0.6, ry: 0.9, rz: -0.6 },
                { x: 2.6, y: -1.2, z: 2.6, rx: -1.0, ry: -0.5, rz: 0.8 },
                { x: 3.1, y: 1.7, z: 2.1, rx: 0.8, ry: 0.7, rz: -0.5 },
                { x: 3.9, y: -1.5, z: 3.0, rx: -0.9, ry: 0.6, rz: 0.4 },
                { x: 4.5, y: 1.5, z: 1.8, rx: 0.7, ry: -0.7, rz: -0.7 }
            ];

            for (var j = 0; j < built.length; j++) {
                var b = built[j];
                var centerX = cursorX + b.info.width * 0.5;
                cursorX += b.info.width + b.token.gap;

                var mesh = b.info.mesh;
                mesh.position.set(centerX, 0, 0);
                scene.add(mesh);

                // Mirror reflection underneath y = 0
                var mClone = mesh.clone();
                mClone.traverse(function (obj) {
                    if (obj.isMesh) obj.material = mirrorMat;
                });
                mClone.scale.y = -1;
                mClone.position.set(centerX, -0.03, 0);
                scene.add(mClone);

                var sc = scatterOffsets[j % scatterOffsets.length];
                letters.push({
                    mesh: mesh,
                    targetX: centerX,
                    targetY: 0,
                    targetZ: 0,
                    startX: centerX + sc.x,
                    startY: sc.y,
                    startZ: sc.z,
                    startRotX: sc.rx,
                    startRotY: sc.ry,
                    startRotZ: sc.rz
                });
                mirrorLetters.push(mClone);

                if (b.token.isO) {
                    duskState.oTarget = {
                        x: centerX,
                        y: b.info.oCenterY || 0.56,
                        z: 0,
                        innerRadius: b.info.innerRadius || 0.35
                    };

                    // #046353 Emerald portal disc seated behind the "O" ring hole
                    var portalGeo = new THREE.CircleGeometry(duskState.oTarget.innerRadius * 1.02, 48);
                    var portalMat = new THREE.MeshBasicMaterial({
                        color: 0x046353,
                        transparent: true,
                        opacity: 0
                    });
                    var portalDisc = new THREE.Mesh(portalGeo, portalMat);
                    portalDisc.position.set(duskState.oTarget.x, duskState.oTarget.y, -0.22);
                    scene.add(portalDisc);
                    duskState.oCoreMesh = portalDisc;
                }
            }

            duskState.mode = "three";
            duskState.wordWidth = totalWidth;
            duskState.renderer = renderer;
            duskState.scene = scene;
            duskState.camera = camera;
            duskState.letters = letters;
            duskState.mirrorLetters = mirrorLetters;
            duskState.horizonGroup = horizonGroup;
            duskState.beamMat = beamMat;
            duskState.glowMat = glowMat;
            duskState.mirrorMat = mirrorMat;
            duskState.letterMat = letterMat;
        } catch (err) {
            duskState.mode = "2d";
        }
    }

    function resizeDusk() {
        if (!duskCanvas || !duskEl) return;
        var w = duskEl.clientWidth || window.innerWidth;
        var h = duskEl.clientHeight || window.innerHeight;
        if (duskState.mode === "three" && duskState.renderer && duskState.camera) {
            duskState.renderer.setSize(w, h, false);
            duskState.camera.aspect = w / Math.max(1, h);
            var halfFovRad = THREE.MathUtils.degToRad(duskState.camera.fov * 0.5);
            var targetHalfSpan = ((duskState.wordWidth || 12) * 0.5) / 0.80;
            var fitZ = targetHalfSpan / (Math.tan(halfFovRad) * Math.max(0.36, duskState.camera.aspect));
            duskState.baseZ = Math.max(11.5, fitZ);
            duskState.camera.far = Math.max(100, duskState.baseZ * 2.5);
            if (duskState.scene && duskState.scene.fog) {
                duskState.scene.fog.density = clamp(0.36 / duskState.baseZ, 0.006, 0.032);
            }
            duskState.camera.updateProjectionMatrix();
        } else if (duskState.mode === "2d") {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            duskCanvas.width = Math.round(w * dpr);
            duskCanvas.height = Math.round(h * dpr);
        }
    }

    function renderDusk(p) {
        if (!duskEl) return;
        var w = duskEl.clientWidth || window.innerWidth;
        var h = duskEl.clientHeight || window.innerHeight;

        var duskVis = smoothstep(0.22, 0.34, p);
        // Keep dusk 100% solid (#046353 once O fills viewport) right up to Section 2
        duskEl.style.opacity = duskVis.toFixed(4);
        duskEl.classList.toggle("is-active", duskVis > 0.005);

        if (duskVis <= 0.005 && !isReducedMotion) return;

        // Scroll timelines inside Dusk
        var assembleT = isReducedMotion ? 1 : easeOutCubic(smoothstep(0.27, 0.54, p));
        var overlayIn = isReducedMotion ? 1 : smoothstep(0.50, 0.58, p);
        var overlayOut = isReducedMotion ? 0 : smoothstep(0.70, 0.76, p);
        var overlayAlpha = overlayIn * (1 - overlayOut);

        if (duskOverlayEl) {
            duskOverlayEl.style.opacity = overlayAlpha.toFixed(4);
            duskOverlayEl.style.transform = "translate3d(0, " + ((1 - overlayIn) * 14 - overlayOut * 14).toFixed(1) + "px, 0)";
        }

        // Camera Zoom into Bombay Bug's "O"
        var panT = isReducedMotion ? 0 : easeInOutCubic(smoothstep(0.68, 0.82, p));
        var zoomT = isReducedMotion ? 0 : smoothstep(0.74, 0.96, p);
        var zoomEase = Math.pow(zoomT, 1.9);
        // Portal circle starts expanding after camera nears the inner "O" rim and reaches 100% #046353 by p=0.985
        var portalT = isReducedMotion ? 0 : smoothstep(0.89, 0.985, p);

        if (duskState.mode === "three" && duskState.renderer && duskState.camera) {
            var cam = duskState.camera;
            var baseZ = duskState.baseZ || 15.0;
            var ot = duskState.oTarget;

            // Update tumbling letters
            for (var i = 0; i < duskState.letters.length; i++) {
                var item = duskState.letters[i];
                var m = item.mesh;
                m.position.x = lerp(item.startX, item.targetX, assembleT);
                m.position.y = lerp(item.startY, item.targetY, assembleT);
                m.position.z = lerp(item.startZ, item.targetZ, assembleT);
                m.rotation.x = lerp(item.startRotX, 0, assembleT);
                m.rotation.y = lerp(item.startRotY, 0, assembleT);
                m.rotation.z = lerp(item.startRotZ, 0, assembleT);
            }

            // Mirror visibility fades in as letters settle and fades out during O zoom
            var mirrorVis = smoothstep(0.42, 0.58, p) * (1 - smoothstep(0.74, 0.84, p));
            for (var k = 0; k < duskState.mirrorLetters.length; k++) {
                duskState.mirrorLetters[k].visible = mirrorVis > 0.01;
            }
            if (duskState.mirrorMat) {
                duskState.mirrorMat.opacity = 0.34 * mirrorVis;
            }
            if (duskState.beamMat) {
                duskState.beamMat.opacity = 1 - smoothstep(0.76, 0.88, p);
            }
            if (duskState.glowMat) {
                duskState.glowMat.opacity = 0.65 * (1 - smoothstep(0.76, 0.88, p));
            }

            // Camera parallax when settled + dolly straight inside "O"
            var parX = (smoothPointerX - 0.5) * 0.45 * (1 - panT);
            var parY = (smoothPointerY - 0.5) * -0.22 * (1 - panT);

            var targetX = lerp(0, ot.x, panT);
            var targetY = lerp(0.58, ot.y, panT);
            var camX = lerp(parX, ot.x, panT);
            var camY = lerp(0.72 + parY, ot.y, panT);
            var camZ = lerp(baseZ, 0.18, zoomEase);

            cam.position.set(camX, camY, camZ);
            cam.lookAt(targetX, targetY, 0);

            // Fade in emerald #046353 core inside the "O"
            if (duskState.oCoreMesh && duskState.oCoreMesh.material) {
                duskState.oCoreMesh.material.opacity = smoothstep(0.74, 0.86, p);
            }

            // Darken sky slightly right as camera enters "O"
            var bgDark = smoothstep(0.76, 0.88, p);
            duskState.renderer.setClearColor(bgDark > 0.5 ? 0x020b09 : 0x041411, 1);

            duskState.renderer.render(duskState.scene, cam);

            // Project "O" center to viewport coordinates for seamless #046353 full-screen fill
            if (portalEl) {
                if (portalT > 0.002) {
                    var vec = new THREE.Vector3(ot.x, ot.y, 0).project(cam);
                    var sx = (vec.x * 0.5 + 0.5) * w;
                    var sy = (-vec.y * 0.5 + 0.5) * h;
                    var edgeVec = new THREE.Vector3(ot.x + ot.innerRadius, ot.y, 0).project(cam);
                    var edgeX = (edgeVec.x * 0.5 + 0.5) * w;
                    var rPx = Math.max(24, Math.abs(edgeX - sx));
                    var maxR = Math.hypot(w, h) * 1.15;
                    var portalScale = lerp(rPx / 70, maxR / 70, Math.pow(portalT, 1.8));
                    portalEl.style.opacity = smoothstep(0.0, 0.18, portalT).toFixed(4);
                    portalEl.style.left = sx.toFixed(1) + "px";
                    portalEl.style.top = sy.toFixed(1) + "px";
                    portalEl.style.transform = "translate3d(-50%, -50%, 0) scale(" + portalScale.toFixed(3) + ")";
                } else {
                    portalEl.style.opacity = "0";
                }
            }
        } else if (duskState.mode === "2d" && duskCanvas) {
            // Crisp 2D fallback rendering "bombay bug" + horizon + O-zoom -> #046353
            var ctx = duskCanvas.getContext("2d");
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            ctx.save();
            ctx.scale(dpr, dpr);
            ctx.fillStyle = "#041411";
            ctx.fillRect(0, 0, w, h);

            var hy = h * 0.52;
            var hGrad = ctx.createLinearGradient(0, 0, w, 0);
            hGrad.addColorStop(0, "rgba(245, 131, 105, 0)");
            hGrad.addColorStop(0.2, "#F58369");
            hGrad.addColorStop(0.5, "#14BC7E");
            hGrad.addColorStop(0.8, "#C7D993");
            hGrad.addColorStop(1, "rgba(199, 217, 147, 0)");
            ctx.fillStyle = hGrad;
            ctx.fillRect(0, hy - 1.5, w, 3);

            var fontSize = clamp(w * 0.11, 44, 150);
            var scale2d = lerp(1, 18, zoomEase);
            var oOffsetX = -fontSize * 1.95;

            ctx.save();
            ctx.translate(w * 0.5 - oOffsetX * (scale2d - 1), hy);
            ctx.scale(scale2d, scale2d);
            ctx.font = "700 " + fontSize + "px Aeonik, Arial, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "alphabetic";
            ctx.fillStyle = "#FFFBF5";
            ctx.globalAlpha = assembleT;
            ctx.fillText("bombay bug", 0, -2);
            ctx.restore();

            if (portalEl) {
                if (portalT > 0.002) {
                    var maxR2 = Math.hypot(w, h) * 1.15;
                    var sc2 = lerp(0.3, maxR2 / 70, Math.pow(portalT, 2));
                    portalEl.style.opacity = smoothstep(0.0, 0.14, portalT).toFixed(4);
                    portalEl.style.left = "50%";
                    portalEl.style.top = (hy - fontSize * 0.35) + "px";
                    portalEl.style.transform = "translate3d(-50%, -50%, 0) scale(" + sc2.toFixed(3) + ")";
                } else {
                    portalEl.style.opacity = "0";
                }
            }
            ctx.restore();
        }
    }

    /* ----------------------------------------------------------------------
       Main Animation Loop
       ---------------------------------------------------------------------- */
    function updateHeroDOM() {
        var fadeT = isReducedMotion ? 0 : smoothstep(0.0, 0.18, progress);
        var cueFade = isReducedMotion ? 0 : smoothstep(0.0, 0.09, progress);

        if (heroEl) {
            // Hide hero completely once dusk layer is opaque so hero text never peeks through
            heroEl.style.visibility = progress > 0.36 && !isReducedMotion ? "hidden" : "visible";
        }
        if (heroHeadEl) {
            heroHeadEl.style.transform = "translate3d(0, " + (-fadeT * 12).toFixed(2) + "vh, 0)";
            heroHeadEl.style.opacity = (1 - fadeT).toFixed(4);
        }
        if (heroBottomEl) {
            heroBottomEl.style.transform = "translate3d(0, " + (-fadeT * 5).toFixed(2) + "vh, 0)";
            heroBottomEl.style.opacity = (1 - fadeT * 1.15).toFixed(4);
        }
        if (holdCue) {
            holdCue.style.opacity = Math.max(0, 1 - cueFade).toFixed(4);
            holdCue.style.pointerEvents = cueFade > 0.6 ? "none" : "auto";
        }
    }

    initThreeDusk();
    resizeRibbon();
    resizeDusk();

    window.addEventListener("resize", function () {
        resizeRibbon();
        resizeDusk();
        computeScrollProgress();
    }, { passive: true });

    var startTime = performance.now();
    function tick(now) {
        var t = (now - startTime) * 0.001;
        computeScrollProgress();

        smoothPointerX = lerp(smoothPointerX, pointerX, 0.1);
        smoothPointerY = lerp(smoothPointerY, pointerY, 0.1);
        holdEnergy = lerp(holdEnergy, holdActive ? 1 : 0, 0.08);

        updateHeroDOM();
        drawRibbon(t);
        renderDusk(progress);

        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
})();
