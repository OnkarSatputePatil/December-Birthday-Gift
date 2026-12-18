(() => {
const ingredients = {
  imagine: [
    "a library for futures that almost happened",
    "a city small enough to keep in your pocket",
    "a language spoken by sleeping machines",
    "a game where getting lost is the point",
    "a window into the ocean's imagination",
    "a garden that grows its own software",
    "a map of places that only exist in stories",
    "a tiny robot with a very large question"
  ],
  twist: [
    "only works when nobody is watching",
    "changes its mind when you change yours",
    "can only be used once, then it evolves",
    "gets better every time it makes a mistake",
    "refuses to answer the obvious question",
    "is different for everyone who finds it",
    "can hear the difference between hope and a plan",
    "must be built together to turn on"
  ],
  fuel: [
    "leftover starlight",
    "one honest question",
    "the sound of someone laughing",
    "curiosity with nowhere to go",
    "friendly bugs and stubborn optimism",
    "a small act of courage",
    "the quiet between two songs",
    "one exceptionally well-placed semicolon"
  ]
};

const palettes = [
  ["#f3a978", "#f7dc9b", "#9b88ed"],
  ["#79d7c6", "#a9e3ed", "#a394f4"],
  ["#f281a2", "#ffc1a8", "#ffe29b"],
  ["#8fbdff", "#9ee7cf", "#e7a5eb"],
  ["#d0a6ff", "#8ce1e8", "#ffd286"]
];

const titles = [
  "The almost-machine",
  "A softer kind of impossible",
  "The little elsewhere",
  "A device for becoming",
  "The patient wild thing",
  "A bright exception",
  "The idea with its shoes on",
  "Something that wasn't there"
];

function isGiftOpen(date = new Date()) {
  return date.getTime() >= new Date(2026, 11, 23).getTime();
}

function nextOpening(date = new Date()) {
  return new Date(2026, 11, 23, 0, 0, 0, 0);
}

function countdownTo(date = new Date()) {
  const remaining = Math.max(0, nextOpening(date).getTime() - date.getTime());
  const seconds = Math.ceil(remaining / 1000);
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60
  };
}

function hashText(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createArtifact(parts) {
  const seed = hashText(`${parts.imagine}|${parts.twist}|${parts.fuel}`);
  const palette = palettes[seed % palettes.length];
  const title = titles[(seed >>> 4) % titles.length];
  const types = ["orbital", "bloom", "signal", "tide"];

  return {
    id: seed.toString(36),
    seed,
    title,
    type: types[(seed >>> 9) % types.length],
    palette,
    imagine: parts.imagine,
    twist: parts.twist,
    fuel: parts.fuel,
    createdAt: new Date().toISOString(),
    inscription: `Imagine ${parts.imagine}, but it ${parts.twist}, powered by ${parts.fuel}.`
  };
}

globalThis.DecemberGiftEngine = {
  ingredients,
  isGiftOpen,
  nextOpening,
  countdownTo,
  hashText,
  createArtifact
};
})();
