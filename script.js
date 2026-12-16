/* ==========================================================================
   A Little World for Kittsuumi — Interactive Script
   Vanilla JS: starry night sky, shooting stars, meadow details, 3D door
   opening sequence, golden particle burst, confetti, and message reveal.
   ========================================================================== */

(() => {
  "use strict";

  // DOM References
  const world = document.getElementById("world");
  const starfield = document.getElementById("starfield");
  const shootingStarsLayer = document.getElementById("shooting-stars");
  const meadowDetails = document.getElementById("meadow-details");
  const doorButton = document.getElementById("cottage-door");
  const floatingSpirits = document.getElementById("floating-spirits");
  const birthdaySection = document.getElementById("birthday-section");
  const birthdayCard = document.getElementById("birthday-card");
  const canvas = document.getElementById("effects-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  const entryCurtain = document.getElementById("entry-curtain");
  const curtainPrompt = document.getElementById("curtain-prompt");
  const curtainGood = document.getElementById("curtain-good");
  const enterPlayBtn = document.getElementById("enter-play-btn");
  const enterQuietBtn = document.getElementById("enter-quiet-btn");

  // Accessibility: Respect reduced-motion user preference
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = () => motionQuery.matches;

  // Track single-use entry curtain, door interaction & music state
  let hasEnteredWorld = false;
  let hasOpened = false;
  let userMutedMusic = false;
  let volumeFadeId = null;

  /* ------------------------------------------------------------------------
     1. UTILITY HELPERS
     ------------------------------------------------------------------------ */
  const randomBetween = (min, max) => Math.random() * (max - min) + min;
  const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];

  /* ------------------------------------------------------------------------
     2. GENERATE TWINKLING STARFIELD (200 STARS)
     ------------------------------------------------------------------------ */
  function createStarfield() {
    if (!starfield) return;

    const fragment = document.createDocumentFragment();
    const starCount = 200;
    const tintClasses = ["", "", "", "star--gold", "star--blue"];

    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("span");
      const tint = pickRandom(tintClasses);
      star.className = tint ? `star ${tint}` : "star";

      const size = randomBetween(1.1, 3.1).toFixed(2);
      const x = randomBetween(0.5, 99.5).toFixed(2);
      const y = randomBetween(1.5, 72).toFixed(2);
      const duration = randomBetween(2.4, 5.6).toFixed(2);
      const delay = randomBetween(0, 5.5).toFixed(2);
      const minOpacity = randomBetween(0.15, 0.42).toFixed(2);
      const maxOpacity = randomBetween(0.75, 1).toFixed(2);

      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${x}%`;
      star.style.top = `${y}%`;
      star.style.setProperty("--twinkle-duration", `${duration}s`);
      star.style.setProperty("--twinkle-delay", `${delay}s`);
      star.style.setProperty("--star-min", minOpacity);
      star.style.setProperty("--star-max", maxOpacity);
      star.style.setProperty("--star-opacity", maxOpacity);

      fragment.appendChild(star);
    }

    starfield.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     3. GENERATE MEADOW GRASS TUFTS, DECORATIVE FLOWERS & FIREFLIES
     ------------------------------------------------------------------------ */
  function createMeadowDetails() {
    if (!meadowDetails) return;

    const fragment = document.createDocumentFragment();
    const bladePalettes = [
      { tip: "#82ec9f", mid: "#3fa768" },
      { tip: "#6bd88d", mid: "#2f8d54" },
      { tip: "#96f2aa", mid: "#4cb573" },
    ];

    // Place dense 5-blade tapered grass tufts across the green hills (avoiding stone path center)
    const grassCount = 92;
    for (let i = 0; i < grassCount; i++) {
      const tuft = document.createElement("span");
      tuft.className = "grass-tuft";

      const onLeft = i % 2 === 0;
      const x = onLeft ? randomBetween(1, 43) : randomBetween(57, 98);
      const y = randomBetween(2, 165);

      // Perspective scaling: taller blades near foreground, finer blades higher up the hill
      const depthScale = 1.15 - (y / 170) * 0.48;
      const bladeSpecs = [
        { tx: -7, rot: -26, hMult: 0.78 },
        { tx: -3, rot: -12, hMult: 0.96 },
        { tx: 0, rot: 2, hMult: 1.1 },
        { tx: 4, rot: 14, hMult: 0.92 },
        { tx: 8, rot: 27, hMult: 0.74 },
      ];

      bladeSpecs.forEach((spec) => {
        const blade = document.createElement("span");
        blade.className = "grass-blade";
        const palette = pickRandom(bladePalettes);
        const h = randomBetween(14, 23) * depthScale * spec.hMult;

        blade.style.setProperty("--w", `${(randomBetween(3.2, 4.6) * depthScale).toFixed(1)}px`);
        blade.style.setProperty("--h", `${h.toFixed(1)}px`);
        blade.style.setProperty("--tx", `${spec.tx}px`);
        blade.style.setProperty("--rot", `${(spec.rot + randomBetween(-4, 4)).toFixed(1)}deg`);
        blade.style.setProperty("--tip", palette.tip);
        blade.style.setProperty("--mid", palette.mid);
        tuft.appendChild(blade);
      });

      tuft.style.setProperty("--x", `${x.toFixed(1)}%`);
      tuft.style.setProperty("--y", `${y.toFixed(0)}px`);
      tuft.style.setProperty("--sway-dur", `${randomBetween(3.2, 5.2).toFixed(2)}s`);
      tuft.style.setProperty("--sway-delay", `${randomBetween(0, 3.2).toFixed(2)}s`);

      fragment.appendChild(tuft);
    }

    // Add tiny pastel night flowers
    const flowerPalettes = [
      { petal: "#ffe39b", glow: "rgba(255, 227, 155, 0.78)" },
      { petal: "#ffa8c5", glow: "rgba(255, 168, 197, 0.78)" },
      { petal: "#d3baff", glow: "rgba(211, 186, 255, 0.78)" },
      { petal: "#bae0ff", glow: "rgba(186, 224, 255, 0.75)" },
    ];

    const flowerCount = 28;
    for (let i = 0; i < flowerCount; i++) {
      const flower = document.createElement("span");
      flower.className = "flower";

      const onLeft = i % 2 === 0;
      const x = onLeft ? randomBetween(3, 42) : randomBetween(58, 96);
      const y = randomBetween(8, 150);
      const palette = pickRandom(flowerPalettes);

      flower.style.setProperty("--x", `${x.toFixed(1)}%`);
      flower.style.setProperty("--y", `${y.toFixed(0)}px`);
      flower.style.setProperty("--petal-color", palette.petal);
      flower.style.setProperty("--petal-glow", palette.glow);
      flower.style.setProperty("--sway-dur", `${randomBetween(3.8, 5.6).toFixed(2)}s`);
      flower.style.setProperty("--sway-delay", `${randomBetween(0, 3.5).toFixed(2)}s`);

      fragment.appendChild(flower);
    }

    // Add gentle glowing fireflies drifting above the meadow
    const fireflyCount = 18;
    for (let i = 0; i < fireflyCount; i++) {
      const firefly = document.createElement("span");
      firefly.className = "firefly";

      const x = randomBetween(5, 95);
      const y = randomBetween(28, 200);

      firefly.style.setProperty("--x", `${x.toFixed(1)}%`);
      firefly.style.setProperty("--y", `${y.toFixed(0)}px`);
      firefly.style.setProperty("--ff-x", `${randomBetween(-14, 14).toFixed(0)}px`);
      firefly.style.setProperty("--ff-y", `${randomBetween(-22, -8).toFixed(0)}px`);
      firefly.style.setProperty("--ff-dur", `${randomBetween(4.2, 7.2).toFixed(2)}s`);
      firefly.style.setProperty("--ff-delay", `${randomBetween(0, 4.5).toFixed(2)}s`);

      fragment.appendChild(firefly);
    }

    meadowDetails.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     4. OCCASIONAL SHOOTING STARS
     ------------------------------------------------------------------------ */
  function spawnShootingStar() {
    if (!shootingStarsLayer || prefersReducedMotion() || document.hidden) return;

    const star = document.createElement("span");
    star.className = "shooting-star";

    const startX = randomBetween(8, 75);
    const startY = randomBetween(5, 34);
    const angle = randomBetween(16, 32);
    const distance = randomBetween(240, 420);
    const duration = randomBetween(1.1, 1.6);

    star.style.left = `${startX.toFixed(1)}%`;
    star.style.top = `${startY.toFixed(1)}%`;
    star.style.setProperty("--shoot-angle", `${angle.toFixed(1)}deg`);
    star.style.setProperty("--shoot-distance", `${distance.toFixed(0)}px`);
    star.style.setProperty("--shoot-duration", `${duration.toFixed(2)}s`);

    shootingStarsLayer.appendChild(star);

    const removeStar = () => {
      if (star.parentNode) star.parentNode.removeChild(star);
    };

    star.addEventListener("animationend", removeStar, { once: true });
    window.setTimeout(removeStar, (duration + 0.5) * 1000);
  }

  function startShootingStarsLoop() {
    if (prefersReducedMotion()) return;

    // Gentle early shooting star so the sky feels alive shortly after arrival
    window.setTimeout(spawnShootingStar, 1800);

    const scheduleNext = () => {
      const delay = randomBetween(4500, 9000);
      window.setTimeout(() => {
        spawnShootingStar();
        scheduleNext();
      }, delay);
    };

    scheduleNext();
  }

  /* ------------------------------------------------------------------------
     5. CANVAS PARTICLE ENGINE (GOLDEN BURST & ELEGANT CONFETTI)
     ------------------------------------------------------------------------ */
  const particles = [];
  let animationFrameId = null;
  let confettiSpawnStopTime = 0;

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function addGoldenBurst(originX, originY) {
    const burstCount = 72;
    const goldPalette = ["#fff8d6", "#ffe38f", "#ffc95c", "#ffae42", "#ffffff"];

    for (let i = 0; i < burstCount; i++) {
      const angle = randomBetween(0, Math.PI * 2);
      const speed = randomBetween(1.8, 7.6);
      particles.push({
        kind: "spark",
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - randomBetween(0.6, 2.4),
        radius: randomBetween(1.6, 4.2),
        color: pickRandom(goldPalette),
        alpha: 1,
        decay: randomBetween(0.011, 0.02),
        gravity: 0.06,
      });
    }
  }

  function createConfettiPiece(fromTop = true) {
    const confettiColors = [
      "#ffe082", // Soft gold
      "#ff9ebb", // Rose pink
      "#fff4d2", // Champagne cream
      "#9fd3ff", // Starlight blue
      "#d5b8ff", // Soft lavender
      "#ffb685", // Warm peach
    ];

    return {
      kind: "confetti",
      x: randomBetween(0, window.innerWidth),
      y: fromTop ? randomBetween(-60, -10) : randomBetween(-20, window.innerHeight * 0.25),
      vx: randomBetween(-0.8, 0.8),
      vy: randomBetween(1.6, 3.3),
      width: randomBetween(6, 10),
      height: randomBetween(4, 7),
      color: pickRandom(confettiColors),
      alpha: randomBetween(0.82, 1),
      tilt: randomBetween(0, Math.PI * 2),
      tiltSpeed: randomBetween(0.05, 0.13),
      swayOffset: randomBetween(0, Math.PI * 2),
      swaySpeed: randomBetween(0.02, 0.05),
    };
  }

  function startConfettiShower() {
    for (let i = 0; i < 65; i++) {
      particles.push(createConfettiPiece(false));
    }
    // Keep adding gentle confetti waves for 4.5 seconds
    confettiSpawnStopTime = performance.now() + 4500;
  }

  function renderParticles(now) {
    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Spawn gentle additional confetti during active shower window
    if (now < confettiSpawnStopTime && particles.length < 160 && Math.random() < 0.45) {
      particles.push(createConfettiPiece(true));
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      if (p.kind === "spark") {
        p.vx *= 0.982;
        p.vy = p.vy * 0.982 + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "confetti") {
        p.swayOffset += p.swaySpeed;
        p.tilt += p.tiltSpeed;
        p.x += p.vx + Math.sin(p.swayOffset) * 0.65;
        p.y += p.vy;

        // Fade out gently near bottom of screen
        if (p.y > window.innerHeight - 100) {
          p.alpha -= 0.02;
        }

        if (p.y > window.innerHeight + 25 || p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.tilt * 0.4);
        ctx.scale(1, Math.cos(p.tilt));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        ctx.restore();
      }
    }

    if (particles.length > 0 || now < confettiSpawnStopTime) {
      animationFrameId = window.requestAnimationFrame(renderParticles);
    } else {
      animationFrameId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function ensureCanvasLoop() {
    if (!animationFrameId) {
      animationFrameId = window.requestAnimationFrame(renderParticles);
    }
  }

  /* ------------------------------------------------------------------------
     6. FLOATING GLOWING HEARTS & STARS RISING FROM THE DOORWAY
     ------------------------------------------------------------------------ */
  function releaseFloatingHeartsAndStars() {
    if (!floatingSpirits || prefersReducedMotion()) return;

    const motifs = [
      { char: "♥", color: "#ff8fab", glow: "rgba(255, 143, 171, 0.85)" },
      { char: "✦", color: "#ffe396", glow: "rgba(255, 227, 150, 0.9)" },
      { char: "✧", color: "#ffd1dc", glow: "rgba(255, 209, 220, 0.85)" },
      { char: "♥", color: "#ffc2d1", glow: "rgba(255, 194, 209, 0.85)" },
    ];

    const totalSpirits = 26;
    for (let i = 0; i < totalSpirits; i++) {
      const delay = i * 160 + randomBetween(0, 140);

      window.setTimeout(() => {
        const el = document.createElement("span");
        const motif = pickRandom(motifs);

        el.className = "spirit";
        el.textContent = motif.char;
        el.style.setProperty("--spirit-color", motif.color);
        el.style.setProperty("--spirit-glow", motif.glow);
        el.style.setProperty("--spirit-size", `${randomBetween(13, 22).toFixed(0)}px`);
        el.style.setProperty("--drift-x", `${randomBetween(-95, 95).toFixed(0)}px`);
        el.style.setProperty("--rise-y", `${randomBetween(-290, -170).toFixed(0)}px`);
        el.style.setProperty("--spin", `${randomBetween(-25, 25).toFixed(0)}deg`);
        el.style.setProperty("--spirit-dur", `${randomBetween(3.2, 4.8).toFixed(2)}s`);

        floatingSpirits.appendChild(el);

        el.addEventListener(
          "animationend",
          () => {
            if (el.parentNode) el.parentNode.removeChild(el);
          },
          { once: true }
        );
      }, delay);
    }
  }

  /* ------------------------------------------------------------------------
     7. BACKGROUND MUSIC CONTROLLER (SMOOTH FADE-IN & TOGGLE)
     ------------------------------------------------------------------------ */
  function updateMusicUI(isPlaying) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute(
      "aria-label",
      isPlaying ? "Pause background song" : "Play background song"
    );
    if (musicLabel) {
      musicLabel.textContent = isPlaying ? "Music: On" : "Music: Off";
    }
  }

  function playBackgroundMusic() {
    if (!bgMusic) return;

    if (volumeFadeId) {
      window.clearInterval(volumeFadeId);
      volumeFadeId = null;
    }

    const targetVolume = 0.65;
    if (bgMusic.paused) {
      bgMusic.volume = 0.05;
    }

    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          updateMusicUI(true);
          volumeFadeId = window.setInterval(() => {
            if (!bgMusic || bgMusic.paused) {
              window.clearInterval(volumeFadeId);
              volumeFadeId = null;
              return;
            }
            const nextVol = Math.min(targetVolume, bgMusic.volume + 0.05);
            bgMusic.volume = nextVol;
            if (nextVol >= targetVolume) {
              window.clearInterval(volumeFadeId);
              volumeFadeId = null;
            }
          }, 110);
        })
        .catch(() => {
          updateMusicUI(false);
        });
    } else {
      bgMusic.volume = targetVolume;
      updateMusicUI(true);
    }
  }

  function pauseBackgroundMusic() {
    if (!bgMusic) return;
    if (volumeFadeId) {
      window.clearInterval(volumeFadeId);
      volumeFadeId = null;
    }
    bgMusic.pause();
    updateMusicUI(false);
  }

  function handleMusicToggle() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      userMutedMusic = false;
      playBackgroundMusic();
    } else {
      userMutedMusic = true;
      pauseBackgroundMusic();
    }
  }

  /* ------------------------------------------------------------------------
     7B. ENTRY GRAND DRAPE CURTAIN (PLAY MUSIC -> "GOOD FOR YOU!" -> PART)
     ------------------------------------------------------------------------ */
  function startGrandDrapeOpen() {
    if (!entryCurtain) return;
    document.body.classList.remove("curtain-active");
    entryCurtain.classList.add("is-parting");

    const hideDelay = prefersReducedMotion() ? 400 : 2450;
    window.setTimeout(() => {
      if (entryCurtain) entryCurtain.hidden = true;
    }, hideDelay);
  }

  function handleCurtainEnter(withMusic) {
    if (hasEnteredWorld || !entryCurtain) return;
    hasEnteredWorld = true;

    if (withMusic) {
      userMutedMusic = false;
      playBackgroundMusic();

      if (curtainPrompt) curtainPrompt.hidden = true;
      if (curtainGood) curtainGood.hidden = false;

      const goodDelay = prefersReducedMotion() ? 300 : 1200;
      window.setTimeout(startGrandDrapeOpen, goodDelay);
    } else {
      userMutedMusic = true;
      startGrandDrapeOpen();
    }
  }

  /* ------------------------------------------------------------------------
     8. MAIN INTERACTION — OPENING THE DOOR (TRIGGERS ONCE)
     ------------------------------------------------------------------------ */
  function revealBirthdayCard() {
    if (!birthdaySection) return;

    birthdaySection.hidden = false;

    // Trigger CSS fade-in + upward reveal on next animation frame
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        birthdaySection.classList.add("is-revealed");
      });
    });

    // Smoothly scroll to the birthday message on smaller screens (and when below fold)
    const isSmallScreen = window.innerWidth <= 900;
    const cardRect = birthdayCard ? birthdayCard.getBoundingClientRect() : null;
    const needsScroll = isSmallScreen || (cardRect && cardRect.top > window.innerHeight * 0.65);

    if (needsScroll) {
      window.setTimeout(() => {
        birthdaySection.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: window.innerWidth <= 640 ? "start" : "center",
        });
      }, prefersReducedMotion() ? 50 : 280);
    }
  }

  function handleDoorOpen() {
    // Ensure the door-opening surprise triggers only once
    if (hasOpened || !world || !doorButton) return;
    hasOpened = true;

    // 1 & 2 & 6. Swing door open in 3D, spill golden light, glow entire landscape
    world.classList.add("is-open");
    doorButton.setAttribute("aria-expanded", "true");
    doorButton.setAttribute("aria-disabled", "true");
    doorButton.tabIndex = -1;

    // Start background song smoothly inside user interaction gesture
    if (!userMutedMusic && bgMusic && bgMusic.paused) {
      playBackgroundMusic();
    }

    // 3, 4 & 5. Particle burst, elegant confetti, and upward hearts/stars
    if (!prefersReducedMotion()) {
      resizeCanvas();
      const doorRect = doorButton.getBoundingClientRect();
      const originX = doorRect.left + doorRect.width / 2;
      const originY = doorRect.top + doorRect.height / 2;

      addGoldenBurst(originX, originY);
      startConfettiShower();
      ensureCanvasLoop();
      releaseFloatingHeartsAndStars();
    }

    // 7 & 8. Reveal birthday message card and scroll smoothly into view
    const revealDelay = prefersReducedMotion() ? 180 : 950;
    window.setTimeout(revealBirthdayCard, revealDelay);
  }

  /* ------------------------------------------------------------------------
     9. INITIALIZATION
     ------------------------------------------------------------------------ */
  function init() {
    createStarfield();
    createMeadowDetails();
    startShootingStarsLoop();

    if (canvas) {
      resizeCanvas();
      window.addEventListener("resize", resizeCanvas);
    }

    if (doorButton) {
      doorButton.addEventListener("click", handleDoorOpen);
    }

    if (musicToggle) {
      musicToggle.addEventListener("click", handleMusicToggle);
    }

    if (enterPlayBtn) {
      enterPlayBtn.addEventListener("click", () => handleCurtainEnter(true));
    }

    if (enterQuietBtn) {
      enterQuietBtn.addEventListener("click", () => handleCurtainEnter(false));
    }

    if (bgMusic) {
      bgMusic.addEventListener("play", () => updateMusicUI(true));
      bgMusic.addEventListener("pause", () => updateMusicUI(false));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
