// Canvas rendering for The Clockmaker's Study: one room, one frame.
// Warm lamplight against blue moonlight; every puzzle object is drawn in the scene.

import { ITEMS, locksDone } from "./puzzles.js";

export const W = 1280, H = 720;

export const HOTSPOTS = [
  { id: "window",   x: 120,  y: 110, w: 170, h: 250, label: "Moonlit window" },
  { id: "books",    x: 320,  y: 130, w: 190, h: 300, label: "Bookshelf" },
  { id: "painting", x: 545,  y: 105, w: 230, h: 175, label: "Star painting" },
  { id: "safe",     x: 575,  y: 330, w: 170, h: 150, label: "Wall safe" },
  { id: "clock",    x: 790,  y: 100, w: 120, h: 360, label: "Grandfather clock" },
  { id: "desk",     x: 300,  y: 450, w: 270, h: 110, label: "Desk drawer" },
  { id: "rug",      x: 470,  y: 565, w: 330, h: 62,  label: "Rug" },
  { id: "plant",    x: 930,  y: 420, w: 80,  h: 140, label: "Plant" },
  { id: "keypad",   x: 955,  y: 215, w: 58,  h: 110, label: "Keypad lock" },
  { id: "door",     x: 1025, y: 120, w: 155, h: 440, label: "Locked door" },
  { id: "lever",    x: 600,  y: 355, w: 120, h: 90,  label: "Safe lever" },
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function text(c, s, x, y, size, color, align = "left", weight = 600, font = "Georgia, serif") {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}

export function drawRoom(c, s, t) {
  // backdrop + wall
  c.fillStyle = "#0b0e16"; c.fillRect(0, 0, W, H);
  c.fillStyle = grad(c, 0, 40, 0, 540, [[0, "#2c3550"], [0.6, "#232b42"], [1, "#1a2136"]]);
  c.fillRect(70, 40, 1140, 520);
  // wallpaper diamonds
  c.strokeStyle = "rgba(190,170,110,0.10)"; c.lineWidth = 1;
  for (let x = 70; x < 1210; x += 46) for (let y = 40; y < 560; y += 46) {
    c.beginPath(); c.moveTo(x + 23, y); c.lineTo(x + 46, y + 23); c.lineTo(x + 23, y + 46); c.lineTo(x, y + 23); c.closePath(); c.stroke();
  }
  // wainscot + floor
  c.fillStyle = "#3a2a1c"; c.fillRect(70, 470, 1140, 90);
  c.fillStyle = "#54391f"; c.fillRect(70, 462, 1140, 10);
  const fl = grad(c, 0, 560, 0, 90, [[0, "#6b4a2a"], [1, "#3d2812"]]);
  c.fillStyle = fl; c.beginPath(); c.moveTo(70, 560); c.lineTo(1210, 560); c.lineTo(1280, 650); c.lineTo(0, 650); c.closePath(); c.fill();
  c.strokeStyle = "rgba(0,0,0,0.35)";
  for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(70 + i * 114, 560); c.lineTo(i * 128, 650); c.stroke(); }
  for (let i = 1; i < 4; i++) { const y = 560 + i * 23; c.beginPath(); c.moveTo(70 - i * 18, y); c.lineTo(1210 + i * 18, y); c.stroke(); }
  // moonlight shaft
  const shaft = c.createLinearGradient(150, 120, 620, 640);
  shaft.addColorStop(0, "rgba(160,195,255,0.20)"); shaft.addColorStop(1, "rgba(160,195,255,0)");
  c.fillStyle = shaft; c.beginPath(); c.moveTo(135, 130); c.lineTo(285, 130); c.lineTo(660, 645); c.lineTo(330, 645); c.closePath(); c.fill();
  // lamp glow
  const glow = c.createRadialGradient(660, 300, 30, 660, 300, 520);
  glow.addColorStop(0, "rgba(255,190,90,0.20)"); glow.addColorStop(1, "rgba(255,190,90,0)");
  c.fillStyle = glow; c.fillRect(70, 40, 1140, 610);

  drawWindow(c, t); drawBookshelf(c, s); drawPainting(c, s); drawSafe(c, s);
  drawClock(c, s, t); drawDesk(c, s); drawRug(c, s); drawPlant(c);
  drawDoor(c, s); drawKeypad(c, s); drawLamp(c, t);
  drawTitle(c, s, t);
}

function drawTitle(c, s, t) {
  text(c, "THE CLOCKMAKER'S STUDY", 640, 24, 21, "#e8d9ae", "center", 700);
  const secs = Math.floor(((s.wonAt || Date.now()) - s.startedAt) / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
  text(c, `⏱ ${mm}:${ss}   🔒 LOCKS ${locksDone(s)}/3`, 1195, 24, 17, "#b9c6e4", "right", 700, "system-ui, sans-serif");
  text(c, "Click to search · H = hint · R = restart", 85, 24, 14, "#8fa0c4", "left", 500, "system-ui, sans-serif");
}

function drawWindow(c, t) {
  c.fillStyle = "#101a33"; rr(c, 120, 110, 170, 250, 70); c.fill();
  c.save(); rr(c, 120, 110, 170, 250, 70); c.clip();
  c.fillStyle = grad(c, 0, 110, 0, 250, [[0, "#16264d"], [1, "#2a3f6e"]]); c.fillRect(120, 110, 170, 250);
  for (let i = 0; i < 42; i++) {
    const x = 128 + ((i * 53) % 155), y = 118 + ((i * 37) % 225);
    c.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * Math.abs(Math.sin(t / 900 + i))})`;
    c.fillRect(x, y, 2, 2);
  }
  c.fillStyle = "#f4ecd2"; c.beginPath(); c.arc(245, 165, 27, 0, 7); c.fill();
  c.fillStyle = "#d9cfae"; c.beginPath(); c.arc(236, 157, 6, 0, 7); c.arc(253, 176, 4, 0, 7); c.fill();
  c.restore();
  c.strokeStyle = "#6b4a2a"; c.lineWidth = 9; rr(c, 120, 110, 170, 250, 70); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(205, 112); c.lineTo(205, 358); c.moveTo(122, 235); c.lineTo(288, 235); c.stroke();
  c.fillStyle = "#54391f"; c.fillRect(108, 358, 194, 12);
}

const BOOK_COLORS = ["#7a2e2e", "#2e5a7a", "#3f7a3a", "#8a6d1f", "#5a2e7a", "#a34a24", "#27555c", "#7a2e52"];
function drawBookshelf(c, s) {
  c.fillStyle = "#43301c"; rr(c, 320, 130, 190, 300, 6); c.fill();
  c.fillStyle = "#2c1f10"; c.fillRect(332, 142, 166, 276);
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 150 + shelf * 92;
    let x = 338;
    for (let i = 0; x < 478; i++) {
      const w = 13 + ((i * 7 + shelf * 3) % 9), h = 62 + ((i * 11) % 16);
      c.fillStyle = BOOK_COLORS[(i + shelf * 3) % BOOK_COLORS.length];
      c.fillRect(x, y + 78 - h, w, h);
      c.fillStyle = "rgba(255,225,160,0.75)"; c.fillRect(x + 2, y + 78 - h + 7, w - 4, 2);
      // numbered spines: the safe-dial clue, hidden in plain sight
      if (shelf === 1 && [2, 5, 8].includes(i)) {
        const n = [3, 8, 5][[2, 5, 8].indexOf(i)];
        c.fillStyle = "#ffd977"; c.beginPath(); c.arc(x + w / 2, y + 44, 10, 0, 7); c.fill();
        text(c, String(n), x + w / 2, y + 45, 14, "#3a2a08", "center", 800, "system-ui, sans-serif");
      }
      x += w + 3;
    }
    c.fillStyle = "#54391f"; c.fillRect(332, y + 78, 166, 8);
  }
  text(c, "numbered books…", 415, 448, 14, "#cbb27a", "center");
}

function star(c, x, y, r, color) {
  c.fillStyle = color; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}

function drawPainting(c, s) {
  c.fillStyle = "#8a6d1f"; rr(c, 545, 105, 230, 175, 6); c.fill();
  c.fillStyle = grad(c, 0, 117, 0, 151, [[0, "#101d3d"], [1, "#27406e"]]);
  c.fillRect(557, 117, 206, 151);
  for (let i = 0; i < 60; i++) { c.fillStyle = "rgba(255,255,255,0.55)"; c.fillRect(562 + (i * 41) % 196, 122 + (i * 29) % 105, 2, 2); }
  c.fillStyle = "#f4ecd2"; c.beginPath(); c.arc(716, 152, 20, 0, 7); c.fill();
  // four gold stars — the keypad clue, hidden in plain sight
  const gold = [[600, 165], [648, 140], [688, 185], [728, 225]];
  c.strokeStyle = "rgba(255,217,119,0.65)"; c.setLineDash([4, 4]); c.lineWidth = 2;
  c.beginPath(); gold.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
  gold.forEach(([x, y], i) => {
    star(c, x, y, 15, "#ffd977");
    text(c, ["VII", "IV", "I", "IX"][i], x, y + 30, 15, "#ffe9a8", "center", 800, "Georgia, serif");
  });
  c.fillStyle = "#16233f"; c.beginPath(); c.moveTo(557, 268); c.lineTo(630, 222); c.lineTo(700, 252); c.lineTo(763, 228); c.lineTo(763, 268); c.closePath(); c.fill();
  text(c, "“Four stars keep the door”", 660, 292, 15, "#d8c690", "center", 600);
}

function drawSafe(c, s) {
  c.fillStyle = grad(c, 0, 330, 0, 150, [[0, "#4a5262"], [1, "#262c38"]]);
  rr(c, 575, 330, 170, 150, 10); c.fill();
  c.strokeStyle = "#141922"; c.lineWidth = 4; rr(c, 575, 330, 170, 150, 10); c.stroke();
  if (s.flags.safeOpen) {
    c.fillStyle = "#0e1219"; rr(c, 590, 345, 140, 120, 8); c.fill();
    // lever inside
    c.strokeStyle = "#e8b64c"; c.lineWidth = 9; c.beginPath(); c.moveTo(640, 440); c.lineTo(s.flags.leverPulled ? 700 : 665, 375); c.stroke();
    c.fillStyle = s.flags.leverPulled ? "#7ee08a" : "#e05252";
    c.beginPath(); c.arc(s.flags.leverPulled ? 702 : 667, 372, 15, 0, 7); c.fill();
    text(c, s.flags.leverPulled ? "LEVER PULLED ✓" : "PULL THE LEVER", 660, 458, 15, "#ffd977", "center", 800, "system-ui, sans-serif");
    c.fillStyle = "#39414f"; rr(c, 700, 340, 52, 130, 8); c.fill(); // swung door
  } else {
    c.strokeStyle = "#c9ccd6"; c.lineWidth = 5;
    c.beginPath(); c.arc(660, 405, 42, 0, 7); c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      c.beginPath(); c.moveTo(660 + Math.cos(a) * 34, 405 + Math.sin(a) * 34);
      c.lineTo(660 + Math.cos(a) * 42, 405 + Math.sin(a) * 42); c.stroke();
    }
    c.fillStyle = "#e8b64c"; c.beginPath(); c.arc(660, 405, 13, 0, 7); c.fill();
    text(c, "SAFE · DIAL LOCK", 660, 352, 14, "#c9ccd6", "center", 800, "system-ui, sans-serif");
    text(c, s.dial.join(" – "), 660, 462, 17, "#ffd977", "center", 800, "system-ui, sans-serif");
  }
}

function drawClock(c, s, t) {
  c.fillStyle = grad(c, 0, 100, 0, 360, [[0, "#5d4023"], [1, "#38250f"]]);
  rr(c, 790, 100, 120, 360, 14); c.fill();
  c.strokeStyle = "#241708"; c.lineWidth = 4; rr(c, 790, 100, 120, 360, 14); c.stroke();
  c.fillStyle = "#f2e7c8"; c.beginPath(); c.arc(850, 175, 46, 0, 7); c.fill();
  c.strokeStyle = "#8a6d1f"; c.lineWidth = 5; c.beginPath(); c.arc(850, 175, 46, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    text(c, String(i === 0 ? 12 : i), 850 + Math.sin(a) * 34, 175 - Math.cos(a) * 34, 13, "#3a2c14", "center", 700, "Georgia, serif");
  }
  // frozen at 7:41 — hands echo the star code
  const hand = (a, len, w) => { c.strokeStyle = "#241708"; c.lineWidth = w; c.beginPath(); c.moveTo(850, 175); c.lineTo(850 + Math.sin(a) * len, 175 - Math.cos(a) * len); c.stroke(); };
  hand((7.68 / 12) * Math.PI * 2, 24, 6); hand((41 / 60) * Math.PI * 2, 36, 4);
  c.fillStyle = "#8a6d1f"; c.beginPath(); c.arc(850, 175, 5, 0, 7); c.fill();
  c.fillStyle = "rgba(160,195,255,0.16)"; rr(c, 818, 240, 64, 170, 30); c.fill();
  const swing = Math.sin(t / 640) * 0.32;
  c.strokeStyle = "#c9a44c"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(850, 248); c.lineTo(850 + Math.sin(swing) * 128, 248 + Math.cos(swing) * 128); c.stroke();
  c.fillStyle = "#e8b64c"; c.beginPath(); c.arc(850 + Math.sin(swing) * 132, 248 + Math.cos(swing) * 132, 17, 0, 7); c.fill();
  text(c, "7:41", 850, 438, 16, "#e8d9ae", "center", 800, "system-ui, sans-serif");
}

function drawDesk(c, s) {
  c.fillStyle = "#5d4023"; rr(c, 300, 450, 270, 18, 4); c.fill();
  c.fillStyle = "#43301c"; c.fillRect(315, 468, 240, 92);
  c.fillStyle = s.flags.drawerOpen ? "#17100a" : "#54391f"; rr(c, 345, 482, 180, 52, 5); c.fill();
  c.strokeStyle = "#2c1f10"; c.lineWidth = 3; rr(c, 345, 482, 180, 52, 5); c.stroke();
  c.fillStyle = "#e8b64c"; c.beginPath(); c.arc(435, 508, 7, 0, 7); c.fill();
  if (s.flags.drawerOpen) text(c, "drawer open ✓", 435, 548, 14, "#9fe8a8", "center", 700, "system-ui, sans-serif");
  // papers, ink, magnifier on top
  c.save(); c.translate(370, 442); c.rotate(-0.08); c.fillStyle = "#efe3c2"; c.fillRect(-42, -12, 84, 24);
  c.strokeStyle = "#9a8a68"; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-34, -5 + i * 6); c.lineTo(30, -5 + i * 6); c.stroke(); } c.restore();
  c.strokeStyle = "#9fd4ff"; c.lineWidth = 4; c.beginPath(); c.arc(512, 438, 14, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(522, 449); c.lineTo(540, 462); c.stroke();
}

function drawRug(c, s) {
  c.fillStyle = "#6e2430"; c.beginPath();
  c.moveTo(500, 568); c.lineTo(770, 568); c.lineTo(815, 626); c.lineTo(455, 626); c.closePath(); c.fill();
  c.strokeStyle = "#c9a44c"; c.lineWidth = 3; c.stroke();
  c.strokeStyle = "rgba(201,164,76,0.5)";
  c.beginPath(); c.moveTo(525, 578); c.lineTo(748, 578); c.lineTo(782, 616); c.lineTo(490, 616); c.closePath(); c.stroke();
  if (s.flags.rugLifted) {
    c.fillStyle = "#8a3040"; c.beginPath(); c.moveTo(455, 626); c.lineTo(560, 626); c.lineTo(520, 578); c.closePath(); c.fill();
    text(c, "rug lifted ✓", 635, 600, 15, "#ffd9de", "center", 700, "system-ui, sans-serif");
  } else {
    star(c, 635, 597, 13, "rgba(255,217,119,0.8)");
  }
}

function drawPlant(c) {
  c.fillStyle = "#8a4a24"; c.beginPath(); c.moveTo(942, 500); c.lineTo(998, 500); c.lineTo(988, 558); c.lineTo(952, 558); c.closePath(); c.fill();
  c.strokeStyle = "#3f7a3a"; c.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.38;
    c.beginPath(); c.moveTo(970, 502);
    c.quadraticCurveTo(970 + Math.cos(a) * 34, 502 + Math.sin(a) * 52, 970 + Math.cos(a) * 52, 502 + Math.sin(a) * 84); c.stroke();
    c.fillStyle = "#4c9450"; c.beginPath();
    c.ellipse(970 + Math.cos(a) * 54, 500 + Math.sin(a) * 86, 13, 6, a, 0, 7); c.fill();
  }
}

function drawDoor(c, s) {
  const open = s.flags.doorOpen;
  c.fillStyle = "#241708"; rr(c, 1018, 112, 170, 452, 8); c.fill();
  if (open) {
    const g = grad(c, 0, 120, 0, 440, [[0, "#ffe9b0"], [1, "#ffb35c"]]);
    c.fillStyle = g; c.fillRect(1030, 124, 146, 428);
    c.fillStyle = "#fff7dd"; c.beginPath(); c.arc(1103, 470, 46, 0, 7); c.fill();
    text(c, "DAWN →", 1103, 300, 26, "#7a4a08", "center", 800);
  } else {
    c.fillStyle = grad(c, 1025, 0, 155, 0, [[0, "#5d4023"], [0.5, "#6e4c28"], [1, "#4a3319"]]);
    rr(c, 1025, 120, 155, 440, 6); c.fill();
    c.strokeStyle = "rgba(0,0,0,0.4)"; c.lineWidth = 3;
    for (const y of [150, 300, 450]) { rr(c, 1045, y, 115, 120, 6); c.stroke(); }
    // three locks, stacked and labelled — the goal at a glance
    const locks = [
      ["1 · KEYPAD", s.flags.keypadSolved],
      ["2 · BRASS KEY", s.inventory.includes("brassKey")],
      ["3 · WALL BOLT", s.flags.leverPulled],
    ];
    locks.forEach(([label, done], i) => {
      const y = 205 + i * 105;
      c.fillStyle = done ? "#2e6e3a" : "#333a48"; rr(c, 1052, y, 102, 62, 9); c.fill();
      c.strokeStyle = done ? "#7ee08a" : "#8fa0c4"; c.lineWidth = 3; rr(c, 1052, y, 102, 62, 9); c.stroke();
      text(c, done ? "🔓" : "🔒", 1103, y + 20, 22, "#fff", "center");
      text(c, label, 1103, y + 47, 13, done ? "#b9f4c2" : "#c9d4ee", "center", 800, "system-ui, sans-serif");
    });
    c.fillStyle = "#e8b64c"; c.beginPath(); c.arc(1048, 345, 9, 0, 7); c.fill();
    c.fillRect(1045, 345, 6, 14);
  }
  text(c, open ? "ESCAPED!" : "EXIT · 3 LOCKS", 1103, 96, 17, open ? "#9fe8a8" : "#e8d9ae", "center", 800, "system-ui, sans-serif");
}

function drawKeypad(c, s) {
  c.fillStyle = "#222936"; rr(c, 955, 215, 58, 110, 8); c.fill();
  c.strokeStyle = s.flags.keypadSolved ? "#7ee08a" : "#8fa0c4"; c.lineWidth = 3; rr(c, 955, 215, 58, 110, 8); c.stroke();
  c.fillStyle = s.flags.keypadSolved ? "#173d22" : "#0e2a1a"; rr(c, 963, 223, 42, 24, 4); c.fill();
  text(c, s.flags.keypadSolved ? "OPEN" : (s.keypadEntry.padEnd(4, "·")), 984, 236, 14, "#7ee08a", "center", 800, "ui-monospace, monospace");
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    c.fillStyle = "#39414f"; rr(c, 963 + col * 15, 255 + r * 18, 12, 14, 3); c.fill();
    text(c, String(r * 3 + col + 1), 969 + col * 15, 263 + r * 18, 10, "#dbe4f7", "center", 700, "system-ui, sans-serif");
  }
  text(c, "KEYPAD", 984, 338, 12, "#c9d4ee", "center", 800, "system-ui, sans-serif");
}

function drawLamp(c, t) {
  c.strokeStyle = "#2c1f10"; c.lineWidth = 4; c.beginPath(); c.moveTo(660, 40); c.lineTo(660, 78); c.stroke();
  const flicker = 0.92 + 0.08 * Math.sin(t / 130);
  const g = c.createRadialGradient(660, 105, 4, 660, 105, 70);
  g.addColorStop(0, `rgba(255,220,150,${0.95 * flicker})`); g.addColorStop(1, "rgba(255,190,90,0)");
  c.fillStyle = g; c.beginPath(); c.arc(660, 105, 70, 0, 7); c.fill();
  c.fillStyle = "#8a6d1f"; c.beginPath(); c.moveTo(628, 102); c.lineTo(692, 102); c.lineTo(676, 74); c.lineTo(644, 74); c.closePath(); c.fill();
  c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(660, 104, 9, 0, 7); c.fill();
}

// ---------- HUD: message + inventory ----------
export function drawHud(c, s, hover) {
  c.fillStyle = "rgba(10,13,22,0.96)"; c.fillRect(0, 650, W, 70);
  c.strokeStyle = "#39414f"; c.beginPath(); c.moveTo(0, 650); c.lineTo(W, 650); c.stroke();
  text(c, "💬", 30, 672, 18, "#fff", "center");
  wrapText(c, hover ? `${hover.label} — click to inspect` : s.message, 56, 672, 720, 17, "#e8ecf7");
  text(c, "INVENTORY", 812, 664, 12, "#8fa0c4", "left", 800, "system-ui, sans-serif");
  const slots = Math.max(5, s.inventory.length);
  for (let i = 0; i < slots; i++) {
    const x = 812 + i * 88, item = s.inventory[i];
    c.fillStyle = item && s.selected === item ? "#3d3410" : "#171d2b";
    rr(c, x, 674, 80, 42, 8); c.fill();
    c.strokeStyle = item && s.selected === item ? "#ffd977" : "#39414f"; c.lineWidth = 2; rr(c, x, 674, 80, 42, 8); c.stroke();
    if (item) { drawItemIcon(c, item, x + 20, 695, 15); text(c, ITEMS[item].name, x + 52, 695, 11.5, "#e8ecf7", "center", 700, "system-ui, sans-serif"); }
    else text(c, "·", x + 40, 695, 18, "#39414f", "center");
  }
}

function wrapText(c, str, x, y, maxW, size, color) {
  c.font = `600 ${size}px system-ui, sans-serif`; c.fillStyle = color;
  c.textAlign = "left"; c.textBaseline = "middle";
  const words = str.split(" "); const lines = []; let line = "";
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) { lines.push(line); line = ""; }
    line += w + " ";
  }
  lines.push(line);
  lines.slice(0, 2).forEach((l, i) => c.fillText(l.trim(), x, y - (lines.length > 1 ? 11 : 0) + i * 22));
}

export function drawItemIcon(c, item, x, y, r) {
  const { icon, tint } = ITEMS[item];
  c.strokeStyle = tint; c.fillStyle = tint; c.lineWidth = 3.5;
  if (icon === "key") {
    c.beginPath(); c.arc(x - r * 0.4, y, r * 0.55, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + r, y); c.moveTo(x + r * 0.7, y); c.lineTo(x + r * 0.7, y + r * 0.5);
    c.moveTo(x + r, y); c.lineTo(x + r, y + r * 0.65); c.stroke();
  } else if (icon === "note") {
    c.fillStyle = tint; rr(c, x - r * 0.7, y - r * 0.85, r * 1.4, r * 1.7, 3); c.fill();
    c.strokeStyle = "#9a8a68"; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - r * 0.45, y - r * 0.4 + i * r * 0.4); c.lineTo(x + r * 0.45, y - r * 0.4 + i * r * 0.4); c.stroke(); }
  } else if (icon === "lens") {
    c.beginPath(); c.arc(x - 3, y - 3, r * 0.7, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x + r * 0.4, y + r * 0.4); c.lineTo(x + r, y + r); c.stroke();
  } else if (icon === "gear") {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke();
    }
    c.beginPath(); c.arc(x, y, r * 0.62, 0, 7); c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.25, 0, 7); c.fill();
  }
}

// ---------- Modals ----------
export function drawModal(c, s) {
  if (!s.modal) return;
  c.fillStyle = "rgba(5,7,12,0.72)"; c.fillRect(0, 0, W, H);
  const x = 390, y = 120, w = 500, h = 440;
  c.fillStyle = grad(c, 0, y, 0, h, [[0, "#2a3247"], [1, "#171d2b"]]);
  rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = "#c9a44c"; c.lineWidth = 3; rr(c, x, y, w, h, 16); c.stroke();
  text(c, "✕  (Esc)", x + w - 52, y + 28, 15, "#c9d4ee", "center", 700, "system-ui, sans-serif");

  if (s.modal === "keypad") {
    text(c, "🔢  DOOR KEYPAD", 640, y + 42, 27, "#ffe9a8", "center", 800, "system-ui, sans-serif");
    text(c, "Four digits. The painting's gold stars keep them.", 640, y + 78, 16, "#c9d4ee", "center", 500, "system-ui, sans-serif");
    c.fillStyle = "#0e2a1a"; rr(c, 520, y + 100, 240, 58, 10); c.fill();
    text(c, s.keypadEntry.padEnd(4, "·").split("").join(" "), 640, y + 130, 36, "#7ee08a", "center", 800, "ui-monospace, monospace");
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"];
    keys.forEach((k, i) => {
      const kx = 520 + (i % 3) * 84, ky = y + 178 + Math.floor(i / 3) * 62;
      c.fillStyle = k === "⏎" ? "#2e6e3a" : "#39414f"; rr(c, kx, ky, 72, 52, 10); c.fill();
      text(c, k, kx + 36, ky + 27, 24, "#fff", "center", 800, "system-ui, sans-serif");
    });
  } else if (s.modal === "dial") {
    text(c, "🎛  SAFE DIAL", 640, y + 42, 27, "#ffe9a8", "center", 800, "system-ui, sans-serif");
    text(c, "Three numbers. The numbered book spines remember them.", 640, y + 78, 16, "#c9d4ee", "center", 500, "system-ui, sans-serif");
    s.dial.forEach((v, i) => {
      const cx = 520 + i * 120;
      c.fillStyle = "#39414f"; rr(c, cx - 42, y + 110, 84, 52, 10); c.fill();
      text(c, "▲", cx, y + 137, 24, "#ffd977", "center");
      c.fillStyle = "#0e1219"; rr(c, cx - 42, y + 172, 84, 84, 12); c.fill();
      c.strokeStyle = "#c9a44c"; c.lineWidth = 3; rr(c, cx - 42, y + 172, 84, 84, 12); c.stroke();
      text(c, String(v), cx, y + 215, 52, "#ffe9a8", "center", 800, "ui-monospace, monospace");
      c.fillStyle = "#39414f"; rr(c, cx - 42, y + 266, 84, 52, 10); c.fill();
      text(c, "▼", cx, y + 293, 24, "#ffd977", "center");
    });
    c.fillStyle = "#2e6e3a"; rr(c, 540, y + 342, 200, 58, 12); c.fill();
    text(c, "TRY THE SAFE", 640, y + 372, 20, "#fff", "center", 800, "system-ui, sans-serif");
  } else if (s.modal === "painting") {
    text(c, "⭐  THE STAR PAINTING", 640, y + 42, 26, "#ffe9a8", "center", 800, "system-ui, sans-serif");
    c.fillStyle = grad(c, 0, y + 80, 0, 240, [[0, "#101d3d"], [1, "#27406e"]]);
    rr(c, 450, y + 80, 380, 240, 10); c.fill();
    const gold = [[520, y + 190], [600, y + 145], [680, y + 215], [770, y + 270]];
    c.strokeStyle = "rgba(255,217,119,0.7)"; c.setLineDash([5, 5]); c.lineWidth = 2.5;
    c.beginPath(); gold.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); c.setLineDash([]);
    gold.forEach(([px, py], i) => {
      star(c, px, py, 26, "#ffd977");
      text(c, ["VII = 7", "IV = 4", "I = 1", "IX = 9"][i], px, py + 48, 19, "#ffe9a8", "center", 800, "Georgia, serif");
    });
    text(c, "“Four stars keep the door — read them left to right.”", 640, y + 362, 18, "#e8d9ae", "center", 600);
    text(c, "The clock stopped at 7:41. Coincidence?", 640, y + 394, 15, "#c9d4ee", "center", 500, "system-ui, sans-serif");
  } else if (s.modal === "note") {
    text(c, "📜  TORN NOTE", 640, y + 42, 26, "#ffe9a8", "center", 800, "system-ui, sans-serif");
    c.save(); c.translate(640, y + 235); c.rotate(-0.02);
    c.fillStyle = "#efe3c2"; rr(c, -190, -130, 380, 260, 6); c.fill();
    const lines = ["“Three locks, old friend.", "The stars keep the first.", "The brass key keeps the second.", "The numbered books keep the third —", "third, eighth, fifth, as they stand.", "Pull what the safe is hiding.", "— E. the Clockmaker”"];
    lines.forEach((l, i) => text(c, l, 0, -92 + i * 32, 19, "#4a3a1c", "center", 600, "Georgia, serif"));
    c.restore();
  } else if (s.modal === "books") {
    text(c, "📚  THE BOOKSHELF", 640, y + 42, 26, "#ffe9a8", "center", 800, "system-ui, sans-serif");
    text(c, "Three spines wear gold numbers, left to right:", 640, y + 84, 17, "#c9d4ee", "center", 500, "system-ui, sans-serif");
    [3, 8, 5].forEach((n, i) => {
      const bx = 520 + i * 120;
      c.fillStyle = BOOK_COLORS[i * 2 + 1]; rr(c, bx - 38, y + 120, 76, 210, 6); c.fill();
      c.fillStyle = "#ffd977"; c.beginPath(); c.arc(bx, y + 205, 27, 0, 7); c.fill();
      text(c, String(n), bx, y + 206, 32, "#3a2a08", "center", 800, "system-ui, sans-serif");
      text(c, ["third", "eighth", "fifth"][i], bx, y + 300, 16, "#ffe9a8", "center", 700, "Georgia, serif");
    });
    text(c, "A dial with three numbers would like these.", 640, y + 382, 17, "#e8d9ae", "center", 600);
  }
}

export function drawWin(c, s) {
  if (!s.flags.won) return;
  c.fillStyle = "rgba(20,14,4,0.55)"; c.fillRect(0, 0, W, 650);
  const secs = Math.floor((s.wonAt - s.startedAt) / 1000);
  text(c, "🌅  YOU ESCAPED!", 640, 250, 58, "#ffe9a8", "center", 800, "Georgia, serif");
  text(c, `Out of the Clockmaker's Study in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} · ${s.clicks} clicks · ${s.hintsUsed} hints`, 640, 315, 21, "#fff3d6", "center", 600, "system-ui, sans-serif");
  text(c, "Three locks: the stars, the brass key, and the books. Press R to play again.", 640, 355, 18, "#e8d9ae", "center", 500, "system-ui, sans-serif");
}
