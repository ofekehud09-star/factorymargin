export function speechPhrases(text) {
  const trimmed = text.trim();
  if (trimmed.length < 75) return [trimmed];
  const parts = [];
  let pending = trimmed;
  while (pending.length >= 75) {
    const match = /[.!?;:،,](?=\s|$)/gu;
    let cut = 0;
    for (const stop of pending.matchAll(match)) {
      const end = stop.index + 1;
      if (end >= 17 && end <= 88) { cut = end; break; }
    }
    if (!cut) break;
    parts.push(pending.slice(0,cut));
    pending = pending.slice(cut).trimStart();
  }
  if (pending) parts.push(pending);
  return parts;
}
