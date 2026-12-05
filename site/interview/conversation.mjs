export const turnSilenceMs = 1400;

export function endOfTurn({ minimumSpeech = 300, silence = turnSilenceMs } = {}) {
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
      (now - lastLipMotion >= 450 || quiet >= silence + 350);
  };
}

export function trimTurn(samples,quietMs,sampleRate = 16000) {
  const trim = Math.max(0,Math.round((quietMs - 260) * sampleRate / 1000));
  return samples.subarray(0,Math.max(Math.min(samples.length,sampleRate / 2),samples.length - trim));
}

export function candidateReply(text,{language,role = "",job = "",organization = "",prompt,preview,interviewer,previous}) {
  const say = (he,en) => language === "he" ? he : en;
  const clean = text.trim().toLowerCase().replace(/[״"'׳’]|־/g," ").replace(/^מה(?=הדרישות|התפקיד|השכר|ההבדל)/u,"מה ");
  const opening = clean.split(/[.!?؟]/)[0].trim();
  const reply = speech => ({speech,type:"reply"});
  const social = speech => ({speech,type:"social"});
  const casual = clean.replace(/[\p{P}\s]+/gu," ").trim();
  if (/^(?:(?:היי|הי|שלום|אהלן|הלו) )?(?:(?:ומה|מה|ומ|מ) ?שלומ(?:ך|כם|כן)|מ(?:ה ?)?שלום(?: [חכך](?:ה|ם|ן)?)?|ו?מה המצב|ו?מ(?:ה ?)?קורה|מה ?נשמע|איך הולך|איך עובר היום|ו?אצלך)(?: היום)?$/u.test(casual) ||
      /^(?:(?:hi|hey|hello) )?(?:how are you|how s it going|what s up)(?: today)?$/u.test(casual))
    return social(say("שלומי טוב, תודה ששאלתם. איך אצלכם?","I'm doing well, thanks for asking. How are you?"));
  if (/^(?:היי|הי|שלום|אהלן|הלו|בוקר טוב|ערב טוב|hi|hey|hello|good morning|good evening)$/u.test(casual))
    return social(say("היי, נעים להכיר. מה שלומכם?", "Hi, nice to meet you. How are you?"));
  if (/^(?:בו(?:א[יו]?)? ?נתחיל|נתחיל|אפשר להתחיל|אני מוכנ[ה]?|שאל שוב|lets start|let s start|i m ready|ready to start)$/u.test(casual))
    return {speech:prompt,type:"repeat"};
  if (previous === "social") {
    if (/^(?:מעולה|מצוין|מצויין|טוב|הכל טוב|סבבה|בסדר(?: גמור)?|אחלה|אני בסדר|אני טוב|doing well|pretty good|good|great|fine)(?: תודה| thanks)?(?: ואתה| ואת)?$/u.test(casual))
      return social(say((interviewer === "amir" ? "שמח" : "שמחה") + " לשמוע. כשתרצו, אפשר להמשיך לראיון.",
        "Glad to hear it. We can start the interview whenever you are ready."));
    if (/^(?:קצת לחוץ|קצת לחוצה|אני לחוץ|אני לחוצה|נרגש|נרגשת|i m nervous|a bit nervous)$/u.test(casual))
      return social(say("אפשר לקחת רגע. נתקדם בקצב שנוח לכם.", "Take your time. We'll go at a pace that feels comfortable."));
    if (/^(?:תודה|גם אני|נעים להכיר|תודה רבה|thanks|nice to meet you too)$/u.test(casual))
      return social(say("בשמחה. אני כאן " + (interviewer === "noa" ? "ומקשיבה." : "ומקשיב."),
        "You're welcome. I'm listening."));
  }
  if (/^(?:(?:אתה|את|אתם) )?שומע(?:ת|ים)? אותי$/u.test(casual) || /^can you hear me$/u.test(casual))
    return reply(say("כן, הדיבור שלכם נקלט. אפשר להמשיך בקול.", "Yes, your voice came through. You can keep speaking."));
  if (/(?:לחזור על|תחזור על|תחזרי על|לא שמעתי|repeat (?:that|the question)|say (?:that|it) again)/u.test(opening))
    return {speech:prompt,type:"repeat"};
  if (/(?:לא הבנתי|מה הכוונה|למה התכוונת|אפשר להסביר|תסבירו? את השאלה|clarify|what do you mean|i don.t understand)/u.test(opening))
    return reply(say("אפשר לענות בדוגמה אחת. תארו בקצרה מה קרה, מה עשיתם בעצמכם ומה השתנה בעקבות זה.",
      "One example is enough. Tell me what happened, what you did personally, and what changed as a result."));
  const topic = text.trim().match(/^(?:(?:אולי |אפשר |אני רוצה |אשמח |הייתי רוצה )?(?:נדבר|לדבר|להתמקד|לעבור|לספר) (?:על |ל|ב)|(?:(?:i would like|i want) to |can we |let.s |let us )?(?:focus on|talk about|discuss|switch to) )([^.!?<>]{3,65})/iu)?.[1]?.trim();
  if (topic) return {type:"redirect",speech:say("בסדר, נתמקד בנושא שהעליתם. תוכלו לתת דוגמה מהניסיון שלכם שקשורה ל" + topic + "?",
    "Sure, let's focus on that. Can you give me an example from your experience with " + topic + "?")};
  const question = clean.includes("?") ? clean.split(/[.!]/).find(part => part.includes("?"))?.trim() : opening;
  const questionStart = /^(?:(?:סליחה|רגע|רק|רציתי לשאול|שאלה|יש לי שאלה)[\s,:.]+)*(?:מה|מהם|מהן|מי|מתי|למה|מדוע|איך|איפה|האם|כמה|היכן|לאיזה|באיזו|איזה|איזו|אילו|אפשר|תוכלי|תוכל|can|could|would|should|what|who|when|where|how|why|is|are|do|does|tell me)\s/u;
  if (!question || (!questionStart.test(question) && !/\?$/.test(question))) return null;
  if (/כמה זמן.*(?:ראיון|סימולציה)|משך.*ראיון|how long.*(?:interview|practice)/u.test(question))
    return reply(preview ? say("התרגול המלא נמשך עד ארבעים דקות. אפשר לסיים בכל שלב.",
      "The full practice can run for up to forty minutes. You can finish at any point.") : say("הניסיון נמשך עד חמש דקות. אפשר לסיים קודם.",
      "The trial can run for up to five minutes. You can finish sooner."));
  if (/משכורת|שכר|כמה (?:משלמים|מרוויחים)|salary|compensation|benefits|הטבות/u.test(question))
    return reply(say("אין לי נתוני שכר מאומתים למשרה. בראיון אמיתי אפשר לשאול מה טווח השכר שהוגדר לתפקיד.",
      "I don't have verified pay information for this role. In a real interview, ask what salary range was set for it."));
  if (/מי את|מי אתה|איך קוראים|who are you|your name/u.test(question))
    return reply(say(interviewer === "amir" ? "אני אמיר, המראיין הווירטואלי שלכם." : "אני נועה, המראיינת הווירטואלית שלכם.",
      interviewer === "amir" ? "I'm Amir, your virtual interviewer." : "I'm Noa, your virtual interviewer."));
  if (role && /(?:לאיזה תפקיד|מה התפקיד שבחרתי|איזו משרה בחרתי|which role|what role did i choose)/u.test(question))
    return reply(say("בחרתם לתרגל לתפקיד " + role + ".", "You selected the " + role + " role."));
  if (organization && /(?:באיזו חברה|איזו חברה בחרתי|איזה ארגון בחרתי|which company|what company did i choose)/u.test(question))
    return reply(say("בחרתם לתרגל עבור " + organization + ".", "You selected " + organization + " for this practice interview."));
  const specific = [
    [/שעות ה?עבודה|מתי עובדים|work hours|schedule/u,/שעות|משמרות|ימים|hours|shift|schedule/iu],
    [/צוות|מנהל ישיר|team|manager/u,/צוות|מנהל|מובילים|team|manager/iu],
    [/מיקום|איפה עובדים|מרחוק|איפה המשרד|location|remote|where.*office/u,/מיקום|מרחוק|משרד|היברידי|location|remote|office|hybrid/iu],
  ].find(([intent]) => intent.test(question));
  if (specific || /תפקיד|דרישות|משרה|role|responsibilit|requirements/u.test(question)) {
    const lines = job.split(/[\n;]/).map(line => line.trim().replace(/^[-•*]\s*/,"")).filter(Boolean);
    const requirement = (specific ? lines.find(line => specific[1].test(line)) : lines[0])?.slice(0,130);
    if (requirement) return reply(say("לפי התיאור שהזנתם, אחת הדרישות היא " + requirement + ".",
      "Based on the description you entered, one requirement is " + requirement + "."));
    if (specific) return reply(say("הפרט הזה לא מופיע בתיאור המשרה שהזנתם. כדאי לברר אותו מול החברה.",
      "That detail isn't in the job description you entered. It's worth checking with the company."));
    if (role) return reply(say("בחרתם לתרגל לתפקיד " + role + ". מה ידוע לכם על תחומי האחריות?",
      "You selected the " + role + " role. What do you know about its responsibilities?"));
  }
  if (/מה שלומ|איך קוראים|מי את|מי אתה|how are you|your name|who are you/u.test(question))
    return reply(say("תודה ששאלתם. אני המראיין הווירטואלי, ואנחנו כאן כדי לתרגל יחד.",
      "Thanks for asking. I'm your virtual interviewer and we're here to practice together."));
  return reply(say("איזה פרט חשוב לכם לברר? אפשר לעצור רגע ולהתמקד בזה.",
    "Which detail would you like to explore? We can pause the interview and focus on it."));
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
