export function endOfTurn({ minimumSpeech = 500, silence = 2600 } = {}) {
  let heard = 0;
  let lastVoice = null;
  let noise = 0.003;
  return (level, now) => {
    const aboveNoise = level >= Math.max(0.009, noise * 2.8);
    if (aboveNoise) {
      heard += 100;
      lastVoice = now;
    } else if (heard < minimumSpeech) {
      noise = noise * 0.97 + Math.min(level,0.012) * 0.03;
    }
    return heard >= minimumSpeech && now - lastVoice >= silence;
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
  return followUp ? "curious" : "nod";
}
