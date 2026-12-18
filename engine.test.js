import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import "./engine.js";

const { countdownTo, createArtifact, hashText, ingredients, isGiftOpen, nextOpening } = globalThis.DecemberGiftEngine;

test("the sealed countdown is visible on first load while the gift stays hidden", async () => {
  const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
  assert.match(html, /<section id="sealed"[^>]*class="sealed"[^>]*>/);
  assert.doesNotMatch(html, /<section id="sealed"[^>]*\shidden(?:\s|>)/);
  assert.match(html, /<section id="experience"[^>]*\shidden(?:\s|>)/);
});

test("the gift opens at local midnight on December 23", () => {
  assert.equal(isGiftOpen(new Date(2026, 11, 22, 23, 59, 59)), false);
  assert.equal(isGiftOpen(new Date(2026, 11, 23, 0, 0, 0)), true);
  assert.equal(isGiftOpen(new Date(2027, 0, 1)), true);
});

test("the countdown targets the birthday in local time", () => {
  assert.deepEqual(nextOpening(new Date(2026, 11, 18)), new Date(2026, 11, 23));
  assert.deepEqual(nextOpening(new Date(2027, 11, 23)), new Date(2026, 11, 23));
  assert.deepEqual(countdownTo(new Date(2026, 11, 22, 23, 59, 59)), {
    days: 0, hours: 0, minutes: 0, seconds: 1
  });
  assert.deepEqual(countdownTo(new Date(2026, 11, 22, 23, 59, 59, 999)), {
    days: 0, hours: 0, minutes: 0, seconds: 1
  });
  assert.deepEqual(countdownTo(new Date(2026, 11, 23)), {
    days: 0, hours: 0, minutes: 0, seconds: 0
  });
});

test("the same three ingredients always produce the same artifact identity and art", () => {
  const parts = {
    imagine: ingredients.imagine[0],
    twist: ingredients.twist[0],
    fuel: ingredients.fuel[0]
  };
  const first = createArtifact(parts);
  const second = createArtifact(parts);

  assert.equal(first.id, second.id);
  assert.equal(first.title, second.title);
  assert.deepEqual(first.palette, second.palette);
  assert.equal(first.inscription, `Imagine ${parts.imagine}, but it ${parts.twist}, powered by ${parts.fuel}.`);
  assert.equal(hashText("spark"), hashText("spark"));
});
