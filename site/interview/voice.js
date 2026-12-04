"use strict";

function secondsRemaining(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

function speechLocale(language) {
  return language === "he" ? "he-IL" : "en-US";
}

function appendSpeech(text, results, start, limit) {
  const additions = Array.from(results).slice(start)
    .filter(result => result.isFinal)
    .map(result => result[0].transcript.trim())
    .filter(Boolean);
  return [text.trim(), ...additions].filter(Boolean).join(" ").slice(0, limit);
}

function signalLevel(samples) {
  const squares = samples.reduce((sum,value) => sum + ((value - 128) / 128) ** 2, 0);
  return Math.sqrt(squares / samples.length);
}

function countQuietGaps(levels, threshold = 0.015, minimumSamples = 10) {
  let quiet = 0;
  let gaps = 0;
  let started = false;
  for (const level of levels) {
    if (level >= threshold) {
      if (started && quiet >= minimumSamples) gaps++;
      started = true;
      quiet = 0;
    } else if (started) quiet++;
  }
  return gaps;
}

const voiceTools = {secondsRemaining,speechLocale,appendSpeech,signalLevel,countQuietGaps};
if (typeof module !== "undefined") module.exports = voiceTools;
if (typeof window !== "undefined") window.interviewVoice = voiceTools;
