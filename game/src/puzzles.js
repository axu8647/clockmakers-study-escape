// Puzzle state and rules for The Clockmaker's Study.
// Chain: rug -> small key -> desk drawer -> brass key + note.
// Painting stars + clock hands hide the keypad code. Book spines hide the safe dial.
// Door needs all three locks: keypad, brass key, and the lever inside the safe.

export const KEYPAD_CODE = "7419";
export const DIAL_CODE = [3, 8, 5];

export function newState() {
  return {
    startedAt: Date.now(),
    inventory: [],            // item ids, in pickup order
    selected: null,           // item id the player is holding
    flags: {
      rugLifted: false,
      drawerOpen: false,
      paintingSeen: false,
      keypadSolved: false,
      safeOpen: false,
      leverPulled: false,
      doorOpen: false,
      won: false,
    },
    modal: null,              // null | "keypad" | "dial" | "painting" | "note" | "books"
    keypadEntry: "",
    dial: [0, 0, 0],
    message: "Locked in the clockmaker's study. Search the room — everything you need is in plain sight.",
    messageAt: Date.now(),
    hintsUsed: 0,
    clicks: 0,
  };
}

export function say(state, text) {
  state.message = text;
  state.messageAt = Date.now();
  const el = document.getElementById("status");
  if (el) el.textContent = text;
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item, text) {
  if (!has(state, item)) state.inventory.push(item);
  say(state, text);
}

export const ITEMS = {
  smallKey:  { name: "Small key",  icon: "key",   tint: "#c9ccd6" },
  brassKey:  { name: "Brass key",  icon: "key",   tint: "#e8b64c" },
  note:      { name: "Torn note",  icon: "note",  tint: "#efe3c2" },
  magnifier: { name: "Magnifier",  icon: "lens",  tint: "#9fd4ff" },
  gear:      { name: "Clock gear", icon: "gear",  tint: "#d98e4a" },
};

export function locksDone(state) {
  return [state.flags.keypadSolved, has(state, "brassKey"), state.flags.leverPulled]
    .filter(Boolean).length;
}

export function tryKeypad(state) {
  if (state.keypadEntry === KEYPAD_CODE) {
    state.flags.keypadSolved = true;
    state.modal = null;
    say(state, "CLICK. The keypad lock snaps open — one of three. The painting's stars told the truth.");
    return "unlock";
  }
  state.keypadEntry = "";
  say(state, "Buzz. Wrong code. Count what the painting is hiding, and check the clock.");
  return "buzz";
}

export function tryDial(state) {
  if (state.dial.every((v, i) => v === DIAL_CODE[i])) {
    state.flags.safeOpen = true;
    state.modal = null;
    if (!has(state, "gear")) state.inventory.push("gear");
    say(state, "The safe sighs open. Inside: a brass lever and a clock gear. Pull the lever!");
    return "unlock";
  }
  say(state, "The dial resists. The book spines on the shelf are numbered — in what order?");
  return "buzz";
}

export function tryDoor(state) {
  if (state.flags.won) return "win";
  const missing = [];
  if (!state.flags.keypadSolved) missing.push("the keypad lock");
  if (!has(state, "brassKey")) missing.push("a brass key for the keyhole");
  if (!state.flags.leverPulled) missing.push("the third lock, still bolted from inside the wall");
  if (missing.length) {
    say(state, `The door holds fast. Still needed: ${missing.join("; ")}.`);
    return "buzz";
  }
  state.flags.doorOpen = true;
  state.flags.won = true;
  state.wonAt = Date.now();
  say(state, "Three locks. One door. You walk out into the dawn.");
  return "win";
}

export const HINTS = [
  "Start low: something glints under the edge of the rug.",
  "A small key wants a small lock — try the desk drawer.",
  "The painting hides four bright stars. The clock's hands point at two of the digits.",
  "Keypad code: count the painting's gold stars left to right — 7, 4, 1, 9.",
  "The safe dial follows the numbered books: third, eighth, fifth shelf marks — 3, 8, 5.",
  "Open the safe, pull its lever, then use the brass key on the door.",
];
