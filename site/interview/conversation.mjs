export function endOfTurn({ minimumSpeech = 300, silence = 2400 } = {}) {
  let heard = 0;
  let lastVoice = null;
  let noise = 0.003;
  let previous = 0;
  let stableTicks = 0;
  return (level, now, lastLipMotion = -Infinity) => {
    stableTicks = Math.abs(level - previous) < Math.max(0.0015,level * 0.14) ? stableTicks + 1 : 0;
    previous = level;
    if (stableTicks > 8) noise += (Math.min(level,0.12) - noise) * 0.28;
    const aboveNoise = level >= Math.max(0.0055, noise * 2.25);
    if (aboveNoise) {
      heard += 100;
      lastVoice = now;
    } else if (heard < minimumSpeech) {
      noise = noise * 0.97 + Math.min(level,0.012) * 0.03;
    }
    const quiet = now - lastVoice;
    return heard >= minimumSpeech && quiet >= silence &&
      (now - lastLipMotion >= 600 || quiet >= silence + 550);
  };
}

export function lipMovement() {
  let previous;
  let activeUntil = -Infinity;
  return (measurement, now) => {
    if (!measurement) {
      previous = undefined;
      activeUntil = -Infinity;
      return activeUntil;
    }
    if (previous && (Math.abs(measurement.gap - previous.gap) >= 0.024 ||
      Math.abs(measurement.width - previous.width) >= 0.035)) activeUntil = now;
    previous = measurement;
    return activeUntil;
  };
}

export function spokenCommand(text) {
  const clean = text.trim().toLowerCase().replace(/[.!?؟,:;״"'׳]/g,"").replace(/\s+/g," ");
  if (/^(?:בבקשה )?(?:סיימנו|סיימתי את הראיון|סיום ראיון|סיים את הראיון|סיימי את הראיון|end (?:the )?interview|finish (?:the )?interview)$/.test(clean)) return "finish";
  if (/^(?:בבקשה )?(?:דלג|דלגי|דלגו|שאלה הבאה|השאלה הבאה|skip|next question)$/.test(clean)) return "skip";
  return "";
}

export function reactionFor(answer, followUp) {
  if (!answer.trim()) return "neutral";
  if (/\b\d+(?:[.,]\d+)?\b|\b(?:measured|reduced|improved|saved)\b|מדדתי|חסכתי|שיפרתי/iu.test(answer)) return "consider";
  if (/לא בקשר|עברתי תקופה|זה היה קשה|\b(?:difficult time|lost my|struggled)\b/iu.test(answer)) return "attentive";
  return followUp ? "curious" : "nod";
}
