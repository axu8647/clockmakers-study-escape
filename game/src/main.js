// The Clockmaker's Study — point-and-click escape room.
// Search one room, fill your inventory, crack a keypad and a safe dial,
// and open a door with three locks. Mouse to inspect, H for a hint, R to restart.

import { W, H, HOTSPOTS, drawRoom, drawHud, drawModal, drawWin } from "./render.js";
import { newState, say, has, give, tryKeypad, tryDial, tryDoor, HINTS } from "./puzzles.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let state = newState();
let hover = null;
let scale = 1, ox = 0, oy = 0;

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  scale = Math.min(canvas.width / W, canvas.height / H);
  ox = (canvas.width - W * scale) / 2; oy = (canvas.height - H * scale) / 2;
}
addEventListener("resize", resize); resize();

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const px = (e.clientX - r.left) * (canvas.width / r.width);
  const py = (e.clientY - r.top) * (canvas.height / r.height);
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}

function hotspotAt(x, y) {
  // lever sits inside the safe: only live once the safe is open
  const list = state.flags.safeOpen && !state.flags.leverPulled
    ? HOTSPOTS.filter(h => h.id === "lever").concat(HOTSPOTS)
    : HOTSPOTS.filter(h => h.id !== "lever");
  return list.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

function inspect(id) {
  const s = state;
  switch (id) {
    case "rug":
      if (!s.flags.rugLifted) {
        s.flags.rugLifted = true;
        give(s, "smallKey", "Under the rug: a small key! Something small is locked nearby.");
        sfx.pickup();
      } else say(s, "Just floorboards and dust now.");
      break;
    case "desk":
      if (!s.flags.drawerOpen) {
        if (has(s, "smallKey")) {
          s.flags.drawerOpen = true;
          give(s, "brassKey", "The small key turns. Inside the drawer: a BRASS KEY and a torn note!");
          if (!has(s, "note")) s.inventory.push("note");
          if (!has(s, "magnifier")) s.inventory.push("magnifier");
          sfx.unlock();
        } else { say(s, "The desk drawer is locked. A small keyhole — find a small key."); sfx.buzz(); }
      } else { s.modal = "note"; sfx.click(); }
      break;
    case "painting":
      s.flags.paintingSeen = true; s.modal = "painting"; sfx.click(); break;
    case "books":
      s.modal = "books"; sfx.click(); break;
    case "keypad":
      if (s.flags.keypadSolved) say(s, "The keypad glows green. Lock one: done.");
      else { s.modal = "keypad"; sfx.click(); }
      break;
    case "safe":
      if (s.flags.safeOpen) say(s, s.flags.leverPulled ? "The safe stands open, its work done." : "The safe is open — pull the red lever!");
      else { s.modal = "dial"; sfx.click(); }
      break;
    case "lever":
      s.flags.leverPulled = true;
      say(s, "CLUNK. Somewhere in the wall, the third bolt slides back. Lock three: done!");
      sfx.creak(); setTimeout(() => sfx.unlock(), 250);
      break;
    case "door": {
      const r = tryDoor(s);
      if (r === "win") { sfx.creak(); setTimeout(() => sfx.win(), 350); } else sfx.buzz();
      break;
    }
    case "clock":
      say(s, "The grandfather clock stopped at 7:41 — yet its pendulum still swings. The gear in your pocket would fit…");
      sfx.tick(); break;
    case "window":
      say(s, "Moonlight, rooftops, and a long drop. The door is the only way out.");
      sfx.click(); break;
    case "plant":
      say(s, "A very healthy fern. No key in the soil — you checked twice.");
      sfx.click(); break;
  }
}

function modalClick(x, y) {
  const s = state;
  if (x > 820 && y < 165) { s.modal = null; sfx.click(); return; }
  if (s.modal === "keypad") {
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"];
    keys.forEach((k, i) => {
      const kx = 520 + (i % 3) * 84, ky = 298 + Math.floor(i / 3) * 62;
      if (x >= kx && x <= kx + 72 && y >= ky && y <= ky + 52) {
        if (k === "C") { s.keypadEntry = ""; sfx.click(); }
        else if (k === "⏎") { sfx[tryKeypad(s) === "unlock" ? "unlock" : "buzz"](); }
        else if (s.keypadEntry.length < 4) { s.keypadEntry += k; sfx.click(); }
      }
    });
  } else if (s.modal === "dial") {
    s.dial.forEach((v, i) => {
      const cx = 520 + i * 120;
      if (x >= cx - 42 && x <= cx + 42 && y >= 230 && y <= 282) { s.dial[i] = (v + 1) % 10; sfx.click(); }
      if (x >= cx - 42 && x <= cx + 42 && y >= 386 && y <= 438) { s.dial[i] = (v + 9) % 10; sfx.click(); }
    });
    if (x >= 540 && x <= 740 && y >= 462 && y <= 520) sfx[tryDial(s) === "unlock" ? "unlock" : "buzz"]();
  }
}

canvas.addEventListener("pointermove", e => {
  const { x, y } = toGame(e);
  hover = state.modal ? null : hotspotAt(x, y);
  canvas.style.cursor = hover || state.modal ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", e => {
  const { x, y } = toGame(e);
  state.clicks++;
  if (state.modal) { modalClick(x, y); return; }
  // inventory slots
  if (y > 650) {
    const i = Math.floor((x - 812) / 88);
    const item = state.inventory[i];
    if (item) {
      if (item === "note") { state.modal = "note"; sfx.click(); }
      else {
        state.selected = state.selected === item ? null : item;
        say(state, state.selected ? `Holding the ${item === "brassKey" ? "brass key" : item}. Now click what it opens.` : "Hands empty.");
        sfx.click();
      }
    }
    return;
  }
  const h = hotspotAt(x, y);
  if (h) inspect(h.id);
});

addEventListener("keydown", e => {
  const s = state;
  if (e.key === "Escape") s.modal = null;
  else if (e.key === "h" || e.key === "H") {
    const hint = HINTS[Math.min(s.hintsUsed, HINTS.length - 1)];
    s.hintsUsed++; say(s, "💡 " + hint); sfx.click();
  } else if (e.key === "r" || e.key === "R") {
    state = newState(); say(state, "A fresh attempt. The clockmaker is watching…"); sfx.creak();
  } else if (s.modal === "keypad" && /^[0-9]$/.test(e.key) && s.keypadEntry.length < 4) {
    s.keypadEntry += e.key; sfx.click();
  } else if (s.modal === "keypad" && e.key === "Enter") {
    sfx[tryKeypad(s) === "unlock" ? "unlock" : "buzz"]();
  } else if (s.modal === "keypad" && e.key === "Backspace") {
    s.keypadEntry = s.keypadEntry.slice(0, -1);
  }
});

// Screenshot staging (?shot=cover|keypad|dial|win): real game states, for the maker's screenshots.
const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  state.startedAt = Date.now() - 184000;
  state.inventory = ["smallKey", "brassKey", "note", "magnifier"];
  state.flags.rugLifted = true; state.flags.drawerOpen = true; state.flags.paintingSeen = true;
  if (shot === "cover") say(state, "Three locks on the door. The stars, the brass key, the numbered books — escape!");
  if (shot === "keypad") { state.modal = "keypad"; state.keypadEntry = "741"; }
  if (shot === "dial") { state.modal = "dial"; state.dial = [3, 8, 5]; state.flags.keypadSolved = true; }
  if (shot === "win") {
    state.flags.keypadSolved = true; state.flags.safeOpen = true; state.flags.leverPulled = true;
    state.inventory.push("gear"); tryDoor(state); state.wonAt = state.startedAt + 184000;
  }
}

let lastTick = 0;
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#0b0e16"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  drawRoom(ctx, state, t);
  drawHud(ctx, state, hover);
  drawModal(ctx, state);
  drawWin(ctx, state);
  if (!shot && t - lastTick > 1000) { lastTick = t; /* quiet room tone: no tick until interacted */ }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
