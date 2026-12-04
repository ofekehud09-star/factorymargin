"use strict";

function secondsRemaining(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

function speechLocale(language) {
  return language === "he" ? "he-IL" : "en-US";
}

function rankVoices(voices, language) {
  const locale = speechLocale(language).toLowerCase();
  const score = candidate => {
    const quality = /natural|neural|premium|enhanced/i.test(candidate.name) ? 8 : 0;
    return quality + (candidate.lang.toLowerCase() === locale ? 4 : 0) + (candidate.default ? 1 : 0);
  };
  return Array.from(voices).filter(candidate => candidate.lang.toLowerCase().split(/[-_]/)[0] === language)
    .sort((left,right) => score(right) - score(left));
}

function formatForSpeech(question) {
  return question.replace(/\s*[•|·]\s*/g, ". ").replace(/\s+/g, " ").trim();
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

function summarizeSignal(levels) {
  if (levels.length < 30) return null;
  const sorted = levels.slice().sort((a,b) => a - b);
  const percentile = fraction => sorted[Math.floor((sorted.length - 1) * fraction)];
  const typicalHigh = percentile(0.9);
  if (typicalHigh < 0.006) return null;
  const threshold = Math.min(typicalHigh * 0.55, Math.max(0.003,percentile(0.2) * 2.5));
  return {
    seconds:levels.length / 10,
    signalSeconds:levels.filter(level => level >= threshold).length / 10,
    gaps:countQuietGaps(levels,threshold),
    peak:sorted.at(-1),
  };
}

const voiceTools = {secondsRemaining,speechLocale,rankVoices,formatForSpeech,appendSpeech,signalLevel,countQuietGaps,summarizeSignal};
if (typeof module !== "undefined") module.exports = voiceTools;
if (typeof window !== "undefined") window.interviewVoice = voiceTools;
