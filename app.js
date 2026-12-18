const { countdownTo, createArtifact, ingredients, isGiftOpen } = globalThis.DecemberGiftEngine;

const $ = (selector) => document.querySelector(selector);
const canvas = $("#artifact-art");
const context = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const state = {
  artifact: null,
  saved: loadCollection(),
  frame: 0,
  audio: null,
  tone: null
};

function loadCollection() {
  try {
    const data = JSON.parse(localStorage.getItem("elsewhere-collection") || "[]");
    return Array.isArray(data) ? data.filter((item) =>
      item && typeof item.id === "string" && Array.isArray(item.palette) &&
      typeof item.title === "string" && typeof item.inscription === "string"
    ) : [];
  } catch (error) {
    console.warn("Could not read the saved collection.", error);
    return [];
  }
}

function storeCollection() {
  try {
    localStorage.setItem("elsewhere-collection", JSON.stringify(state.saved));
    return true;
  } catch (error) {
    console.error("Could not save your collection.", error);
    announce("Couldn't save on this device. Check available storage.");
    return false;
  }
}

function tickCountdown() {
  const time = countdownTo();
  for (const [unit, value] of Object.entries(time)) {
    $(`#${unit}`).textContent = String(value).padStart(2, "0");
  }
  if (isGiftOpen()) reveal();
}

function reveal() {
  $("#sealed").hidden = true;
  $("#experience").hidden = false;
  document.title = "The Elsewhere Engine — Happy birthday";
  initializeExperience();
}

function initializeExperience() {
  if (state.initialized) return;
  state.initialized = true;
  for (const [key, values] of Object.entries(ingredients)) {
    const select = $(`#${key}`);
    select.replaceChildren(...values.map((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      return option;
    }));
  }
  $("#imagine").value = ingredients.imagine[3];
  $("#twist").value = ingredients.twist[3];
  $("#fuel").value = ingredients.fuel[4];
  $("#shuffle").addEventListener("click", shuffleIngredients);
  $("#build").addEventListener("click", build);
  $("#save").addEventListener("click", saveArtifact);
  $("#download").addEventListener("click", downloadArtwork);
  $("#export").addEventListener("click", exportCollection);
  $("#reset").addEventListener("click", clearCollection);
  $("#sound-toggle").addEventListener("click", toggleSound);
  state.artifact = createArtifact(currentIngredients());
  updateArtifact();
  renderCollection();
  if (!reducedMotion) {
    state.frame = requestAnimationFrame(animate);
  } else {
    drawArtifact(context, canvas.width, canvas.height, state.artifact, 0);
  }
}

function currentIngredients() {
  return {
    imagine: $("#imagine").value,
    twist: $("#twist").value,
    fuel: $("#fuel").value
  };
}

function shuffleIngredients() {
  for (const key of Object.keys(ingredients)) {
    const select = $(`#${key}`);
    const choices = ingredients[key].filter((value) => value !== select.value);
    select.value = choices[Math.floor(Math.random() * choices.length)];
  }
  ping(392, 0.045);
  $("#build").focus();
}

function build() {
  state.artifact = createArtifact(currentIngredients());
  updateArtifact();
  ping(523.25, 0.08);
  $("#artifact-title").animate(
    [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }],
    { duration: 380, easing: "ease-out" }
  );
  announce("A new possibility took shape.");
}

function updateArtifact() {
  $("#artifact-title").textContent = state.artifact.title;
  $("#artifact-description").textContent = state.artifact.inscription;
  $("#creation-number").textContent = `UNMADE THING · ${String(state.artifact.seed % 999 + 1).padStart(3, "0")}`;
  canvas.setAttribute("aria-label", `Generative artwork for ${state.artifact.title}`);
  $("#save").disabled = false;
  $("#download").disabled = false;
  drawArtifact(context, canvas.width, canvas.height, state.artifact, performance.now() / 1000);
}

function randomFor(seed) {
  let value = seed || 1;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function drawArtifact(ctx, width, height, artifact, time) {
  const [first, second, third] = artifact.palette;
  const random = randomFor(artifact.seed);
  const cx = width * 0.5;
  const cy = height * 0.49;
  const scale = Math.min(width, height);
  ctx.clearRect(0, 0, width, height);
  const background = ctx.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, "#11111c");
  background.addColorStop(1, "#171523");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 86; i += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = random() * 1.3 + .25;
    ctx.globalAlpha = .2 + random() * .52;
    ctx.fillStyle = i % 4 === 0 ? second : "#eee6ff";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, scale * .41);
  glow.addColorStop(0, `${first}37`);
  glow.addColorStop(.58, `${second}19`);
  glow.addColorStop(1, `${third}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const orbitCount = 4 + (artifact.seed % 4);
  for (let i = 0; i < orbitCount; i += 1) {
    const angle = random() * Math.PI;
    const radiusX = scale * (.17 + random() * .2);
    const radiusY = radiusX * (.22 + random() * .35);
    ctx.save();
    ctx.translate(cx, cy + Math.sin(i * 2.4) * scale * .025);
    ctx.rotate(angle + time * (i % 2 ? .035 : -.028));
    ctx.strokeStyle = `${i % 2 ? second : third}${i === 0 ? "99" : "55"}`;
    ctx.lineWidth = i === 0 ? 1.5 : .8;
    ctx.beginPath();
    ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const radius = scale * .115;
  const coreGlow = ctx.createRadialGradient(cx - radius * .3, cy - radius * .35, 1, cx, cy, radius * 2.7);
  coreGlow.addColorStop(0, `${first}aa`);
  coreGlow.addColorStop(.36, `${second}70`);
  coreGlow.addColorStop(1, `${third}00`);
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 2.7, 0, Math.PI * 2);
  ctx.fill();

  const core = ctx.createRadialGradient(cx - radius * .35, cy - radius * .45, radius * .04, cx, cy, radius);
  core.addColorStop(0, "#fff3df");
  core.addColorStop(.22, first);
  core.addColorStop(.72, second);
  core.addColorStop(1, third);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * (1 + Math.sin(time * 1.2 + artifact.seed) * .025), 0, Math.PI * 2);
  ctx.fill();

  const satellites = 3 + (artifact.seed % 5);
  for (let i = 0; i < satellites; i += 1) {
    const a = time * (.2 + i * .013) + artifact.seed % 31 + (Math.PI * 2 * i / satellites);
    const r = scale * (.2 + .038 * (i % 3));
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * .38;
    const dot = i % 2 ? second : first;
    ctx.globalAlpha = .7 + Math.sin(time * 2 + i) * .2;
    ctx.fillStyle = dot;
    ctx.shadowColor = dot;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(x, y, scale * (.006 + (i % 3) * .002), 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;

  if (artifact.type === "bloom") {
    for (let i = 0; i < 7; i += 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((Math.PI * 2 * i) / 7 + time * .04);
      ctx.globalAlpha = .16;
      ctx.strokeStyle = first;
      ctx.beginPath();
      ctx.ellipse(radius * 1.35, 0, radius * .78, radius * .3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

function animate(timestamp) {
  if ($("#experience").hidden) return;
  drawArtifact(context, canvas.width, canvas.height, state.artifact, timestamp / 1000);
  state.frame = requestAnimationFrame(animate);
}

function renderCollection() {
  const container = $("#collection");
  container.replaceChildren();
  $("#collection-count").textContent = state.saved.length;
  $("#empty-collection").hidden = state.saved.length > 0;
  $("#export").disabled = state.saved.length === 0;
  for (const artifact of state.saved) {
    const card = document.createElement("article");
    card.className = "saved-card";
    const art = document.createElement("div");
    art.className = "saved-art";
    const miniCanvas = document.createElement("canvas");
    miniCanvas.width = 360;
    miniCanvas.height = 140;
    art.append(miniCanvas);
    drawArtifact(miniCanvas.getContext("2d"), miniCanvas.width, miniCanvas.height, artifact, 0);
    const info = document.createElement("div");
    info.className = "saved-info";
    const title = document.createElement("h3");
    title.textContent = artifact.title;
    const description = document.createElement("p");
    description.textContent = artifact.inscription;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "saved-remove";
    remove.textContent = "Remove from collection";
    remove.setAttribute("aria-label", `Remove ${artifact.title} from collection`);
    remove.addEventListener("click", () => removeArtifact(artifact.id));
    info.append(title, description, remove);
    card.append(art, info);
    container.append(card);
  }
}

function saveArtifact() {
  if (state.saved.some((item) => item.id === state.artifact.id)) {
    announce("This one is already in your collection.");
    return;
  }
  state.saved.unshift(state.artifact);
  if (storeCollection()) {
    renderCollection();
    ping(659.25, .12);
    announce("Kept. It will be here when you come back.");
  } else {
    state.saved.shift();
  }
}

function removeArtifact(id) {
  const previous = state.saved;
  state.saved = state.saved.filter((item) => item.id !== id);
  if (storeCollection()) {
    renderCollection();
    announce("Removed from your collection.");
  } else {
    state.saved = previous;
  }
}

function clearCollection() {
  if (!state.saved.length) {
    announce("Your collection is already empty.");
    return;
  }
  if (!window.confirm("Clear all saved ideas from this device? This can't be undone.")) return;
  const previous = state.saved;
  state.saved = [];
  if (storeCollection()) {
    renderCollection();
    announce("Collection cleared.");
  } else {
    state.saved = previous;
  }
}

function downloadArtwork() {
  if (!state.artifact) return;
  const link = document.createElement("a");
  link.download = `${slug(state.artifact.title)}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  announce("Artwork downloaded as a PNG.");
}

function exportCollection() {
  if (!state.saved.length) return;
  const data = new Blob([JSON.stringify(state.saved, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = "my-pocket-collection.json";
  link.click();
  URL.revokeObjectURL(url);
  announce("Your collection is ready to keep.");
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function announce(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

async function toggleSound() {
  const button = $("#sound-toggle");
  if (state.audio) {
    await state.audio.close();
    state.audio = null;
    state.tone = null;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", "Turn sound on");
    button.title = "Turn sound on";
    return;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    announce("Sound isn't available in this browser.");
    return;
  }
  state.audio = new AudioContext();
  const master = state.audio.createGain();
  master.gain.value = .018;
  master.connect(state.audio.destination);
  const oscillator = state.audio.createOscillator();
  oscillator.type = "sine";
  oscillator.frequency.value = 110;
  const overtone = state.audio.createOscillator();
  overtone.type = "sine";
  overtone.frequency.value = 164.81;
  const overtoneGain = state.audio.createGain();
  overtoneGain.gain.value = .16;
  oscillator.connect(master);
  overtone.connect(overtoneGain);
  overtoneGain.connect(master);
  oscillator.start();
  overtone.start();
  state.tone = master;
  button.setAttribute("aria-pressed", "true");
  button.setAttribute("aria-label", "Turn sound off");
  button.title = "Turn sound off";
}

function ping(frequency, duration) {
  if (!state.audio || !state.tone) return;
  const oscillator = state.audio.createOscillator();
  const gain = state.audio.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(.0001, state.audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(.12, state.audio.currentTime + .012);
  gain.gain.exponentialRampToValueAtTime(.0001, state.audio.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(state.tone);
  oscillator.start();
  oscillator.stop(state.audio.currentTime + duration + .02);
}

tickCountdown();
if (!isGiftOpen()) window.setInterval(tickCountdown, 1000);
