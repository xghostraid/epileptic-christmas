// === LAUNCH CONFIG (Paste CA here when deployed on Sumo / Montra) ===
const PROJECT_CONFIG = {
  contractAddress: "DROPPING SOON — FOLLOW @EpilepticXmasEL",
};

const SPECTRUM = ["#2FDF11", "#0D0FFF", "#FF1917", "#FFDE0F", "#AF28FF", "#FF730A"];
const BULB_NOTES = [523, 587, 659, 698, 784, 880, 987, 1046];

// DOM
const caText = document.getElementById("caText");
const copyCaBtn = document.getElementById("copyCaBtn");
const toggleStrobeBtn = document.getElementById("toggleStrobe");
const toggleAudioBtn = document.getElementById("toggleAudio");
const strobeLabel = document.getElementById("strobeLabel");
const audioLabel = document.getElementById("audioLabel");
const secretToast = document.getElementById("secretToast");

caText.textContent = PROJECT_CONFIG.contractAddress;

// === WEB AUDIO SFX + CHIPTUNE ENGINE ===
let strobeMode = false;
let audioEnabled = true;
let ac = null;
let musicTimer = null;
let musicStep = 0;

function ensureAudio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ac = new AC();
  }
  if (ac && ac.state === "suspended") ac.resume();
}

function playTone(freq, dur, type = "square", vol = 0.08, slideTo = null) {
  if (!audioEnabled || !ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.01);
}

// === 1. CLICKABLE CHRISTMAS LIGHTS + EASTER EGG ===
const lightsString = document.getElementById("lightsString");
let poppedBulbs = 0;
let backroomUnlocked = false;

function showToast(msg) {
  secretToast.textContent = msg;
  secretToast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => secretToast.classList.add("hidden"), 3800);
}

function unlockBackroom(reason) {
  if (backroomUnlocked) return;
  backroomUnlocked = true;
  document.body.classList.add("backroom-mode");
  ensureAudio();
  [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => playTone(f, 0.14, "sawtooth", 0.09), i * 55));
  showRetroPopup("🔓 SECRET BACKROOM UNLOCKED", `${reason} — Welcome to Santa's Unsupervised North Pole Backroom. Extra chaos enabled.`);
}

const numBulbs = window.innerWidth < 600 ? 12 : 22;
for (let i = 0; i < numBulbs; i++) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bulb";
  b.style.setProperty("--bc", SPECTRUM[i % SPECTRUM.length]);
  b.setAttribute("aria-label", `Christmas light ${i + 1}`);
  b.addEventListener("click", () => {
    ensureAudio();
    if (b.classList.contains("popped")) {
      b.classList.remove("popped");
      b.style.setProperty("--bc", SPECTRUM[Math.floor(Math.random() * SPECTRUM.length)]);
      playTone(BULB_NOTES[i % BULB_NOTES.length], 0.14, "triangle", 0.09);
    } else {
      b.classList.add("popped");
      poppedBulbs += 1;
      playTone(900, 0.08, "sawtooth", 0.09, 180);
      showToast(`💡 BULB POPPED (${poppedBulbs}/5 TO BREAK THE NORTH POLE)`);
      if (poppedBulbs >= 5) unlockBackroom("You popped 5 Christmas lights!");
    }
  });
  lightsString.appendChild(b);
}

// Secret keyboard code: type "NOG"
let keyBuffer = "";
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  if (e.key && e.key.length === 1) {
    keyBuffer = (keyBuffer + e.key.toUpperCase()).slice(-5);
    if (keyBuffer.endsWith("NOG") || keyBuffer.endsWith("SANTA")) {
      unlockBackroom(`Secret code "${keyBuffer.slice(-3)}" entered!`);
    }
  }
});

// === 2. CLICKABLE FALLING ORNAMENTS ===
document.querySelectorAll(".ornament").forEach((orn) => {
  orn.addEventListener("click", () => {
    ensureAudio();
    playTone(680, 0.22, "triangle", 0.1, 140);
    orn.classList.add("falling");
    showToast(orn.dataset.msg || "🎄 ORNAMENT DROPPED!");
    setTimeout(() => orn.classList.remove("falling"), 3500);
  });
});

// === 3. FESTIVE CURSOR SPARKLE TRAIL (DESKTOP ONLY) ===
let lastSpark = 0;
const SPARK_ICONS = ["✨", "🟥", "🟩", "🎄", "⚡"];
if (window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("mousemove", (e) => {
    const now = performance.now();
    if (now - lastSpark < 75) return;
    lastSpark = now;
    const sp = document.createElement("span");
    sp.className = "cursor-spark";
    sp.textContent = SPARK_ICONS[Math.floor(Math.random() * SPARK_ICONS.length)];
    sp.style.left = `${e.clientX}px`;
    sp.style.top = `${e.clientY}px`;
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 650);
  });
}

// === 4. FOLLOW-AROUND BUDDY CHARACTER ===
const elfBuddy = document.getElementById("elfBuddy");
const buddyBubble = document.getElementById("buddyBubble");
const buddyClose = document.getElementById("buddyClose");
const BUDDY_LINES = [
  "psst... pop 5 Christmas lights at the top 👀",
  "santa hasn't slept since 2012",
  "try clicking the hanging ornaments!",
  "the PS2 elf stole my shredded cheese",
  "type NOG on your keyboard for a secret",
  "normal people are not allowed here 🟥🟩",
  "make a cursed meme in the Meme Machine ↓",
  "100ms Elysium blocks hit different",
];
let buddyIdx = 0;
elfBuddy.querySelector(".buddy-img").addEventListener("click", () => {
  ensureAudio();
  playTone(440, 0.1, "square", 0.08, 760);
  buddyIdx = (buddyIdx + 1) % BUDDY_LINES.length;
  buddyBubble.textContent = BUDDY_LINES[buddyIdx];
});
setInterval(() => {
  if (elfBuddy.classList.contains("hidden")) return;
  buddyIdx = (buddyIdx + 1) % BUDDY_LINES.length;
  buddyBubble.textContent = BUDDY_LINES[buddyIdx];
}, 9500);
buddyClose.addEventListener("click", (e) => {
  e.stopPropagation();
  elfBuddy.classList.add("hidden");
});

// === 5. UNEXPECTED RETRO POPUP ===
const retroPopup = document.getElementById("retroPopup");
const retroPopTitle = document.getElementById("retroPopTitle");
const retroPopMsg = document.getElementById("retroPopMsg");
const retroPopClose = document.getElementById("retroPopClose");
const retroPopOk = document.getElementById("retroPopOk");
const retroPopAlt = document.getElementById("retroPopAlt");

function showRetroPopup(title, msg) {
  retroPopTitle.textContent = title;
  retroPopMsg.textContent = msg;
  retroPopup.classList.remove("hidden");
}
[retroPopClose, retroPopOk, retroPopAlt].forEach((btn) => {
  btn.addEventListener("click", () => {
    ensureAudio();
    playTone(520, 0.08, "square", 0.07, 880);
    retroPopup.classList.add("hidden");
  });
});

document.getElementById("secretDoorBtn").addEventListener("click", () => {
  ensureAudio();
  playTone(180, 0.25, "sawtooth", 0.11, 520);
  showRetroPopup("⚠️ TOLD YOU NOT TO PRESS IT", "Santa just added 200% more eggnog to the Elysium liquidity pool. Good luck.");
});

// === 6. MYSTERY PRESENT ===
const presentBtn = document.getElementById("presentBtn");
const presentIcon = document.getElementById("presentIcon");
const presentHint = document.getElementById("presentHint");
const presentReward = document.getElementById("presentReward");
const PRESENT_LOOT = [
  { icon: "🧀", text: "YOU UNWRAPPED: 1 Bag of 3 AM Shredded Cheese (+500 Elf Respect)." },
  { icon: "🟩", text: "YOU UNWRAPPED: A Glowing Elysium Green Candle. Manifesting December." },
  { icon: "🕶️", text: "YOU UNWRAPPED: Santa's Crooked Rainbow Visor Shades (+14 Years No Sleep)." },
  { icon: "🛴", text: "YOU UNWRAPPED: Keys to the Chrome Walmart Mobility Scooter." },
  { icon: "🚨", text: "YOU UNWRAPPED: An HR Cherub Violation Ticket! Run!" },
];
presentBtn.addEventListener("click", () => {
  ensureAudio();
  presentBtn.classList.add("shaking");
  playTone(300, 0.15, "square", 0.08, 600);
  setTimeout(() => {
    presentBtn.classList.remove("shaking");
    const loot = PRESENT_LOOT[Math.floor(Math.random() * PRESENT_LOOT.length)];
    presentIcon.textContent = loot.icon;
    presentHint.textContent = "TAP FOR ANOTHER GIFT";
    presentReward.textContent = loot.text;
    playTone(784, 0.18, "triangle", 0.1, 1174);
  }, 360);
});

// === 7. LIVE WORKING MEME MACHINE (CANVAS GENERATOR + PNG DOWNLOAD) ===
const memeCanvas = document.getElementById("memeCanvas");
const mCtx = memeCanvas.getContext("2d");
const memeTopInput = document.getElementById("memeTopInput");
const memeBotInput = document.getElementById("memeBotInput");
const memeStyleBtn = document.getElementById("memeStyleBtn");
const memeFryBtn = document.getElementById("memeFryBtn");
const memeRandBtn = document.getElementById("memeRandBtn");
const memeDownloadBtn = document.getElementById("memeDownloadBtn");

const RANDOM_MEMES = [
  ["ME ON DECEMBER 24TH", "TWO MONSTERS AND PURE SEASONAL PSYCHOSIS"],
  ["NORMAL CHRISTMAS", "IS NOT INVITED ON ELYSIUM"],
  ["SANTA AT 3:14 AM", "MICROWAVING A WHOLE GINGERBREAD HOUSE"],
  ["WHEN THE PRE-WORKOUT HITS", "DURING THE WALMART TINSEL RUN"],
  ["HIGH BRIGHTNESS RECOMMENDED", "MANIFESTING A GREEN DECEMBER"],
  ["PS2 ELF ON THE FREEZER", "EATING SHREDDED CHEESE STRAIGHT FROM THE BAG"],
];

let memeStyle = "impact"; // impact | whitebar
let memeDeepFry = false;
const memeImg = new Image();
memeImg.crossOrigin = "anonymous";
memeImg.src = "./assets/01_reindeer_3am_bodega.jpg";

function drawWrappedMemeText(text, x, y, maxW, lineH, fontSize, isWhiteBar) {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  mCtx.font = isWhiteBar ? `800 ${fontSize}px Arial, sans-serif` : `900 ${fontSize}px Impact, "Arial Black", sans-serif`;
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (mCtx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  mCtx.textAlign = "center";
  lines.forEach((line, idx) => {
    const ly = y + idx * lineH;
    if (isWhiteBar) {
      mCtx.fillStyle = "#111";
      mCtx.fillText(line, x, ly);
    } else {
      mCtx.lineWidth = 8;
      mCtx.strokeStyle = "#000";
      mCtx.lineJoin = "round";
      mCtx.strokeText(line, x, ly);
      mCtx.fillStyle = "#fff";
      mCtx.fillText(line, x, ly);
    }
  });
}

function renderMeme() {
  const S = 720;
  mCtx.clearRect(0, 0, S, S);
  mCtx.fillStyle = "#000";
  mCtx.fillRect(0, 0, S, S);

  if (memeImg.complete && memeImg.naturalWidth > 0) {
    if (memeStyle === "whitebar") {
      mCtx.fillStyle = "#ffffff";
      mCtx.fillRect(0, 0, S, 130);
      mCtx.filter = memeDeepFry ? "contrast(1.45) saturate(2.1)" : "none";
      mCtx.drawImage(memeImg, 0, 130, S, S - 130);
      mCtx.filter = "none";
      const combined = [memeTopInput.value.trim(), memeBotInput.value.trim()].filter(Boolean).join(" — ");
      drawWrappedMemeText(combined, S / 2, 52, S - 48, 36, 30, true);
    } else {
      mCtx.filter = memeDeepFry ? "contrast(1.45) saturate(2.2)" : "none";
      mCtx.drawImage(memeImg, 0, 0, S, S);
      mCtx.filter = "none";
      if (memeDeepFry) {
        mCtx.globalCompositeOperation = "screen";
        mCtx.fillStyle = "rgba(255, 25, 23, 0.16)";
        mCtx.fillRect(0, 0, S, S);
        mCtx.globalCompositeOperation = "source-over";
      }
      if (memeTopInput.value.trim()) drawWrappedMemeText(memeTopInput.value, S / 2, 62, S - 44, 48, 46, false);
      if (memeBotInput.value.trim()) drawWrappedMemeText(memeBotInput.value, S / 2, S - 76, S - 44, 48, 46, false);
    }
  }
}

memeImg.onload = renderMeme;
memeTopInput.addEventListener("input", renderMeme);
memeBotInput.addEventListener("input", renderMeme);

document.querySelectorAll(".tpl-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tpl-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    memeImg.src = btn.dataset.src;
  });
});

memeStyleBtn.addEventListener("click", () => {
  memeStyle = memeStyle === "impact" ? "whitebar" : "impact";
  memeStyleBtn.textContent = memeStyle === "impact" ? "STYLE: IMPACT" : "STYLE: WHITE BAR";
  renderMeme();
});

memeFryBtn.addEventListener("click", () => {
  memeDeepFry = !memeDeepFry;
  memeFryBtn.textContent = memeDeepFry ? "DEEP FRY: ON 🔥" : "DEEP FRY: OFF";
  renderMeme();
});

memeRandBtn.addEventListener("click", () => {
  const pair = RANDOM_MEMES[Math.floor(Math.random() * RANDOM_MEMES.length)];
  memeTopInput.value = pair[0];
  memeBotInput.value = pair[1];
  renderMeme();
});

memeDownloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "epileptic_christmas_meme.png";
  link.href = memeCanvas.toDataURL("image/png");
  link.click();
});

// === 8. PLAYABLE ARCADE GAME (AISLE 7 OVERDRIVE) ===
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startOverlay = document.getElementById("startOverlay");
const gameOverOverlay = document.getElementById("gameOverOverlay");
const startStrobeBtn = document.getElementById("startStrobeBtn");
const startSafeBtn = document.getElementById("startSafeBtn");
const retryBtn = document.getElementById("retryBtn");
const shareXBtn = document.getElementById("shareXBtn");
const btnJump = document.getElementById("btnJump");
const btnSlam = document.getElementById("btnSlam");
const scoreEl = document.getElementById("scoreEl");
const bestScoreEl = document.getElementById("bestScoreEl");
const multEl = document.getElementById("multEl");
const nogFill = document.getElementById("nogFill");
const finalScoreEl = document.getElementById("finalScoreEl");
const finalBestEl = document.getElementById("finalBestEl");
const deathTitle = document.getElementById("deathTitle");
const deathQuote = document.getElementById("deathQuote");

const playerImg = new Image();
playerImg.src = "./assets/player_scooter_tree.png";

let bestScore = Number(localStorage.getItem("epi_xmas_best") || "0");
bestScoreEl.textContent = String(bestScore);

const MELODY = [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659, 0, 0, 0, 698, 698, 698, 698, 698, 659, 659, 659, 659, 587, 587, 659, 587, 0, 784, 0];
const BASS = [131, 0, 262, 0, 147, 0, 294, 0, 165, 0, 330, 0, 196, 0, 392, 0];

function startMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = setInterval(() => {
    if (!audioEnabled || !ac || gameState !== "playing") return;
    const note = MELODY[musicStep % MELODY.length] * (feverTimer > 0 ? 1.2 : 1.0);
    const bass = BASS[musicStep % BASS.length];
    if (note > 0) playTone(note, 0.11, feverTimer > 0 ? "sawtooth" : "square", 0.045);
    if (bass > 0) playTone(bass, 0.13, "triangle", 0.09, bass * 0.85);
    musicStep++;
  }, 135);
}

const W = 960, H = 480, FLOOR_Y = 398;
let gameState = "menu", score = 0, speed = 7.4, nogMeter = 0, feverTimer = 0, shakeTimer = 0, worldX = 0, spawnObsTimer = 1, spawnColTimer = 0.45, frameTick = 0;
const player = { x: 130, y: FLOOR_Y - 122, w: 114, h: 122, vy: 0, jumpsLeft: 2, grounded: true, rot: 0, squash: 1 };
let obstacles = [], collectibles = [], particles = [], popups = [];

const DEATH_VERDICTS = [
  { title: "HR CAUGHT THE TREE", quote: "You slipped in Grade-A eggnog and HR confiscated your neon-lime Crocs." },
  { title: "LIQUIDATED ON RED WICK", quote: "Never trust a red candle in Aisle 7. Santa microwaved another gingerbread house in mourning." },
  { title: "FROZEN IN THE CHEESE AISLE", quote: "The PS2 elf watched you wipe out from atop the ice-cream freezer." },
];

function resetGame() {
  score = 0; speed = 7.4; nogMeter = 0; feverTimer = 0; shakeTimer = 0;
  obstacles = []; collectibles = []; particles = []; popups = [];
  spawnObsTimer = 0.9; spawnColTimer = 0.3;
  player.y = FLOOR_Y - player.h; player.vy = 0; player.jumpsLeft = 2; player.grounded = true; player.rot = 0; player.squash = 1;
  scoreEl.textContent = "0"; multEl.textContent = "x1"; nogFill.style.width = "0%";
}

function startGame(withStrobe) {
  setStrobe(withStrobe);
  ensureAudio();
  resetGame();
  gameState = "playing";
  startOverlay.classList.add("hidden");
  gameOverOverlay.classList.add("hidden");
  startMusic();
}

function doJump() {
  if (gameState !== "playing") return;
  if (player.jumpsLeft > 0) {
    const dbl = !player.grounded;
    player.vy = dbl ? -15.5 : -17.2;
    player.grounded = false;
    player.jumpsLeft -= 1;
    player.squash = 1.18;
    playTone(dbl ? 420 : 280, 0.14, "square", 0.08, dbl ? 860 : 620);
  }
}

function doSlam() {
  if (gameState !== "playing" || player.grounded) return;
  player.vy = 22;
  playTone(180, 0.1, "triangle", 0.08, 70);
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function triggerGameOver() {
  gameState = "gameover";
  playTone(190, 0.36, "sawtooth", 0.15, 45);
  shakeTimer = 0.4;
  const final = Math.floor(score);
  if (final > bestScore) { bestScore = final; localStorage.setItem("epi_xmas_best", String(bestScore)); bestScoreEl.textContent = String(bestScore); }
  const v = DEATH_VERDICTS[Math.floor(Math.random() * DEATH_VERDICTS.length)];
  deathTitle.textContent = v.title; deathQuote.textContent = v.quote;
  finalScoreEl.textContent = String(final); finalBestEl.textContent = String(bestScore);
  shareXBtn.href = `https://x.com/intent/tweet?text=${encodeURIComponent(`I scored ${final} in AISLE 7 OVERDRIVE on Elysium L2 🎄⚡ @EpilepticXmasEL 🟥🟩`)}`;
  gameOverOverlay.classList.remove("hidden");
}

let lastTs = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;
  frameTick += 1;

  if (gameState === "playing") {
    const mult = feverTimer > 0 ? 3 : 1 + Math.floor(score / 2500);
    multEl.textContent = feverTimer > 0 ? "FEVER x3!" : `x${mult}`;
    speed = Math.min(16.5, 7.4 + score / 1400) * (feverTimer > 0 ? 1.28 : 1.0);
    score += dt * 45 * mult;
    scoreEl.textContent = String(Math.floor(score));
    worldX += speed;
    if (feverTimer > 0) { feverTimer = Math.max(0, feverTimer - dt); nogFill.style.width = `${(feverTimer / 7) * 100}%`; }
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

    player.vy += 0.88; player.y += player.vy; player.squash += (1 - player.squash) * 0.18;
    if (player.y >= FLOOR_Y - player.h) {
      if (!player.grounded) player.squash = 0.86;
      player.y = FLOOR_Y - player.h; player.vy = 0; player.grounded = true; player.jumpsLeft = 2;
    }
    player.rot = player.grounded ? Math.sin(frameTick * 0.35) * 0.03 : player.vy * 0.015;

    if (frameTick % 2 === 0) particles.push({ x: player.x + 12, y: player.y + player.h - 14, vx: -speed * 0.65, vy: (Math.random() - 0.5) * 1.5, s: feverTimer > 0 ? 11 : 6, col: SPECTRUM[frameTick % SPECTRUM.length], life: 0.9 });

    spawnObsTimer -= dt * (speed / 7.5);
    if (spawnObsTimer <= 0) {
      const r = Math.random();
      if (r < 0.35) { const h = 56 + Math.random() * 34; obstacles.push({ type: "candle", x: W + 40, y: FLOOR_Y - h, w: 36, h }); }
      else if (r < 0.65) obstacles.push({ type: "cherub", x: W + 40, y: FLOOR_Y - (145 + Math.random() * 80), w: 58, h: 50, phase: Math.random() * 6 });
      else obstacles.push({ type: "eggnog", x: W + 40, y: FLOOR_Y - 22, w: 72, h: 22 });
      spawnObsTimer = 0.85 + Math.random() * 0.95;
    }
    spawnColTimer -= dt;
    if (spawnColTimer <= 0) {
      const r = Math.random(), y = FLOOR_Y - (65 + Math.random() * 170);
      if (r < 0.5) collectibles.push({ type: "green", x: W + 30, y, w: 32, h: 42, pts: 100, nog: 15 });
      else if (r < 0.8) collectibles.push({ type: "hype", x: W + 30, y, w: 40, h: 32, pts: 200, nog: 24 });
      else collectibles.push({ type: "cheese", x: W + 30, y, w: 38, h: 40, pts: 350, nog: 35 });
      spawnColTimer = 0.45 + Math.random() * 0.6;
    }

    const px = player.x + 22, py = player.y + 18, pw = player.w - 42, ph = player.h - 24;
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.x -= speed * (o.type === "cherub" ? 1.12 : 1.0);
      if (o.type === "cherub") o.y += Math.sin(frameTick * 0.12 + o.phase) * 1.6;
      if (o.x + o.w < -40) { obstacles.splice(i, 1); continue; }
      if (rectsOverlap(px, py, pw, ph, o.x + 6, o.y + 6, o.w - 12, o.h - 10)) {
        if (feverTimer > 0) {
          score += 300; shakeTimer = 0.12; playTone(220, 0.14, "sawtooth", 0.11, 880);
          popups.push({ x: o.x, y: o.y, text: "SMASH +300!", col: "#FFDE0F", life: 1 });
          obstacles.splice(i, 1);
        } else { triggerGameOver(); break; }
      }
    }
    for (let i = collectibles.length - 1; i >= 0; i--) {
      const c = collectibles[i]; c.x -= speed;
      if (c.x + c.w < -40) { collectibles.splice(i, 1); continue; }
      if (rectsOverlap(px, py, pw, ph, c.x, c.y, c.w, c.h)) {
        score += c.pts * mult; playTone(c.pts >= 300 ? 784 : 587, 0.12, "triangle", 0.1, 1174);
        popups.push({ x: c.x, y: c.y, text: c.type === "cheese" ? "CHEEESE! +350" : c.type === "hype" ? "$HYPE! +200" : "🟩 +100", col: "#97FCE4", life: 1 });
        if (feverTimer <= 0) {
          nogMeter = Math.min(100, nogMeter + c.nog); nogFill.style.width = `${nogMeter}%`;
          if (nogMeter >= 100) { feverTimer = 7.0; nogMeter = 0; [523, 659, 784, 1046].forEach((f, k) => setTimeout(() => playTone(f, 0.15, "sawtooth", 0.09), k * 50)); }
        }
        collectibles.splice(i, 1);
      }
    }
  } else { worldX += 3.2; }

  for (let i = particles.length - 1; i >= 0; i--) { particles[i].x += particles[i].vx; particles[i].y += particles[i].vy; particles[i].life -= 0.04; if (particles[i].life <= 0) particles.splice(i, 1); }
  for (let i = popups.length - 1; i >= 0; i--) { popups[i].y -= 1.2; popups[i].life -= 0.025; if (popups[i].life <= 0) popups.splice(i, 1); }

  drawScene();
  requestAnimationFrame(loop);
}

function drawScene() {
  ctx.save();
  if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
  if ((feverTimer > 0 || strobeMode) && strobeMode && frameTick % 3 === 0) {
    ctx.fillStyle = SPECTRUM[Math.floor(frameTick / 3) % SPECTRUM.length];
    ctx.globalAlpha = feverTimer > 0 ? 0.52 : 0.25; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    g.addColorStop(0, feverTimer > 0 ? "#280a45" : "#0b0518");
    g.addColorStop(1, feverTimer > 0 ? "#0c2b22" : "#1c0d36");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  const tileW = 80, floorOff = -worldX % (tileW * SPECTRUM.length);
  for (let i = -2; i < 22; i++) {
    ctx.fillStyle = SPECTRUM[((i % SPECTRUM.length) + SPECTRUM.length) % SPECTRUM.length];
    ctx.globalAlpha = feverTimer > 0 ? 0.9 : 0.45;
    ctx.fillRect(floorOff + i * tileW, FLOOR_Y, tileW - 3, H - FLOOR_Y);
  }
  ctx.globalAlpha = 1; ctx.fillStyle = "#fff"; ctx.fillRect(0, FLOOR_Y, W, 4);

  for (const c of collectibles) {
    ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2 + Math.sin(frameTick * 0.15 + c.x * 0.02) * 5);
    if (c.type === "green") { ctx.fillStyle = "#2FDF11"; ctx.fillRect(-3, -24, 6, 48); ctx.fillRect(-11, -14, 22, 28); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(-11, -14, 22, 28); }
    else if (c.type === "hype") { ctx.fillStyle = "#072723"; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#97FCE4"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#97FCE4"; ctx.beginPath(); ctx.arc(-7, 0, 7, 0, Math.PI * 2); ctx.arc(7, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-7, -4, 14, 8); }
    else { ctx.fillStyle = "#FFDE0F"; ctx.fillRect(-16, -18, 32, 36); ctx.strokeStyle = "#000"; ctx.lineWidth = 3; ctx.strokeRect(-16, -18, 32, 36); ctx.fillStyle = "#FF730A"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center"; ctx.fillText("CHZ", 0, 4); }
    ctx.restore();
  }
  for (const o of obstacles) {
    ctx.save();
    if (o.type === "candle") { ctx.fillStyle = "#FF1917"; ctx.fillRect(o.x + 15, o.y - 12, 6, o.h + 12); ctx.fillRect(o.x, o.y, o.w, o.h); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(o.x, o.y, o.w, o.h); }
    else if (o.type === "cherub") {
      ctx.translate(o.x + o.w / 2, o.y + o.h / 2); const flap = Math.sin(frameTick * 0.45) * 10;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(-18, -6 + flap * 0.4, 16, 8, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -6 + flap * 0.4, 16, 8, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd1b3"; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8B4513"; ctx.fillRect(10, -4, 16, 20);
    } else { ctx.fillStyle = "#F5E6B8"; ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, FLOOR_Y - 6, o.w / 2, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  for (const p of particles) { ctx.globalAlpha = p.life; ctx.fillStyle = p.col; ctx.fillRect(p.x, p.y, p.s, p.s); }
  ctx.globalAlpha = 1;

  ctx.save(); ctx.translate(player.x + player.w / 2, player.y + player.h); ctx.scale(2 - player.squash, player.squash); ctx.rotate(player.rot);
  if (feverTimer > 0) { ctx.shadowColor = SPECTRUM[frameTick % SPECTRUM.length]; ctx.shadowBlur = 26; }
  if (playerImg.complete && playerImg.naturalWidth > 0) ctx.drawImage(playerImg, -player.w / 2, -player.h, player.w, player.h);
  ctx.restore();

  for (const pp of popups) { ctx.globalAlpha = pp.life; ctx.fillStyle = pp.col; ctx.font = "900 18px Impact, sans-serif"; ctx.fillText(pp.text, pp.x, pp.y); }
  ctx.globalAlpha = 1;
  ctx.restore();
}
requestAnimationFrame(loop);

window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    if (gameState !== "playing") startGame(strobeMode);
    else doJump();
  } else if (e.code === "ArrowDown") { e.preventDefault(); doSlam(); }
});
canvas.addEventListener("pointerdown", () => doJump());
btnJump.addEventListener("pointerdown", (e) => { e.preventDefault(); doJump(); });
btnSlam.addEventListener("pointerdown", (e) => { e.preventDefault(); doSlam(); });
startStrobeBtn.addEventListener("click", () => startGame(true));
startSafeBtn.addEventListener("click", () => startGame(false));
retryBtn.addEventListener("click", () => startGame(strobeMode));

function setStrobe(val) {
  strobeMode = val;
  document.body.classList.toggle("strobe-active", val);
  document.body.classList.toggle("safe-mode", !val);
  toggleStrobeBtn.setAttribute("aria-pressed", String(val));
  strobeLabel.textContent = val ? "ON" : "SAFE";
}
toggleStrobeBtn.addEventListener("click", () => setStrobe(!strobeMode));
toggleAudioBtn.addEventListener("click", () => {
  audioEnabled = !audioEnabled;
  if (audioEnabled) ensureAudio();
  toggleAudioBtn.setAttribute("aria-pressed", String(audioEnabled));
  audioLabel.textContent = audioEnabled ? "ON" : "OFF";
});

// === 9. MICROWAVE + PIRATED CRT TV + COPY + LIGHTBOX ===
const microWindow = document.getElementById("microWindow");
const microTimer = document.getElementById("microTimer");
const microBtn = document.getElementById("microBtn");
const microResult = document.getElementById("microResult");
const MICRO_OUTCOMES = [
  "POP! The gingerbread roof turned into a glowing green candlestick.",
  "SPARKS! Frosting achieved 100ms Elysium finality.",
  "MELTDOWN! Smells like cinnamon, Monster Energy, and $HYPE.",
  "ERROR 420: Gingerbread man escaped to the ice-cream freezer.",
];
let nuking = false;
microBtn.addEventListener("click", () => {
  if (nuking) return;
  nuking = true; ensureAudio(); microWindow.classList.add("nuking"); microBtn.disabled = true;
  let s = 3; microTimer.textContent = "00:03"; playTone(120, 0.25, "sawtooth", 0.08, 220);
  const iv = setInterval(() => {
    s -= 1; microTimer.textContent = `00:0${Math.max(0, s)}`;
    if (s > 0) playTone(180 + s * 90, 0.18, "sawtooth", 0.09, 440);
    else {
      clearInterval(iv); microWindow.classList.remove("nuking"); microBtn.disabled = false; nuking = false;
      microTimer.textContent = "DONE!"; playTone(880, 0.22, "square", 0.11, 1320);
      microResult.textContent = MICRO_OUTCOMES[Math.floor(Math.random() * MICRO_OUTCOMES.length)];
    }
  }, 550);
});

const tvImg = document.getElementById("tvImg");
const tvVideo = document.getElementById("tvVideo");
const TV_VIDEOS = {
  "higgs-mp4": "./assets/16_higgsfield_santa_crashzoom.mp4",
  "bodega-mp4": "./assets/14_bodega_3am_security_cam.mp4",
  "aisle7-mp4": "./assets/15_aisle7_drift_trailer.mp4",
};
document.querySelectorAll(".ch-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".ch-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const ch = btn.dataset.ch;
    if (TV_VIDEOS[ch]) {
      tvImg.classList.add("hidden"); tvVideo.classList.remove("hidden");
      tvVideo.src = TV_VIDEOS[ch]; tvVideo.load(); tvVideo.play().catch(() => {});
    } else {
      tvVideo.pause(); tvVideo.classList.add("hidden"); tvImg.classList.remove("hidden");
      tvImg.src = "./assets/08_epileptic_elysium_flash.gif";
    }
  });
});

copyCaBtn.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(caText.textContent); copyCaBtn.textContent = "COPIED!"; setTimeout(() => { copyCaBtn.textContent = "COPY"; }, 1400); } catch {}
});
document.querySelectorAll(".copy-cap").forEach((btn) => {
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(btn.closest(".cart-card").dataset.caption || ""); btn.textContent = "COPIED!"; setTimeout(() => { btn.textContent = "COPY CAPTION"; }, 1400); } catch {}
  });
});

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
document.querySelectorAll(".cart-zoom").forEach((btn) => {
  btn.addEventListener("click", () => { lightboxImg.src = btn.closest(".cart-card").querySelector("img").src; lightbox.classList.remove("hidden"); });
});
document.getElementById("lightboxClose").addEventListener("click", () => lightbox.classList.add("hidden"));
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.classList.add("hidden"); });
