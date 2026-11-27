(() => {
  "use strict";

  const stage = document.getElementById("stage");
  const boy = document.getElementById("boy");
  const girl = document.getElementById("girl");
  const boyBubble = document.getElementById("boyBubble");
  const girlBubble = document.getElementById("girlBubble");
  const boyHand = document.getElementById("boyHandMarker");
  const girlHand = document.getElementById("girlHandMarker");
  const moon = document.getElementById("moon");
  const threadLayer = document.getElementById("threadLayer");
  const threadPath = document.getElementById("threadPath");
  const magicStar = document.getElementById("magicStar");
  const particleLayer = document.getElementById("particleLayer");
  const wishButton = document.getElementById("wishButton");
  const wishButtonText = document.getElementById("wishButtonText");
  const hint = document.getElementById("hint");
  const counter = document.getElementById("counter");
  const counterValue = document.getElementById("counterValue");
  const soundToggle = document.getElementById("soundToggle");
  const soundIcon = document.getElementById("soundIcon");
  const soundLabel = document.getElementById("soundLabel");
  const mobileToggle = document.getElementById("mobileToggle");
  const mobileLabel = document.getElementById("mobileLabel");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const d = (ms) => (reducedMotion ? Math.max(60, Math.round(ms * 0.25)) : ms);

  let busy = false;
  let wishes = 0;
  let mobileChosenByUser = false;

  const isCompact = () =>
    document.body.classList.contains("is-mobile") || window.innerWidth <= 700;

  function setMobileView(on) {
    document.body.classList.toggle("is-mobile", on);
    document.body.classList.toggle("is-narrow", window.innerWidth <= 380);
    mobileToggle.setAttribute("aria-pressed", String(on));
    mobileLabel.textContent = on ? "обычный вид" : "вид телефона";
    requestAnimationFrame(syncThreadSize);
  }

  setMobileView(window.innerWidth <= 700);

  mobileToggle.addEventListener("click", () => {
    mobileChosenByUser = true;
    setMobileView(!document.body.classList.contains("is-mobile"));
  });

  window.addEventListener("resize", () => {
    document.body.classList.toggle("is-narrow", window.innerWidth <= 380);
    if (!mobileChosenByUser) setMobileView(window.innerWidth <= 700);
  });

  const winningLine = "Лови, Ульяна! Эта - самая красивая, но ты красивее. ✦";

  const finalLines = [
    {
      boy: winningLine,
      girl: "Вау! Спасибо, Влад! 💛",
      hint: "Он правда достал... невероятно ✨",
      button: "Достать ещё одну",
    },
    {
      boy: winningLine,
      girl: "Я загадала желание... 💫",
      hint: "Говорят, звёзды исполняют желания",
      button: "Ещё одну, пожалуйста",
    },
    {
      boy: winningLine,
      girl: "Она будет моим маленьким чудом 💛",
      hint: "Самое главное — делиться чудом",
      button: "Загадай желание ✨",
    },
  ];

  /* ---------- Звёздное небо на canvas ---------- */

  const canvas = document.getElementById("starCanvas");
  const ctx = canvas.getContext("2d");
  let stars = [];
  let canvasWidth = 0;
  let canvasHeight = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    canvas.width = Math.floor(canvasWidth * dpr);
    canvas.height = Math.floor(canvasHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(280, Math.max(80, Math.round((canvasWidth * canvasHeight) / 6200)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight * 0.88,
      r: Math.random() * 1.35 + 0.35,
      base: Math.random() * 0.45 + 0.3,
      speed: Math.random() * 0.0016 + 0.0004,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.82,
    }));
  }

  function drawSky(now) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    for (const s of stars) {
      const twinkle = reducedMotion ? 0.85 : 0.65 + 0.35 * Math.sin(now * s.speed + s.phase);
      const alpha = s.base * twinkle;
      ctx.beginPath();
      ctx.fillStyle = s.warm ? `rgba(255, 231, 190, ${alpha})` : `rgba(240, 244, 255, ${alpha})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.25) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.35})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(s.x - s.r * 2.6, s.y);
        ctx.lineTo(s.x + s.r * 2.6, s.y);
        ctx.moveTo(s.x, s.y - s.r * 2.6);
        ctx.lineTo(s.x, s.y + s.r * 2.6);
        ctx.stroke();
      }
    }
    if (!reducedMotion) requestAnimationFrame(drawSky);
  }

  resizeCanvas();
  requestAnimationFrame(drawSky);
  window.addEventListener("resize", () => {
    resizeCanvas();
    syncThreadSize();
  });

  function syncThreadSize() {
    const rect = stage.getBoundingClientRect();
    threadLayer.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
  }
  syncThreadSize();

  if (!reducedMotion) {
    const shoot = () => {
      const el = document.createElement("span");
      el.className = "shooting-star";
      el.style.left = `${25 + Math.random() * 65}%`;
      el.style.top = `${3 + Math.random() * 28}%`;
      el.style.setProperty("--duration", `${900 + Math.random() * 600}ms`);
      document.querySelector(".sky").appendChild(el);
      window.setTimeout(() => el.remove(), 1700);
      window.setTimeout(shoot, 4200 + Math.random() * 6500);
    };
    window.setTimeout(shoot, 2600);
  }

  /* ---------- Маленький звук ---------- */

  let soundOn = false;
  let audioCtx = null;

  soundToggle.addEventListener("click", () => {
    soundOn = !soundOn;
    soundToggle.setAttribute("aria-pressed", String(soundOn));
    soundIcon.textContent = soundOn ? "♫" : "♪";
    soundLabel.textContent = soundOn ? "звук вкл." : "звук выкл.";
    if (soundOn) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = audioCtx || new AudioContextClass();
        audioCtx.resume();
        playChime("toggle");
      }
    }
  });

  function tone(freq, start, length, volume) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + length + 0.05);
  }

  function playChime(kind) {
    if (!soundOn || !audioCtx) return;
    const t = audioCtx.currentTime + 0.01;
    const notes =
      kind === "rise" ? [523.25, 659.25, 783.99, 1046.5] :
      kind === "fall" ? [1046.5, 880, 987.77, 1318.5] :
      kind === "toggle" ? [783.99, 1046.5] : [659.25];
    notes.forEach((freq, i) => tone(freq, t + i * 0.085, 0.85, 0.055));
  }

  /* ---------- Помощники анимации ---------- */

  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function animate(duration, onFrame) {
    return new Promise((resolve) => {
      const start = performance.now();
      const frame = (now) => {
        const p = Math.min(1, (now - start) / duration);
        onFrame(p);
        if (p < 1) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
  }

  function relativePosition(el) {
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top };
  }

  function quadratic(a, c, b, t) {
    const u = 1 - t;
    return {
      x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
      y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
    };
  }

  function placeStar(x, y, scale = 1, rotation = 0) {
    magicStar.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale}) rotate(${rotation}deg)`;
  }

  function setBubble(el, text) {
    el.textContent = text;
    el.classList.remove("is-changing");
    void el.offsetWidth;
    el.classList.add("is-changing");
  }

  function spawnParticle(x, y, kind = "spark", delay = 0, distance = 1) {
    const el = document.createElement("span");
    el.className = `particle particle--${kind}`;
    if (kind === "heart") el.textContent = "♥";
    if (kind === "spark") el.textContent = "✦";
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    particleLayer.appendChild(el);

    const angle = Math.random() * Math.PI * 2;
    const power = (40 + Math.random() * 110) * distance;
    const dx = Math.cos(angle) * power;
    const dy = Math.sin(angle) * power - 35 * distance;
    const duration = d(750 + Math.random() * 650);

    const animation = el.animate(
      [
        { transform: "translate(-50%, -50%) scale(.35)", opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.35}px), calc(-50% + ${dy * 0.35}px)) scale(1)`, opacity: 1, offset: 0.25 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 45 * distance}px)) scale(0)`, opacity: 0 },
      ],
      { duration, delay: d(delay), easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }
    );
    animation.onfinish = () => el.remove();
  }

  function burst(x, y, amount = 34) {
    const limit = reducedMotion ? 10 : isCompact() ? Math.min(amount, 22) : amount;
    for (let i = 0; i < limit; i++) {
      const roll = Math.random();
      const kind = roll > 0.86 ? "heart" : roll > 0.5 ? "spark" : "dot";
      spawnParticle(x, y, kind, i * 12, 1.1);
    }
  }

  /* ---------- Главное волшебство ---------- */

  async function makeWish() {
    if (busy) return;
    busy = true;
    wishButton.disabled = true;
    syncThreadSize();
    if (navigator.vibrate) navigator.vibrate(12);

    setBubble(boyBubble, "Смотри, Ульяна! ✨");
    setBubble(girlBubble, "Где? Где? 👀");
    hint.textContent = "Влад тянется к небу...";

    // 1. Влад поднимает руку.
    boy.classList.add("is-reaching");
    await wait(d(650));

    const hand = relativePosition(boyHand);
    const moonPoint = relativePosition(moon);
    const sky = { x: moonPoint.x + 8, y: moonPoint.y + 18 };

    // 2. Световая нить тянется от руки к небу.
    const curve = { x: hand.x + (sky.x - hand.x) * 0.34, y: Math.min(hand.y, sky.y) - 90 };
    await animate(d(700), (p) => {
      const e = easeOutCubic(p);
      const tip = quadratic(hand, curve, sky, e);
      threadPath.setAttribute("d", `M ${hand.x} ${hand.y} Q ${curve.x} ${curve.y} ${tip.x} ${tip.y}`);
      threadPath.style.opacity = String(Math.min(1, p * 3));
    });

    // 3. Звезда отрывается от неба и летит к Ульяне.
    magicStar.style.filter = `hue-rotate(${wishes * 28}deg)`;
    placeStar(sky.x, sky.y, 0.45, 0);
    magicStar.style.opacity = "1";
    playChime("rise");
    await wait(d(140));

    girl.classList.add("is-receiving");
    await wait(d(470));
    const girlTarget = relativePosition(girlHand);
    const fallControl = {
      x: (sky.x + girlTarget.x) / 2 + 46,
      y: Math.min(sky.y, girlTarget.y) - 95,
    };

    let lastSpark = 0;
    await animate(d(1050), (p) => {
      const e = easeInOutCubic(p);
      const pos = quadratic(sky, fallControl, girlTarget, e);
      const scale = 0.45 + 0.55 * Math.sin(Math.min(1, p * 1.15) * Math.PI * 0.9);
      placeStar(pos.x, pos.y, Math.max(0.55, scale), p * 520);
      threadPath.style.opacity = String(Math.max(0, 1 - p * 1.25));
      const now = performance.now();
      if (now - lastSpark > 55) {
        spawnParticle(pos.x, pos.y, Math.random() > 0.55 ? "spark" : "dot", 0, 0.55);
        lastSpark = now;
      }
    });

    // 4. Звезда у Ульяны в руках — фейерверк и новые реплики.
    placeStar(girlTarget.x, girlTarget.y - 8, 1, 0);
    burst(girlTarget.x, girlTarget.y - 8);
    playChime("fall");

    const line = finalLines[Math.min(wishes, finalLines.length - 1)];
    setBubble(boyBubble, line.boy);
    setBubble(girlBubble, line.girl);
    hint.textContent = line.hint;
    wishes += 1;
    counter.hidden = false;
    counterValue.textContent = String(wishes);
    wishButtonText.textContent = line.button;

    await wait(d(1000));
    magicStar.style.opacity = "0";
    threadPath.style.opacity = "0";
    threadPath.setAttribute("d", "");
    girl.classList.remove("is-receiving");
    boy.classList.remove("is-reaching");

    wishButton.disabled = false;
    busy = false;
  }

  wishButton.addEventListener("click", makeWish);
})();
