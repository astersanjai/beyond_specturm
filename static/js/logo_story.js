/**
 * Beyond Spectrum - Cinematic WebGL Storytelling Scroll Engine v2
 * Powered by Three.js (ES Modules), GSAP ScrollTrigger, UnrealBloomPass
 */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

document.addEventListener('DOMContentLoaded', () => {
    const section = document.getElementById('logo-story-section');
    const container = document.getElementById('logo-story-canvas-container');
    const textEl = document.getElementById('logo-story-text');

    if (!section || !container || !textEl) return;

    // ========== THREE.JS CORE SETUP ==========
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030306, 0.008);

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1500);
    camera.position.set(0, 0, 100);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // ========== POST-PROCESSING (BLOOM) ==========
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(container.clientWidth, container.clientHeight),
        0.6,   // strength
        0.4,   // radius
        0.85   // threshold
    );
    composer.addPass(bloomPass);

    // ========== LIGHTS ==========
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 1.5, 400);
    pointLight.position.set(0, 0, 60);
    scene.add(pointLight);

    // ========== SCENE GROUPS ==========
    const spaceGroup = new THREE.Group();
    scene.add(spaceGroup);

    // ========== 1. REALISTIC STARFIELD ==========
    const starCount = 4500;
    const starPositions = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);
    const starBrightness = new Float32Array(starCount);
    const starTwinkleSpeed = new Float32Array(starCount);
    const starTwinklePhase = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 60 + Math.random() * 350;

        starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        starPositions[i * 3 + 2] = r * Math.cos(phi);

        const brightVal = Math.pow(Math.random(), 3.0);
        starBrightness[i] = 0.2 + brightVal * 0.8;
        starSizes[i] = 0.4 + brightVal * 2.5;
        starTwinkleSpeed[i] = 0.3 + Math.random() * 2.0;
        starTwinklePhase[i] = Math.random() * Math.PI * 2;
    }

    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeometry.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
    starGeometry.setAttribute('aBrightness', new THREE.BufferAttribute(starBrightness, 1));
    starGeometry.setAttribute('aTwinkleSpeed', new THREE.BufferAttribute(starTwinkleSpeed, 1));
    starGeometry.setAttribute('aTwinklePhase', new THREE.BufferAttribute(starTwinklePhase, 1));

    const starVertexShader = `
        attribute float aSize;
        attribute float aBrightness;
        attribute float aTwinkleSpeed;
        attribute float aTwinklePhase;
        uniform float uTime;
        uniform float uOpacity;
        varying float vBrightness;

        void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            float twinkle = 0.7 + 0.3 * sin(uTime * aTwinkleSpeed + aTwinklePhase);
            vBrightness = aBrightness * twinkle * uOpacity;
            gl_PointSize = aSize * (200.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
        }
    `;

    const starFragmentShader = `
        varying float vBrightness;

        void main() {
            vec2 center = gl_PointCoord - 0.5;
            float dist = length(center);
            if (dist > 0.5) discard;

            float core = smoothstep(0.5, 0.05, dist);
            float glow = smoothstep(0.5, 0.2, dist) * 0.5;
            float alpha = (core + glow) * vBrightness;

            vec3 warmWhite = vec3(1.0, 0.95, 0.88);
            vec3 coolWhite = vec3(0.88, 0.92, 1.0);
            vec3 color = mix(warmWhite, coolWhite, step(0.5, fract(vBrightness * 7.3)));

            gl_FragColor = vec4(color * vBrightness, alpha);
        }
    `;

    const starUniforms = {
        uTime: { value: 0 },
        uOpacity: { value: 0 }
    };

    const starMaterial = new THREE.ShaderMaterial({
        vertexShader: starVertexShader,
        fragmentShader: starFragmentShader,
        uniforms: starUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    const starField = new THREE.Points(starGeometry, starMaterial);
    spaceGroup.add(starField);

    // ========== 2. VISIBLE SPECTRUM BEAM ==========
    const beamGroup = new THREE.Group();
    beamGroup.visible = false;
    spaceGroup.add(beamGroup);

    const whiteBeamGeom = new THREE.CylinderGeometry(0.15, 0.15, 90, 12);
    const whiteBeamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    const whiteBeam = new THREE.Mesh(whiteBeamGeom, whiteBeamMat);
    whiteBeam.rotation.z = Math.PI / 2;
    beamGroup.add(whiteBeam);

    const whiteGlowGeom = new THREE.CylinderGeometry(0.6, 0.6, 90, 12);
    const whiteGlowMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
    });
    const whiteGlow = new THREE.Mesh(whiteGlowGeom, whiteGlowMat);
    whiteGlow.rotation.z = Math.PI / 2;
    beamGroup.add(whiteGlow);

    const spectrumColors = [
        0xff0000, 0xff4500, 0xff8c00, 0xffd700, 0xadff2f,
        0x00ff7f, 0x00ced1, 0x1e90ff, 0x6a5acd, 0x8b00ff
    ];
    const beamLines = [];

    spectrumColors.forEach((colorHex, idx) => {
        const offset = (idx - 4.5) * 0.55;

        const bandGeom = new THREE.CylinderGeometry(0.08, 0.08, 90, 8);
        const bandMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0 });
        const band = new THREE.Mesh(bandGeom, bandMat);
        band.rotation.z = Math.PI / 2;
        band.position.y = 0;
        beamGroup.add(band);

        const glowGeom = new THREE.CylinderGeometry(0.25, 0.25, 90, 8);
        const glowMat = new THREE.MeshBasicMaterial({
            color: colorHex, transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        const glow = new THREE.Mesh(glowGeom, glowMat);
        glow.rotation.z = Math.PI / 2;
        glow.position.y = 0;
        beamGroup.add(glow);

        beamLines.push({ band, glow, bandMat, glowMat, targetY: offset });
    });

    // Lens flare sprite
    const flareCanvas = document.createElement('canvas');
    flareCanvas.width = 128;
    flareCanvas.height = 128;
    const flareCtx = flareCanvas.getContext('2d');
    const flareGrad = flareCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    flareGrad.addColorStop(0, 'rgba(255,255,255,1)');
    flareGrad.addColorStop(0.15, 'rgba(255,240,200,0.8)');
    flareGrad.addColorStop(0.5, 'rgba(255,200,100,0.2)');
    flareGrad.addColorStop(1, 'rgba(255,200,100,0)');
    flareCtx.fillStyle = flareGrad;
    flareCtx.fillRect(0, 0, 128, 128);

    const flareTexture = new THREE.CanvasTexture(flareCanvas);
    const flareMat = new THREE.SpriteMaterial({
        map: flareTexture, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false
    });
    const flareSprite = new THREE.Sprite(flareMat);
    flareSprite.scale.set(8, 8, 1);
    flareSprite.position.set(-40, 0, 0);
    beamGroup.add(flareSprite);

    // ========== 3. TELESCOPE SILHOUETTE ==========
    const telescopeGroup = new THREE.Group();
    telescopeGroup.visible = false;
    spaceGroup.add(telescopeGroup);

    const tubeGeom = new THREE.CylinderGeometry(0.5, 0.8, 14, 12);
    const tubeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a2e, transparent: true, opacity: 0 });
    const tube = new THREE.Mesh(tubeGeom, tubeMat);
    tube.rotation.z = Math.PI / 6;
    tube.position.set(-20, -5, 5);
    telescopeGroup.add(tube);

    const eyeGeom = new THREE.CylinderGeometry(0.3, 0.3, 2, 8);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a2e, transparent: true, opacity: 0 });
    const eyepiece = new THREE.Mesh(eyeGeom, eyeMat);
    eyepiece.rotation.z = Math.PI / 6;
    eyepiece.position.set(-24.5, -7.5, 5);
    telescopeGroup.add(eyepiece);

    const legMaterial = new THREE.LineBasicMaterial({ color: 0x1a1a2e, transparent: true, opacity: 0, linewidth: 2 });
    const legPositions = [
        [new THREE.Vector3(-20, -12, 5), new THREE.Vector3(-23, -20, 3)],
        [new THREE.Vector3(-20, -12, 5), new THREE.Vector3(-17, -20, 3)],
        [new THREE.Vector3(-20, -12, 5), new THREE.Vector3(-20, -20, 8)]
    ];

    const legs = [];
    legPositions.forEach(([start, end]) => {
        const geom = new THREE.BufferGeometry().setFromPoints([start, end]);
        const leg = new THREE.Line(geom, legMaterial.clone());
        telescopeGroup.add(leg);
        legs.push(leg);
    });

    // ========== 4. QUESTION-MARK CONSTELLATION ==========
    const constellationGroup = new THREE.Group();
    constellationGroup.visible = false;
    spaceGroup.add(constellationGroup);

    const qMarkPoints = [
        new THREE.Vector3(-6, 18, 0),
        new THREE.Vector3(0, 22, -2),
        new THREE.Vector3(6, 18, -4),
        new THREE.Vector3(4, 10, -2),
        new THREE.Vector3(0, 4, 0),
        new THREE.Vector3(0, -2, 1),
        new THREE.Vector3(0, -10, 2)
    ];

    const constellationStars = [];

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 64;
    glowCanvas.height = 64;
    const glowCtx = glowCanvas.getContext('2d');
    const glowGrad = glowCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    glowGrad.addColorStop(0, 'rgba(255,255,255,1)');
    glowGrad.addColorStop(0.2, 'rgba(224,184,76,0.6)');
    glowGrad.addColorStop(0.5, 'rgba(224,184,76,0.15)');
    glowGrad.addColorStop(1, 'rgba(224,184,76,0)');
    glowCtx.fillStyle = glowGrad;
    glowCtx.fillRect(0, 0, 64, 64);
    const starGlowTexture = new THREE.CanvasTexture(glowCanvas);

    qMarkPoints.forEach((pos) => {
        const sphereGeom = new THREE.SphereGeometry(0.8, 20, 20);
        const sphereMat = new THREE.MeshBasicMaterial({
            color: 0xffffff, transparent: true, opacity: 0
        });
        const star = new THREE.Mesh(sphereGeom, sphereMat);
        star.position.copy(pos);
        constellationGroup.add(star);

        const spriteMat = new THREE.SpriteMaterial({
            map: starGlowTexture, transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(5, 5, 1);
        sprite.position.copy(pos);
        constellationGroup.add(sprite);

        constellationStars.push({ star, sprite, sphereMat, spriteMat });
    });

    const conLinesMat = new THREE.LineBasicMaterial({
        color: 0xe0b84c, transparent: true, opacity: 0, linewidth: 1
    });
    const linePoints = qMarkPoints.slice(0, 6);
    const conLinesGeom = new THREE.BufferGeometry().setFromPoints(linePoints);
    const constellationLines = new THREE.Line(conLinesGeom, conLinesMat);
    constellationGroup.add(constellationLines);

    // ========== 5. LOGO REVEAL ==========
    const logoGroup = new THREE.Group();
    logoGroup.visible = false;
    spaceGroup.add(logoGroup);

    const textureLoader = new THREE.TextureLoader();
    let logoMesh, logoGlowMesh;

    // Soft warm white/gold radial gradient glow texture
    const logoGlowCanvas = document.createElement('canvas');
    logoGlowCanvas.width = 256;
    logoGlowCanvas.height = 256;
    const logoGlowCtx = logoGlowCanvas.getContext('2d');
    const logoGlowGrad = logoGlowCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    logoGlowGrad.addColorStop(0, 'rgba(255, 245, 220, 0.45)');
    logoGlowGrad.addColorStop(0.3, 'rgba(224, 184, 76, 0.15)');
    logoGlowGrad.addColorStop(0.7, 'rgba(224, 184, 76, 0.03)');
    logoGlowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    logoGlowCtx.fillStyle = logoGlowGrad;
    logoGlowCtx.fillRect(0, 0, 256, 256);
    const logoGlowTexture = new THREE.CanvasTexture(logoGlowCanvas);

    textureLoader.load('/static/image/cropped_circle_image.png', (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;

        // Logo plane (perfect circle cropped PNG)
        const logoGeom = new THREE.PlaneGeometry(16, 16);
        const logoMat = new THREE.MeshBasicMaterial({
            map: texture, transparent: true, opacity: 0, side: THREE.DoubleSide
        });
        logoMesh = new THREE.Mesh(logoGeom, logoMat);
        logoMesh.position.set(0, 0, 40);
        logoGroup.add(logoMesh);

        // Glow behind logo
        const glowGeom = new THREE.PlaneGeometry(28, 28);
        const glowMat = new THREE.MeshBasicMaterial({
            map: logoGlowTexture, transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        logoGlowMesh = new THREE.Mesh(glowGeom, glowMat);
        logoGlowMesh.position.set(0, 0, 39.5);
        logoGroup.add(logoGlowMesh);
    });

    // Cosmic particles around logo
    const cosmicCount = 180;
    const cosmicPositions = new Float32Array(cosmicCount * 3);
    const cosmicColors = new Float32Array(cosmicCount * 3);

    for (let i = 0; i < cosmicCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 10 + Math.random() * 15;
        cosmicPositions[i * 3] = Math.cos(angle) * radius;
        cosmicPositions[i * 3 + 1] = Math.sin(angle) * radius + (Math.random() - 0.5) * 8;
        cosmicPositions[i * 3 + 2] = 38 + (Math.random() - 0.5) * 10;

        if (Math.random() > 0.4) {
            cosmicColors[i * 3] = 0.88; cosmicColors[i * 3 + 1] = 0.72; cosmicColors[i * 3 + 2] = 0.3;
        } else {
            cosmicColors[i * 3] = 1; cosmicColors[i * 3 + 1] = 1; cosmicColors[i * 3 + 2] = 0.95;
        }
    }

    const cosmicGeom = new THREE.BufferGeometry();
    cosmicGeom.setAttribute('position', new THREE.BufferAttribute(cosmicPositions, 3));
    cosmicGeom.setAttribute('color', new THREE.BufferAttribute(cosmicColors, 3));

    const cosmicMat = new THREE.PointsMaterial({
        size: 0.25, vertexColors: true, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    });
    const cosmicParticles = new THREE.Points(cosmicGeom, cosmicMat);
    logoGroup.add(cosmicParticles);


    // ========== TEXT ANIMATION HELPERS ==========
    function setTextWithReveal(text, isTagline) {
        if (isTagline) {
            textEl.innerHTML = text;
            textEl.classList.add('text-reveal-active');
            return;
        }
        const chars = text.split('');
        textEl.innerHTML = chars.map((c, i) =>
            c === ' '
                ? ' '
                : `<span class="char-reveal" style="animation-delay:${i * 0.03}s">${c}</span>`
        ).join('');
        textEl.classList.add('text-reveal-active');
    }

    // Unchanged helpers...
    function hideText() {
        textEl.classList.remove('text-reveal-active');
    }

    let lastTextPhase = -1;

    // ========== GSAP SCROLL TIMELINE ==========
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Hide scroll indicator on initial scroll
        gsap.to('.scroll-indicator', {
            scrollTrigger: {
                trigger: '.hero-section',
                start: 'top top',
                end: 'bottom 80%',
                scrub: true
            },
            opacity: 0,
            y: 15
        });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: '+=5500',
                scrub: 1.5,
                pin: true,
                anticipatePin: 1,
                onUpdate: (self) => {
                    const p = self.progress;

                    let phase;
                    if (p < 0.15) phase = 0;
                    else if (p < 0.18) phase = -1;
                    else if (p < 0.32) phase = 1;
                    else if (p < 0.35) phase = -1;
                    else if (p < 0.50) phase = 2;
                    else if (p < 0.53) phase = -1;
                    else if (p < 0.62) phase = 3;
                    else if (p < 0.65) phase = -1;
                    else if (p < 0.75) phase = 4;
                    else if (p < 0.78) phase = -1;
                    else if (p < 0.85) phase = 5;
                    else phase = 6;

                    if (phase !== lastTextPhase) {
                        lastTextPhase = phase;
                        if (phase === -1) {
                            hideText();
                        } else if (phase === 0) {
                            textEl.style.opacity = '';
                            setTextWithReveal("Everything you've ever seen...");
                        } else if (phase === 1) {
                            setTextWithReveal("...is only a small part of reality.");
                        } else if (phase === 2) {
                            setTextWithReveal("Beyond visible light lies an unseen universe.");
                        } else if (phase === 3) {
                            setTextWithReveal("We don't explore because we have answers.");
                        } else if (phase === 4) {
                            setTextWithReveal("We explore because we have questions.");
                        } else if (phase === 5) {
                            hideText();
                        } else if (phase === 6) {
                            setTextWithReveal(
                                '<span class="final-hero-title">REALITY IS BIGGER THAN PERCEPTION</span>' +
                                '<a href="#about-section" class="final-hero-cta text-gold d-inline-block mt-4">EXPLORE BEYOND <span class="arrow-bounce">↓</span></a>',
                                true
                            );
                        }
                    }

                    if (phase >= 0 && phase <= 4) {
                        const phaseStarts = [0, 0.18, 0.35, 0.53, 0.65];
                        const phaseEnds = [0.15, 0.32, 0.50, 0.62, 0.75];
                        const ps = phaseStarts[phase];
                        const pe = phaseEnds[phase];
                        const mid = (ps + pe) / 2;
                        const fadeIn = gsap.utils.clamp(0, 1, (p - ps) / (mid - ps));
                        const fadeOut = gsap.utils.clamp(0, 1, (pe - p) / (pe - mid));
                        textEl.style.opacity = Math.min(fadeIn, fadeOut);
                    } else if (phase === 6) {
                        textEl.style.opacity = gsap.utils.clamp(0, 1, (p - 0.85) * 10);
                    }
                }
            }
        });

        // Scene 1: The Unknown (0.0 -> 0.18)
        tl.to(starUniforms.uOpacity, { value: 0.9, duration: 2 }, 0);
        tl.to(spaceGroup.rotation, { y: 0.08, duration: 2 }, 0);
        tl.to(camera.position, { z: 88, duration: 2, ease: 'power2.inOut' }, 0);

        // Scene 2: Visible Reality (0.18 -> 0.35)
        tl.set(beamGroup, { visible: true }, 2);
        tl.to(whiteBeamMat, { opacity: 0.95, duration: 0.8 }, 2.2);
        tl.to(whiteGlowMat, { opacity: 0.25, duration: 0.8 }, 2.2);
        tl.to(flareMat, { opacity: 0.9, duration: 0.6 }, 2.4);

        beamLines.forEach((line, idx) => {
            tl.to(line.band.position, { y: line.targetY * 1.8, duration: 1.2, ease: 'power2.out' }, 2.8 + idx * 0.05);
            tl.to(line.bandMat, { opacity: 0.9, duration: 1 }, 2.8 + idx * 0.05);
            tl.to(line.glow.position, { y: line.targetY * 1.8, duration: 1.2, ease: 'power2.out' }, 2.8 + idx * 0.05);
            tl.to(line.glowMat, { opacity: 0.35, duration: 1 }, 2.8 + idx * 0.05);
        });
        tl.to(whiteBeamMat, { opacity: 0.15, duration: 1 }, 3.5);
        tl.to(camera.position, { z: 78, duration: 2, ease: 'power2.inOut' }, 2.2);
        tl.to(spaceGroup.rotation, { y: 0.2, duration: 2 }, 2.2);

        // Scene 3: Telescope + Beyond (0.35 -> 0.53)
        tl.set(telescopeGroup, { visible: true }, 4.2);
        tl.to(tubeMat, { opacity: 0.85, duration: 1.2 }, 4.4);
        tl.to(eyeMat, { opacity: 0.85, duration: 1.2 }, 4.4);
        legs.forEach(leg => {
            tl.to(leg.material, { opacity: 0.85, duration: 1.2 }, 4.4);
        });

        beamLines.forEach((line) => {
            tl.to(line.bandMat, { opacity: 0, duration: 1.2 }, 5.2);
            tl.to(line.glowMat, { opacity: 0, duration: 1.2 }, 5.2);
        });
        tl.to(whiteBeamMat, { opacity: 0, duration: 1 }, 5.2);
        tl.to(whiteGlowMat, { opacity: 0, duration: 1 }, 5.2);
        tl.to(flareMat, { opacity: 0, duration: 0.8 }, 5.2);
        tl.set(beamGroup, { visible: false }, 5.2);

        tl.to(camera.position, { z: 65, x: -5, duration: 2.5, ease: 'power3.inOut' }, 4.4);
        tl.to(spaceGroup.rotation, { y: -0.1, x: 0.05, duration: 2.5 }, 4.4);
        tl.to(starUniforms.uOpacity, { value: 1.0, duration: 1.5 }, 4.5);

        tl.to(tubeMat, { opacity: 0, duration: 1 }, 6);
        tl.to(eyeMat, { opacity: 0, duration: 1 }, 6);
        legs.forEach(leg => {
            tl.to(leg.material, { opacity: 0, duration: 1 }, 6);
        });
        tl.set(telescopeGroup, { visible: false }, 6.2);

        // Scene 4: Constellation (0.53 -> 0.78)
        tl.set(constellationGroup, { visible: true }, 7);
        tl.to(camera.position, { x: 0, y: 5, z: 40, duration: 3, ease: 'power2.inOut' }, 7);
        tl.to(starUniforms.uOpacity, { value: 0.4, duration: 2 }, 7);

        constellationStars.forEach((s, idx) => {
            const delay = 7.5 + idx * 0.35;
            tl.to(s.sphereMat, { opacity: 1, duration: 0.6 }, delay);
            tl.to(s.spriteMat, { opacity: 0.8, duration: 0.6 }, delay);
            tl.fromTo(s.star.scale, { x: 0.3, y: 0.3, z: 0.3 }, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'back.out(2)' }, delay);
        });

        tl.to(conLinesMat, { opacity: 0.6, duration: 1.5 }, 9.5);

        // Scene 5: Logo Reveal (0.78 -> 1.0)
        tl.to(conLinesMat, { opacity: 0, duration: 1 }, 11);
        constellationStars.forEach(s => {
            tl.to(s.sphereMat, { opacity: 0, duration: 1 }, 11);
            tl.to(s.spriteMat, { opacity: 0, duration: 1 }, 11);
        });
        tl.to(starUniforms.uOpacity, { value: 0.2, duration: 1.5 }, 11);
        tl.set(constellationGroup, { visible: false }, 11);

        tl.set(logoGroup, { visible: true }, 11.5);
        tl.to(camera.position, { x: 0, y: 0, z: 65, duration: 2.5, ease: 'power2.out' }, 11.5);

        tl.add(() => {
            if (logoMesh) {
                gsap.to(logoMesh.material, { opacity: 1, duration: 2.5 });
                gsap.fromTo(logoMesh.scale,
                    { x: 0.9, y: 0.9, z: 0.9 },
                    { x: 1.0, y: 1.0, duration: 2.5, ease: 'power2.out' }
                );
            }
            if (logoGlowMesh) {
                gsap.to(logoGlowMesh.material, { opacity: 1, duration: 3 });
            }
        }, 12);

        tl.to(cosmicMat, { opacity: 0.6, duration: 2 }, 12);
        tl.to(bloomPass, { strength: 1.2, duration: 1.5 }, 12);
        tl.to(bloomPass, { strength: 0.6, duration: 1.5 }, 13.5);
    }


    // ========== RENDER LOOP ==========
    let frameId;
    const clock = new THREE.Clock();

    function animate() {
        const elapsed = clock.getElapsedTime();

        starUniforms.uTime.value = elapsed;
        starField.rotation.y = elapsed * 0.01;
        starField.rotation.x = elapsed * 0.003;

        // Centered logo gently floats with zero rotation or tilt
        if (logoMesh) {
            logoMesh.position.y = Math.sin(elapsed * 1.2) * 0.4;
        }
        if (logoGlowMesh) {
            logoGlowMesh.position.y = Math.sin(elapsed * 1.2) * 0.4;
        }

        const posArr = cosmicGeom.attributes.position.array;
        for (let i = 0; i < cosmicCount; i++) {
            posArr[i * 3] += Math.sin(elapsed * 0.5 + i) * 0.003;
            posArr[i * 3 + 1] += Math.cos(elapsed * 0.3 + i * 0.7) * 0.003;
        }
        cosmicGeom.attributes.position.needsUpdate = true;

        camera.position.x += Math.sin(elapsed * 0.4) * 0.002;
        camera.position.y += Math.cos(elapsed * 0.3) * 0.002;

        composer.render();
        frameId = requestAnimationFrame(animate);
    }
    animate();


    // ========== RESIZE ==========
    const handleResize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        composer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    window.addEventListener('beforeunload', () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', handleResize);
    });
});
