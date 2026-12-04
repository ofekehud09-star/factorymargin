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

if (typeof module !== "undefined") module.exports = {secondsRemaining, speechLocale, appendSpeech};
if (typeof window !== "undefined") window.interviewVoice = {secondsRemaining, speechLocale, appendSpeech};
