"use strict";

const coach = typeof module !== "undefined" ? require("./coaching.js") : window.interviewCoaching;

const bank = {"he":[["ספרו בקצרה על עצמכם ועל הניסיון שרלוונטי לתפקיד.","למה התפקיד הזה מעניין אתכם?","ספרו על בעיה מורכבת שפתרתם. מה עשיתם ומה הייתה התוצאה?","איך אתם מחליטים מה לעשות קודם כשיש כמה משימות דחופות?","אילו שאלות תרצו לשאול את המראיין?"],["ספרו על אי הסכמה בצוות ואיך התמודדתם איתה.","תארו טעות שלמדתם ממנה. מה שיניתם בעקבותיה?","ספרו על משימה שנדרשתם ללמוד במהירות.","תנו דוגמה למצב שבו שיניתם כיוון בעקבות משוב.","תארו הישג שאפשר למדוד. מה הייתה התרומה שלכם?"],["תארו פרויקט שבו יישמתם מיומנות רלוונטית לתפקיד.","מה הייתם בודקים לפני שתבחרו גישה לבעיה חדשה בתחום?","ספרו על החלטה מקצועית שכללה פשרה ומה שכנע אתכם לבחור בה.","איך הייתם בודקים שהתוצאה עומדת בדרישות?","מה הייתם משפרים בפרויקט מקצועי שעשיתם?"]],"en":[["Tell me about yourself and the experience most relevant to this role.","What interests you about this role?","Describe a difficult problem you solved. What did you do, and what changed?","How do you prioritize when several tasks are urgent?","What would you like to ask the interviewer?"],["Tell me about a disagreement with a teammate. How did you handle it?","Describe a mistake you learned from. What did you change afterward?","Tell me about a task you had to learn quickly.","Give an example of changing direction after feedback.","Describe a measurable achievement and the part you played."],["Describe a project where you applied a skill relevant to this role.","How would you evaluate approaches to an unfamiliar problem in this field?","Tell me about a technical trade-off and why you made it.","How would you check that your work met the requirements?","What would you improve about a past project?"]]};
const words = {"he":{"question":"שאלה","summary":"סיכום תרגול","empty":"לא נכתבה תשובה.","short":"כדאי להוסיף פרטים או דוגמה קונקרטית.","specific":"בדקו שהצגתם את הפעולה שלכם ואת התוצאה, ולא רק את הרקע.","check":"אם זה מתאים לשאלה, נסו להוסיף תוצאה שאפשר לתאר במספר או במדד.","number":"כללתם מספר. בדקו שהוא מבהיר את ההשפעה של העבודה שלכם."},"en":{"question":"Question","summary":"Practice review","empty":"No answer entered.","short":"Add more detail or a specific example.","specific":"Check that you explain what you did and what happened, as well as the context.","check":"If it fits the question, add a concrete result or measurement.","number":"You included a number. Check that it explains the impact of your work."}};

const voiceCopy = {
  he: {unsupported:"אין קול זמין בשפה הזאת. אפשר לקרוא את השאלה על המסך.", listening:"מקשיב…", unavailable:"לא ניתן לזהות דיבור כרגע. אפשר לנסות שוב או להקליד.", answered:"נענו", tips:"טיפ: תארו את המצב, הפעולה שלכם והתוצאה. תרגלו שוב את השאלה שהייתה לכם הכי קשה."},
  en: {unsupported:"No voice is available for this language. The question is on screen.", listening:"Listening…", unavailable:"Speech recognition is unavailable right now. Try again or type an answer.", answered:"Answered", tips:"Tip: describe the situation, your action and the result. Rehearse the question you found hardest."},
};

const militaryQuestions = {
  he: ["מה מושך אתכם בתפקיד, ואיזה ניסיון מהלימודים או מהחיים מכין אתכם אליו?", "ספרו על פעם שבה עבדתם בצוות תחת לחץ. מה הייתה התרומה שלכם?", "תארו מצב שבו קיבלתם אחריות ולא היה לכם ברור איך להתחיל.", "ספרו על משוב שקיבלתם ואיך השתמשתם בו.", "מה תרצו ללמוד על ההכשרה והעבודה היומיומית בתפקיד?"],
  en: ["What draws you to this role, and what experience prepares you for it?", "Describe working under pressure as part of a team. What did you contribute?", "Describe taking responsibility when the next step was unclear.", "Tell me about feedback you received and how you acted on it.", "What would you like to learn about the training and everyday responsibilities?"],
};

function makeQuestions(language, format, role, job, context = {}) {
  const military = context.kind === "military";
  const questions = [...(military ? militaryQuestions[language] : bank[language][format])];
  const organization = (context.organization || "").trim().slice(0, 140);
  if (military) {
    const details = [role.trim().slice(0, 100), organization].filter(Boolean).join(" · ");
    if (details) questions[0] += " " + details;
  }
  const requirements = [...new Set(job.split(/\r?\n|[•;]/).map(line => line.trim().replace(/^[-*]\s+/, ""))
    .filter(line => line.length >= 4).map(line => line.slice(0, 140)))].slice(0, 2);
  const cleanRole = role.trim().slice(0, 100);
  if (!military && (cleanRole || organization) && format === 0) questions[1] = language === "he"
    ? "מה מושך אתכם במשרה הזו, ואיזה ניסיון מכין אתכם אליה? " + [cleanRole,organization].filter(Boolean).join(" · ")
    : "What interests you about this opportunity, and what experience prepares you for it? " + [cleanRole,organization].filter(Boolean).join(" · ");
  requirements.forEach((requirement, index) => {
    questions[2 + index] = language === "he"
      ? "תנו דוגמה לעבודה שלכם שרלוונטית לדרישה הזאת: " + requirement
      : "Give an example from your work that relates to this requirement: " + requirement;
  });
  if (!military && context.kind === "work") {
    const prompts = coach.rolePrompts(role, job, language);
    if (prompts.length && context.expanded) questions.splice(2, 0, ...prompts);
    else if (prompts.length && requirements.length < 2) questions[2 + requirements.length] = prompts[0];
    if (requirements.length && context.expanded) questions.splice(questions.length - 1, 0,
      language === "he"
        ? "מה יהיה הצעד הראשון שלכם בתפקיד כדי להתמודד עם הדרישה הזאת, ואיך תדעו שהצלחתם? " + requirements[0]
        : "What would you do first in this role to address this requirement, and how would you measure success? " + requirements[0]);
  }
  return questions;
}

function answerNotes(answer) {
  const text = answer.trim();
  if (!text) return ["empty"];
  return [text.split(/\s+/).length < 25 ? "short" : "specific", /[0-9]/.test(text) ? "number" : "check"];
}

function followUp(language, answer, index, question = "") {
  if (!answer.trim() || index % 2 !== 0 || coach.questionKind(question) === "closing") return "";
  if (/[0-9]/.test(answer)) return language === "he"
    ? "הזכרתם מספר. איך מדדתם את התוצאה, ומה הייתה התרומה האישית שלכם?"
    : "You mentioned a number. How did you measure the result, and what was your own contribution?";
  const cues = coach.analyzeAnswer(answer,question,language);
  if (cues.action && !cues.outcome) return language === "he"
    ? "הבנתי מה עשיתם. מה השתנה בעקבות הפעולה, ואיך ידעתם שהיא הצליחה?"
    : "I heard what you did. What changed afterward, and how did you know it worked?";
  if (coach.questionKind(question) === "situational") return language === "he"
    ? "מה תבדקו לפני הצעד הראשון, ומה יגרום לכם לשנות כיוון?"
    : "What would you check before that first step, and what would make you change direction?";
  return language === "he"
    ? "תודה. תוכלו לתת דוגמה אחת ולפרט מה עשיתם בעצמכם ומה השתנה?"
    : "Thank you. Can you give one example, explain what you did personally, and describe what changed?";
}

function spokenPace(words, seconds) {
  return words >= 5 && seconds >= 5 ? Math.round(words * 60 / seconds) : null;
}

if (typeof module !== "undefined") module.exports = {makeQuestions,answerNotes,followUp,spokenPace};
if (typeof document !== "undefined") {
  const ui = words[document.documentElement.lang];
  const messages = voiceCopy[document.documentElement.lang];
  const voice = window.interviewVoice;
  const get = id => document.getElementById(id);
  const answer = get("answer");
  const question = get("question");
  const form = get("setup-form");
  const status = get("speech-status");
  const avatar = get("avatar");
  const camera = get("camera");
  const cameraStatus = get("camera-status");
  const isHebrew = document.documentElement.lang === "he";
  const phrase = (he,en) => isHebrew ? he : en;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const deviceStatus = get("device-status");
  const voiceSelect = get("interviewer-voice");
  const synth = window.speechSynthesis;
  let language, index, questions, answers, candidates, context, sessionId = 0, deadline, timer, recognition, recognitionStarted;
  let preview = false, cameraSession, inInterview = false, spokenWords = 0, listeningSeconds = 0, poseSamples = [];
  let summarizeFrames, cameraFrames = new Map();
  let audioMeter, audioSegments = [];
  let activeUtterance, mouthPulse, activeSpeechStats, responseSpeech = new Map();
  let followUpPrompts = new Set();
  let generator, modelModule, preparingModel = false, localCapture = null, localJob = null;
  const modelStatus = get("model-status");
  let advancing = false;
  let checkMic = null, sampleUtterance = null, cameraAccessTimeout;
  let neuralAudio = null, objectAudioUrl = "", audioVersion = 0;
  let automatic = false, voiceSession, motionFrame, recordAll = null, savedRecording = null;
  let interviewer = "noa";
  const conversation = import("./conversation.mjs?v=20261206-social");
  const speech = import("./speech-client.mjs");
  const reusablePlayer = new Audio();
  let lastLipMotion = -Infinity;
  const voiceCatalogs = new Map(), voiceAudio = new Map();
  let transcriptWarm;
  let previousAside = "";

  function prepareTranscript() {
    transcriptWarm ??= speech.then(({speechTask}) => speechTask("transcript","warmTranscript"))
      .catch(error => { transcriptWarm = undefined; throw error; });
    return transcriptWarm;
  }

  function loadVoiceCatalog(pack) {
    if (!voiceCatalogs.has(pack)) voiceCatalogs.set(pack,fetch(pack + ".json").then(response => {
      if (!response.ok) throw new Error("Voice catalog unavailable");
      return response.json();
    }).catch(() => { voiceCatalogs.delete(pack); return {}; }));
    return voiceCatalogs.get(pack);
  }

  function loadVoiceAudio(pack) {
    if (!voiceAudio.has(pack)) voiceAudio.set(pack,(async () => {
      const context = new AudioContext();
      try {
        const response = await fetch(pack + ".mp3");
        if (!response.ok) throw new Error("Voice recordings unavailable");
        return await context.decodeAudioData(await response.arrayBuffer());
      } finally {
        void context.close().catch(() => {});
      }
    })().catch(error => { voiceAudio.delete(pack); throw error; }));
    return voiceAudio.get(pack);
  }

  function maleVoiceFor(selectedLanguage) {
    return voice.rankVoices(synth?.getVoices() || [],selectedLanguage)
      .find(candidate => /\b(male|guy|david|daniel|james|ryan|mark|alex|tom|matan|avri|asaf|brian|arthur|aaron)\b/i.test(candidate.name));
  }

  const requestMedia = constraints => {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("media-unavailable");
    return navigator.mediaDevices.getUserMedia(constraints);
  };

  function deviceError(error, kind) {
    const name = kind === "mic" ? phrase("המיקרופון","microphone") : phrase("המצלמה","camera");
    switch (error?.name) {
      case "NotAllowedError":
      case "SecurityError":
        return phrase("הגישה אל " + name + " חסומה. פתחו את האתר ישירות ב־Chrome או Edge ואשרו גישה בהגדרות האתר.",
          "Access to the " + name + " is blocked. Open the site directly in Chrome or Edge and allow access in site settings.");
      case "NotFoundError":
        return phrase(name + " לא זוהה במכשיר. חברו או הפעילו אותו ונסו שוב.",
          "No " + name + " was found. Connect or enable it and try again.");
      case "NotReadableError":
        return phrase("לא ניתן לקרוא את " + name + ". סגרו אפליקציה אחרת שמשתמשת בו ונסו שוב.",
          "Could not read the " + name + ". Close other apps using it and try again.");
      default:
        return phrase(name + " אינו זמין כאן. נסו לפתוח את האתר ישירות בדפדפן.",
          "The " + name + " is unavailable here. Try opening the site directly in your browser.");
    }
  }

  function collectSignal(stream, context, update) {
    const analyser = context.createAnalyser();
    const source = context.createMediaStreamSource(stream);
    source.connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    const timer = setInterval(() => {
      if (context.state !== "running") return;
      analyser.getByteTimeDomainData(samples);
      update(voice.signalLevel(samples));
    },100);
    return () => { clearInterval(timer); source.disconnect(); };
  }

  function refreshVoices() {
    const current = voiceSelect.value;
    const available = voice.rankVoices(synth?.getVoices() || [],get("interview-language").value);
    voiceSelect.replaceChildren(new Option(phrase("בחירה אוטומטית","Automatic"),""));
    if (get("interview-language").value === "he") {
      voiceSelect.add(new Option(phrase("נועה · קול עברי מקומי (הורדה ראשונה כ־100MB)",
        "Noa · on-device Hebrew voice (first download about 100 MB)"),"noa-local"));
    }
    for (const candidate of available) {
      const label = candidate.name + (candidate.localService ? "" : phrase(" · מקוון"," · online"));
      voiceSelect.add(new Option(label,candidate.voiceURI));
    }
    if (available.some(candidate => candidate.voiceURI === current)) voiceSelect.value = current;
  }

  function createUtterance(text, selectedLanguage) {
    if (!synth || !window.SpeechSynthesisUtterance) return null;
    const matching = voice.rankVoices(synth.getVoices(),selectedLanguage);
    if (synth.getVoices().length && !matching.length) return null;
    const utterance = new SpeechSynthesisUtterance(voice.formatForSpeech(text));
    utterance.lang = voice.speechLocale(selectedLanguage);
    const rate = Number(get("interviewer-rate").value);
    utterance.rate = rate;
    const maleVoice = maleVoiceFor(selectedLanguage);
    const best = matching.find(candidate => candidate.voiceURI === voiceSelect.value) ||
      (interviewer === "amir" && maleVoice) || matching[0];
    if (interviewer === "amir" && !maleVoice) utterance.pitch = 0.75;
    if (best) {
      utterance.voice = best;
      utterance.lang = best.lang;
    }
    return utterance;
  }

  function stopVoicePlayback() {
    audioVersion++;
    cancelAnimationFrame(motionFrame);
    delete avatar.dataset.mouth;
    delete avatar.dataset.waveform;
    if (neuralAudio instanceof HTMLAudioElement) neuralAudio.pause();
    neuralAudio = null;
    if (objectAudioUrl) {
      URL.revokeObjectURL(objectAudioUrl);
      objectAudioUrl = "";
    }
  }

  function prefersHebrewVoice(selectedLanguage) {
    return selectedLanguage === "he" && (!voiceSelect.value || voiceSelect.value === "noa-local");
  }

  function setVoiceSource(source,rate) {
    reusablePlayer.onerror = null;
    reusablePlayer.onended = null;
    reusablePlayer.src = source;
    reusablePlayer.playbackRate = rate;
    reusablePlayer.preservesPitch = true;
    return reusablePlayer;
  }

  async function playHebrew(text, output, animate, clip = "", onDone = () => {}) {
    stopVoicePlayback();
    const version = audioVersion;
    const rate = Number(get("interviewer-rate").value);
    const done = () => {
      if (version !== audioVersion) return;
      stopVoicePlayback();
      if (animate) avatar.dataset.state = "idle";
      output.textContent = animate ? "" : phrase("ההשמעה הסתיימה.","Sample finished.");
      onDone();
    };
    output.textContent = phrase("מכין קול עברי…","Preparing Hebrew voice…");
    let deadline;
    try {
      let audio, shapeAt, speed = 1;
      const [socialBank,conversationBank] = await Promise.all([
        loadVoiceCatalog("social-he"),loadVoiceCatalog("conversation-he"),
      ]);
      const socialClip = socialBank[interviewer]?.[text];
      const packName = socialClip ? "social-he" : "conversation-he";
      const current = socialClip || conversationBank[interviewer]?.[text];
      const recorded = current || (interviewer === "amir" ? (await loadVoiceCatalog("amir-he"))[text] : null);
      if (version !== audioVersion) return;
      if (recorded) {
        const [start,duration,ipa] = recorded;
        const [{wavAudio,mouthTrack},decoded] = await Promise.all([import("./hebrew-tts.mjs"),loadVoiceAudio(current ? packName : "amir-he")]);
        if (version !== audioVersion) return;
        const pcm = decoded.getChannelData(0).subarray(Math.round(start * decoded.sampleRate),Math.round((start + duration) * decoded.sampleRate));
        objectAudioUrl = URL.createObjectURL(wavAudio(pcm,decoded.sampleRate));
        audio = setVoiceSource(objectAudioUrl,rate);
        shapeAt = mouthTrack(pcm,decoded.sampleRate,ipa);
      } else if (clip) {
        const script = {
          "voice-he-opening.mp3":"sapru bekatsara al atsmexem veal hanisajon ʃerelavanti latafkid",
          "voice-he-family.mp3":"im noax laxem leʃatef ma hovil larixuk efʃar legalg el dugma mehaavoda",
          "voice-he-sample.mp3":"ʃalom naim lehakir natxil beʃeela ktsara al hanisajon ʃelaxem",
        };
        const audioContext = new AudioContext();
        try {
          const [{wavAudio,mouthTrack},response] = await Promise.all([import("./hebrew-tts.mjs"),fetch(clip)]);
          if (!response.ok) throw new Error("Voice clip unavailable");
          const decoded = await audioContext.decodeAudioData(await response.arrayBuffer());
          if (version !== audioVersion) return;
          const pcm = decoded.getChannelData(0);
          const pitch = interviewer === "amir" ? 0.83 : 1;
          speed = 1 / pitch;
          objectAudioUrl = URL.createObjectURL(wavAudio(pcm,Math.round(decoded.sampleRate * pitch)));
          audio = setVoiceSource(objectAudioUrl,rate * speed);
          shapeAt = mouthTrack(pcm,decoded.sampleRate,script[clip]);
        } finally {
          void audioContext.close().catch(() => {});
        }
      } else {
        const [{synthesizeHebrew,wavAudio,mouthTrack},{speechTask}] = await Promise.all([import("./hebrew-tts.mjs"),speech]);
        const {pcm,sampleRate,ipa} = await Promise.race([
          speechTask("voice","voice",{text,rate}).catch(() => synthesizeHebrew(text,rate)),
          new Promise((_,reject) => { deadline = setTimeout(() => reject(new Error("Speech loading timeout")),42000); }),
        ]);
        if (version !== audioVersion) return;
        const pitchRatio = interviewer === "amir" ? 0.83 : 1;
        speed = 1 / pitchRatio;
        objectAudioUrl = URL.createObjectURL(wavAudio(pcm,Math.round(sampleRate * pitchRatio)));
        audio = setVoiceSource(objectAudioUrl,speed);
        shapeAt = mouthTrack(pcm,sampleRate,ipa);
      }
      neuralAudio = audio;
      audio.onended = done;
      audio.onerror = done;
      await audio.play();
      if (version !== audioVersion) return;
      if (animate) {
        avatar.dataset.state = "speaking";
        avatar.dataset.waveform = "true";
        const weights = {open:0,round:0,teeth:0};
        let lastFrame = performance.now();
        const frame = () => {
          if (version !== audioVersion) return;
          const now = performance.now();
          const smoothing = 1 - Math.exp(-Math.max(1,now - lastFrame) / 32);
          lastFrame = now;
          const moment = audio.currentTime / speed;
          const shape = shapeAt ? shapeAt(moment) : "open";
          const target = shape === "closed" ? 0 : (shapeAt?.strengthAt(moment) || 0.8);
          for (const layer of Object.keys(weights)) {
            weights[layer] += ((layer === shape ? target : 0) - weights[layer]) * smoothing;
            avatar.style.setProperty("--viseme-" + layer,weights[layer].toFixed(2));
          }
          if (avatar.dataset.mouth !== shape) avatar.dataset.mouth = shape;
          motionFrame = requestAnimationFrame(frame);
        };
        frame();
      }
      output.textContent = animate ? "" : phrase("משמיע דוגמה…","Playing a sample…");
    } catch {
      if (version !== audioVersion) return;
      if (animate) avatar.dataset.state = "idle";
      const fallback = createUtterance(text,"he");
      if (fallback) {
        fallback.onstart = () => { if (animate && version === audioVersion) avatar.dataset.state = "speaking"; };
        fallback.onboundary = event => { if (animate && version === audioVersion) moveAtWord(fallback.text,event.charIndex); };
        fallback.onend = done;
        fallback.onerror = () => { if (version === audioVersion) { done(); output.textContent = messages.unsupported; } };
        synth.speak(fallback);
      } else {
        done();
        output.textContent = phrase("הקול המקומי לא נטען. השאלה מופיעה על המסך.","The on-device voice did not load. Read the question on screen.");
      }
    } finally {
      clearTimeout(deadline);
    }
  }

  function sampleVoice() {
    interviewer = form.elements["interviewer-person"].value || "noa";
    const selected = get("interview-language").value;
    const text = selected === "he"
      ? "שלום, נעים להכיר. נתחיל בשאלה קצרה על הניסיון שלכם."
      : "Hello, it's nice to meet you. Let's start with a question about your experience.";
    stopVoicePlayback();
    synth?.cancel();
    if (prefersHebrewVoice(selected)) {
      sampleUtterance = null;
      void playHebrew(text,deviceStatus,false,"voice-he-sample.mp3");
      return;
    }
    const utterance = createUtterance(text,selected);
    if (!utterance) {
      deviceStatus.textContent = messages.unsupported;
      return;
    }
    synth.cancel();
    sampleUtterance = utterance;
    utterance.onstart = () => {
      if (sampleUtterance === utterance) deviceStatus.textContent = phrase("משמיע דוגמה…","Playing a sample…");
    };
    utterance.onend = () => {
      if (sampleUtterance === utterance) deviceStatus.textContent = phrase("ההשמעה הסתיימה.","Sample finished.");
    };
    utterance.onerror = event => {
      if (sampleUtterance === utterance && !["canceled","interrupted"].includes(event.error)) deviceStatus.textContent = messages.unsupported;
    };
    deviceStatus.textContent = phrase("מכין את הקול…","Preparing the voice…");
    synth.speak(utterance);
  }

  async function testMicrophone() {
    if (checkMic) {
      checkMic.abort();
      deviceStatus.textContent = phrase("בדיקת המיקרופון בוטלה.","Microphone check canceled.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      deviceStatus.textContent = phrase("בדיקת מיקרופון אינה זמינה כאן.","The microphone check is unavailable here.");
      return;
    }
    const controller = new AbortController();
    checkMic = controller;
    sampleUtterance = null;
    stopVoicePlayback();
    synth?.cancel();
    const button = get("check-mic");
    const originalLabel = button.textContent;
    button.textContent = phrase("ביטול בדיקה","Cancel check");
    get("sample-voice").disabled = true;
    let stream, context, stopSignal, timeout, permissionTimeout;
    const meter = get("mic-level");
    const finish = () => {
      stopSignal?.();
      clearTimeout(timeout);
      clearTimeout(permissionTimeout);
      stream?.getTracks().forEach(track => track.stop());
      context?.close().catch(() => {});
      if (checkMic === controller) {
        checkMic = null;
        meter.hidden = true;
        button.textContent = originalLabel;
        get("sample-voice").disabled = false;
      }
    };
    controller.signal.addEventListener("abort",finish,{once:true});
    try {
      context = new AudioContext();
      void context.resume().catch(() => {});
      deviceStatus.textContent = phrase("ממתין לגישה למיקרופון…","Waiting for microphone access…");
      permissionTimeout = setTimeout(() => {
        controller.abort();
        deviceStatus.textContent = phrase("לא התקבל אישור למיקרופון. אפשר לאשר בדפדפן ולנסות שוב.",
          "Microphone permission was not received. Allow access in your browser and try again.");
      },15000);
      stream = await requestMedia({audio:true,video:false});
      clearTimeout(permissionTimeout);
      if (controller.signal.aborted) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      let peak = 0;
      meter.hidden = false;
      meter.value = 0;
      deviceStatus.textContent = phrase("דברו עכשיו במשך ארבע שניות.","Speak now for four seconds.");
      stopSignal = collectSignal(stream,context,level => {
        peak = Math.max(peak,level);
        meter.value = level;
      });
      timeout = setTimeout(() => {
        deviceStatus.textContent = peak >= 0.012
          ? phrase("נקלט אות מהמיקרופון.","The microphone picked up sound.")
          : phrase("לא נקלט אות ברור. בדקו שהמיקרופון הנכון נבחר ונסו שוב.","No clear signal was detected. Check the selected microphone and try again.");
        finish();
      },4000);
    } catch (error) {
      if (!controller.signal.aborted) deviceStatus.textContent = deviceError(error,"mic");
      finish();
    }
  }

  function trackListening() {
    if (recognitionStarted !== undefined) {
      const duration = (performance.now() - recognitionStarted) / 1000;
      listeningSeconds += duration;
      if (activeSpeechStats) activeSpeechStats.seconds += duration;
      recognitionStarted = undefined;
      activeSpeechStats = undefined;
    }
  }

  async function meterMic(listener, prompt) {
    if (!window.AudioContext || !navigator.mediaDevices?.getUserMedia) return;
    let stream, audio;
    try {
      audio = new AudioContext();
      void audio.resume().catch(() => {});
      stream = await requestMedia({audio:true,video:false});
      if (recognition !== listener) {
        stream.getTracks().forEach(track => track.stop());
        void audio.close().catch(() => {});
        return;
      }
      const levels = [];
      audioSegments.push({prompt,levels});
      const stopSignal = collectSignal(stream,audio,level => { if (levels.length < 24000) levels.push(level); });
      audioMeter = () => {
        stopSignal();
        stream.getTracks().forEach(track => track.stop());
        audio.close().catch(() => {});
      };
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      audio?.close().catch(() => {});
    }
  }

  function stopMeter() {
    audioMeter?.();
    audioMeter = null;
  }

  function stopCamera() {
    clearTimeout(cameraAccessTimeout);
    cameraSession?.abort();
    cameraSession = null;
    lastLipMotion = -Infinity;
    camera.hidden = true;
    get("enable-camera").hidden = false;
    get("disable-camera").hidden = true;
  }

  async function startCamera() {
    if (cameraSession || (inInterview && !preview)) return;
    const controller = new AbortController();
    cameraSession = controller;
    camera.hidden = false;
    get("enable-camera").hidden = true;
    get("disable-camera").hidden = false;
    cameraStatus.textContent = phrase("מפעיל מצלמה ומודל תנוחה…","Starting camera and posture model…");
    cameraAccessTimeout = setTimeout(() => {
      if (cameraSession !== controller) return;
      stopCamera();
      cameraStatus.textContent = phrase("לא התקבל וידאו מהמצלמה. בדקו הרשאות ונסו שוב.",
        "No video was received. Check camera permission and try again.");
    },15000);
    const failed = ({previewAvailable = false, deviceEnded = false, error} = {}) => {
      if (cameraSession !== controller) return;
      if (!previewAvailable) stopCamera();
      cameraStatus.textContent = previewAvailable
        ? phrase("התצוגה פועלת, אך מודל התנוחה לא זמין. אפשר לבדוק את המסגור בעצמכם.","Camera preview works, but the posture model is unavailable. You can still check your framing.")
        : deviceEnded ? phrase("המצלמה התנתקה. אפשר להפעיל אותה מחדש.","Camera disconnected. Turn it on again to resume.")
          : deviceError(error,"camera");
    };
    try {
      const presence = await import("./presence.mjs");
      summarizeFrames = presence.summarizeFrames;
      if (controller.signal.aborted) return;
      let visibility;
      await presence.observeCamera(camera, frame => {
        if (cameraSession !== controller) return;
        if (inInterview && poseSamples.length < 10000) {
          poseSamples.push(frame);
          const prompt = questions[index];
          const frames = cameraFrames.get(prompt) || [];
          frames.push(frame);
          cameraFrames.set(prompt,frames);
        }
        if (visibility === Boolean(frame)) return;
        visibility = Boolean(frame);
        cameraStatus.textContent = frame ? phrase("המצלמה פועלת והראש והכתפיים מזוהים.","Camera is on and your head and shoulders are detected.")
          : phrase("המצלמה פועלת. מקמו את הראש והכתפיים בפריים.","Camera is on. Keep your head and both shoulders in frame.");
      }, failed, controller.signal, {open:requestMedia,onPreview:() => {
        clearTimeout(cameraAccessTimeout);
        if (cameraSession === controller) cameraStatus.textContent =
          phrase("המצלמה פועלת. מודל התנוחה נטען…","Camera is on. Loading the posture model…");
        void conversation.then(({lipMovement}) => {
          const monitor = lipMovement();
          return presence.observeLips(camera,(frame,now) => {
            lastLipMotion = monitor(frame,now);
          },controller.signal,() => automatic && avatar.dataset.state === "listening");
        }).catch(() => {});
      }});
    } catch (error) {
      failed({error});
    }
  }

  function stopMedia() {
    stopVoicePlayback();
    trackListening();
    stopMeter();
    const activeRecognition = recognition;
    recognition = null;
    activeRecognition?.abort();
    activeUtterance = null;
    clearTimeout(mouthPulse);
    window.speechSynthesis?.cancel();
    delete avatar.dataset.mouth;
    avatar.dataset.state = "idle";
    get("listen").hidden = false;
    get("stop").hidden = true;
  }

  function stopTrial() {
    sessionId++;
    inInterview = false;
    stopLocalCapture(true);
    localJob = null;
    stopArchive();
    voiceSession?.close();
    voiceSession = null;
    advancing = false;
    get("next").disabled = false;
    clearInterval(timer);
    stopMedia();
    stopCamera();
    get("setup-camera").append(get("camera-box"));
  }

  function moveAtWord(text, offset) {
    const letters = Array.from(text.slice(offset).split(/\s/)[0]);
    const shapes = letters.map(letter => /[fפv]/i.test(letter) ? "teeth"
      : /[ouוו]/i.test(letter) ? "round" : /[bmpבםמ]/i.test(letter) ? "closed" : "open");
    const start = performance.now();
    cancelAnimationFrame(motionFrame);
    const frame = now => {
      const shape = shapes[Math.floor((now - start) / 65)];
      avatar.dataset.mouth = shape || "closed";
      if (shape) motionFrame = requestAnimationFrame(frame);
    };
    motionFrame = requestAnimationFrame(frame);
  }

  function readAloud(spokenText) {
    if (localCapture || localJob) return;
    stopMedia();
    status.textContent = "";
    const run = sessionId, position = index;
    const text = typeof spokenText === "string" ? spokenText : questions[index];
    const done = () => {
      if (automatic && run === sessionId && position === index) void captureAnswer();
    };
    if (prefersHebrewVoice(language)) {
      const questionText = text;
      const clip = questionText === bank.he[0][0] ? "voice-he-opening.mp3"
        : questionText.startsWith("אם נוח לכם לשתף, מה הוביל לריחוק?") ? "voice-he-family.mp3" : "";
      void playHebrew(questionText,status,true,clip,done);
      return;
    }
    const utterance = createUtterance(text,language);
    if (!utterance) {
      status.textContent = messages.unsupported;
      done();
      return;
    }
    activeUtterance = utterance;
    utterance.onstart = () => {
      if (activeUtterance === utterance) avatar.dataset.state = "speaking";
    };
    utterance.onboundary = event => {
      if (activeUtterance !== utterance || event.name === "sentence") return;
      moveAtWord(utterance.text,event.charIndex);
    };
    utterance.onend = () => {
      if (activeUtterance !== utterance) return;
      avatar.dataset.state = "idle";
      delete avatar.dataset.mouth;
      done();
    };
    utterance.onerror = event => {
      if (activeUtterance !== utterance) return;
      avatar.dataset.state = "idle";
      delete avatar.dataset.mouth;
      if (!["canceled","interrupted"].includes(event.error)) {
        status.textContent = messages.unsupported;
        done();
      }
    };
    synth.speak(utterance);
  }

  async function openConversation() {
    const run = sessionId;
    const audio = new AudioContext();
    void audio.resume().catch(() => {});
    let stream;
    const pending = requestMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
    pending.then(result => { if (run !== sessionId || !automatic) result.getTracks().forEach(track => track.stop()); },() => {});
    try {
      stream = await bounded(pending,25000);
      if (run !== sessionId) return;
      if (!stream.getAudioTracks().some(track => track.readyState === "live")) throw new Error("missing microphone");
      const session = {stream,audio,capture:null};
      session.pcm = audio.audioWorklet?.addModule(new URL("./mic-pcm.mjs",location.href))
        .then(() => true,() => false) ?? Promise.resolve(false);
      session.close = () => {
        session.capture?.(true);
        stream.getTracks().forEach(track => track.stop());
        void audio.close().catch(() => {});
      };
      stream.getAudioTracks().forEach(track => track.addEventListener("ended",() => {
        if (session === voiceSession) useManual(deviceError(null,"mic"));
      },{once:true}));
      voiceSession = session;
      session.warming = prepareTranscript()
        .then(() => { session.transcriberReady = true; },() => {});
    } finally {
      if (voiceSession?.audio !== audio) {
        stream?.getTracks().forEach(track => track.stop());
        void audio.close().catch(() => {});
      }
    }
  }

  function updateControls() {
    get("interview").dataset.automatic = String(automatic);
    get("archive-audio").hidden = !automatic;
  }

  function useManual(message) {
    automatic = false;
    stopArchive();
    voiceSession?.close();
    voiceSession = null;
    updateControls();
    status.textContent = message;
  }

  async function captureAnswer(listeningMessage = "") {
    const session = voiceSession;
    if (!session || session.capture || !inInterview) return;
    const run = sessionId, position = index;
    const {endOfTurn,spokenCommand,trimTurn,turnSilenceMs} = await conversation;
    if (session !== voiceSession || position !== index || session.capture) return;
    try {
      const levels = [];
      const finished = endOfTurn();
      const started = performance.now();
      let voiceAt, closeCapture;
      lastLipMotion = -Infinity;
      const pcm = await session.pcm;
      if (session !== voiceSession || position !== index || session.capture) return;
      const reminder = setTimeout(() => {
        status.textContent = phrase("אני מקשיב. אפשר גם לומר ״דלג״ או ״סיימנו״.","I'm listening. You can also say “skip” or “end interview”.");
      },25000);
      session.capture = (discard = false) => {
        clearTimeout(reminder);
        session.capture = null;
        closeCapture?.(discard);
      };
      const prompt = questions[position];
      const current = () => run === sessionId && session === voiceSession && position === index;
      const retry = () => {
        if (!current()) return;
        void captureAnswer(phrase("לא שמעתי בבירור. אפשר לחזור על מה שאמרתם.","I didn't catch that. Please say it again."));
      };
      const submitAudio = async (recording,rate) => {
        if (!current()) return;
        avatar.dataset.state = "thinking";
        status.textContent = phrase("התשובה נקלטה. מתמלל ומכין שאלת המשך…","Answer captured. Transcribing and preparing the next question…");
        audioSegments.push({prompt,levels});
        try {
          const [{transcribeLocally,resampleVoice,recognizeSamples},{speechTask}] = await Promise.all([import("./local-speech.mjs"),speech]);
          const model = async (samples,locale) => {
            try {
              const copy = samples.slice();
              return await bounded(speechTask("transcript","transcribe",{samples:copy,language:locale},[copy.buffer]),
                session.transcriberReady ? 10000 : 32000);
            } catch (error) {
              if (error.message === "Operation timed out") throw error;
              return bounded(recognizeSamples(samples,locale),24000);
            }
          };
          let duration = 0;
          let text;
          if (rate) {
            const samples = resampleVoice(recording,rate);
            duration = samples.length / 16000;
            text = duration ? (await model(trimTurn(samples,turnSilenceMs),language)).text.trim() : "";
          } else {
            text = await transcribeLocally(recording,language,undefined,seconds => { duration = seconds; },model);
          }
          if (!current()) return;
          const command = spokenCommand(text);
          if (command === "finish") { review(); return; }
          if (command !== "skip" && !text) { retry(); return; }
          if (command !== "skip") {
            answer.value = text.slice(0,answer.maxLength);
            answers[position] = answer.value;
            const words = answer.value.split(/\s+/).length;
            const seconds = Math.max(1,duration - ((voiceAt || started) - started + turnSilenceMs) / 1000);
            responseSpeech.set(prompt,{words,seconds});
            spokenWords += words;
            listeningSeconds += seconds;
          }
          await nextQuestion({skip:command === "skip"});
        } catch { retry(); }
      };
      const checkLevel = level => {
        if (!session.capture) return;
        const now = performance.now();
        levels.push(level);
        if (!voiceAt && level >= 0.0055) {
          voiceAt = now;
          avatar.dataset.engaged = "true";
        }
        if (finished(level,now,lastLipMotion) || now - started > 120000) {
          session.capture?.(!voiceAt);
          if (!voiceAt) void captureAnswer();
        }
      };
      if (pcm) {
        const node = new AudioWorkletNode(session.audio,"interview-input",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});
        const source = session.audio.createMediaStreamSource(session.stream);
        const chunks = [];
        node.port.onmessage = ({data:samples}) => {
          const rms = Math.sqrt(samples.reduce((sum,sample) => sum + sample * sample,0) / samples.length);
          if (voiceAt || rms >= 0.0055) chunks.push(samples);
          else chunks.splice(0,Infinity,samples);
          checkLevel(rms);
        };
        source.connect(node).connect(session.audio.destination);
        closeCapture = discard => {
          source.disconnect();
          node.disconnect();
          node.port.close();
          if (!discard) void submitAudio(chunks,session.audio.sampleRate);
        };
      } else {
        const recorder = new MediaRecorder(session.stream);
        const chunks = [];
        let discarded = false;
        recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        recorder.onstop = () => { if (!discarded) void submitAudio(new Blob(chunks,{type:recorder.mimeType})); };
        recorder.onerror = () => { session.capture?.(true); retry(); };
        recorder.start(1000);
        const releaseSignal = collectSignal(session.stream,session.audio,checkLevel);
        closeCapture = discard => {
          discarded = discard;
          releaseSignal();
          if (recorder.state === "recording") recorder.stop();
        };
      }
      status.textContent = listeningMessage || phrase("תורכם לדבר. אמשיך אחרי שתסיימו.","Your turn. I'll continue when you finish speaking.");
      avatar.dataset.state = "listening";
      delete avatar.dataset.engaged;
    } catch {
      if (run === sessionId) useManual(phrase("לא ניתן להפעיל שיחה אוטומטית כאן.","Automatic conversation could not start here."));
    }
  }

  function stopArchive() {
    if (recordAll?.recorder.state === "recording") recordAll.recorder.stop();
    recordAll = null;
    get("archive-audio").setAttribute("aria-pressed","false");
  }

  function toggleArchive() {
    if (recordAll) { stopArchive(); return; }
    if (!voiceSession) return;
    try {
      const archive = {recorder:new MediaRecorder(voiceSession.stream),chunks:[]};
      recordAll = archive;
      archive.recorder.ondataavailable = event => { if (event.data.size) archive.chunks.push(event.data); };
      archive.recorder.onstop = () => {
        if (!archive.chunks.length || archive !== savedRecording) return;
        archive.blob = new Blob(archive.chunks,{type:archive.recorder.mimeType});
        archive.chunks = [];
        get("download-recording").hidden = false;
      };
      savedRecording = archive;
      archive.recorder.start(1000);
      get("archive-audio").setAttribute("aria-pressed","true");
    } catch {
      status.textContent = phrase("שמירת הקלטה אינה זמינה בדפדפן הזה.","Saving a recording is unavailable in this browser.");
    }
  }

  function listen() {
    if (localCapture || localJob) return;
    stopMedia();
    if (!Recognition) {
      status.textContent = messages.unavailable;
      return;
    }
    const listener = new Recognition();
    const questionIndex = index;
    const prompt = questions[index];
    const stats = responseSpeech.get(prompt) || {words:0,seconds:0};
    responseSpeech.set(prompt,stats);
    recognition = listener;
    listener.lang = voice.speechLocale(language);
    listener.continuous = true;
    listener.interimResults = false;
    listener.onresult = event => {
      if (recognition !== listener || index !== questionIndex) return;
      const spoken = voice.appendSpeech("",event.results,event.resultIndex,10000);
      if (spoken) {
        const count = spoken.split(/\s+/).length;
        spokenWords += count;
        stats.words += count;
      }
      answer.value = voice.appendSpeech(answer.value, event.results, event.resultIndex, answer.maxLength);
      answers[index] = answer.value;
    };
    listener.onstart = () => {
      if (recognition !== listener) return;
      recognitionStarted = performance.now();
      activeSpeechStats = stats;
      avatar.dataset.state = "listening";
      status.textContent = messages.listening;
    };
    listener.onerror = event => {
      if (recognition !== listener) return;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        status.textContent = phrase("הדפדפן חסם את התמלול. אפשר לבדוק הרשאת מיקרופון או להקליד.",
          "The browser blocked transcription. Check microphone permission or type your answer.");
      } else if (event.error === "no-speech") {
        status.textContent = phrase("לא זוהה דיבור. התקרבו למיקרופון ונסו שוב.","No speech was detected. Move closer to the microphone and try again.");
      } else status.textContent = messages.unavailable;
    };
    listener.onend = () => {
      if (recognition !== listener) return;
      trackListening();
      stopMeter();
      recognition = null;
      avatar.dataset.state = "thinking";
      get("listen").hidden = false;
      get("stop").hidden = true;
      if (status.textContent === messages.listening) status.textContent = "";
    };
    try {
      listener.start();
      void meterMic(listener,prompt);
      get("listen").hidden = true;
      get("stop").hidden = false;
    } catch {
      stopMedia();
      status.textContent = messages.unavailable;
    }
  }

  function stopLocalCapture(discard = false) {
    const capture = localCapture;
    if (!capture) return;
    localCapture = null;
    clearTimeout(capture.timeout);
    capture.discard = discard;
    capture.stopSignal?.();
    capture.audio?.close().catch(() => {});
    if (capture.recorder?.state === "recording") {
      if (!discard) localJob = capture;
      capture.recorder.stop();
    } else capture.stream?.getTracks().forEach(track => track.stop());
    get("listen").hidden = false;
    get("stop").hidden = true;
    get("local-listen").disabled = false;
    avatar.dataset.state = "thinking";
  }

  async function recordLocally() {
    if (localCapture || localJob) return;
    if (!window.MediaRecorder) {
      status.textContent = phrase("הקלטה מקומית אינה זמינה בדפדפן הזה.","Local recording is unavailable in this browser.");
      return;
    }
    stopMedia();
    const capture = {run:sessionId,position:index,prompt:questions[index],chunks:[]};
    localCapture = capture;
    get("local-listen").disabled = true;
    get("stop").hidden = false;
    get("listen").hidden = true;
    status.textContent = phrase("ממתין לגישה למיקרופון…","Waiting for microphone access…");
    capture.timeout = setTimeout(() => {
      if (localCapture === capture) {
        stopLocalCapture(true);
        status.textContent = phrase("לא התקבל אישור למיקרופון.","Microphone permission was not received.");
      }
    },15000);
    try {
      if (window.AudioContext) {
        capture.audio = new AudioContext();
        void capture.audio.resume().catch(() => {});
      }
      capture.stream = await requestMedia({audio:true,video:false});
      clearTimeout(capture.timeout);
      if (localCapture !== capture) {
        capture.stream.getTracks().forEach(track => track.stop());
        return;
      }
      const recorder = new MediaRecorder(capture.stream);
      capture.recorder = recorder;
      recorder.ondataavailable = event => { if (event.data.size) capture.chunks.push(event.data); };
      recorder.onstop = () => {
        capture.stream.getTracks().forEach(track => track.stop());
        if (capture.discard || !capture.chunks.length || sessionId !== capture.run) {
          if (localJob === capture) localJob = null;
          return;
        }
        status.textContent = phrase("מתמלל במכשיר. בפעם הראשונה המודל יורד…","Transcribing on this device. The model downloads on first use…");
        const task = (async () => {
          try {
            const {transcribeLocally} = await import("./local-speech.mjs");
            const blob = new Blob(capture.chunks,{type:recorder.mimeType});
            const text = await bounded(transcribeLocally(blob,language,undefined,duration => { capture.duration = duration; }),90000);
            if (sessionId !== capture.run || index !== capture.position) return;
            if (text) {
              const count = text.split(/\s+/).length;
              const seconds = capture.duration || 0;
              const stats = responseSpeech.get(capture.prompt) || {words:0,seconds:0};
              stats.words += count;
              stats.seconds += seconds;
              responseSpeech.set(capture.prompt,stats);
              spokenWords += count;
              listeningSeconds += seconds;
            }
            answers[index] = [answer.value.trim(),text].filter(Boolean).join(" ").slice(0,answer.maxLength);
            answer.value = answers[index];
            status.textContent = text ? phrase("התמלול נוסף לתשובה. בדקו שמות ופרטים לפני שממשיכים.","Transcript added. Check names and details before continuing.")
              : phrase("לא נמצא דיבור ברור בהקלטה.","No clear speech was found in the recording.");
          } catch {
            if (sessionId === capture.run) status.textContent = phrase(
              "התמלול המקומי לא הסתיים. אפשר להשתמש במיקרופון של הדפדפן או להקליד.",
              "Local transcription did not finish. Use browser dictation or type your answer.");
          }
        })();
        localJob = task;
        task.finally(() => { if (localJob === task) localJob = null; });
      };
      capture.timeout = setTimeout(() => { if (localCapture === capture) stopLocalCapture(); },90000);
      recorder.start(1000);
      if (capture.audio) {
        const levels = [];
        audioSegments.push({prompt:capture.prompt,levels});
        capture.stopSignal = collectSignal(capture.stream,capture.audio,level => levels.push(level));
      }
      avatar.dataset.state = "listening";
      status.textContent = phrase("מקליט לתמלול מקומי. לחצו עצירה כשתסיימו.","Recording for local transcription. Select Stop when finished.");
    } catch (error) {
      if (localCapture === capture) {
        stopLocalCapture(true);
        status.textContent = deviceError(error,"mic");
      }
    }
  }

  function updateClock() {
    if (!voice.secondsRemaining(deadline, Date.now())) review();
  }

  function show(id) {
    for (const panel of ["setup","interview","review"]) get(panel).hidden = panel !== id;
  }

  async function bounded(operation, milliseconds) {
    let limit;
    try {
      return await Promise.race([operation,new Promise((_,reject) => {
        limit = setTimeout(() => reject(new Error("Operation timed out")),milliseconds);
      })]);
    } finally {
      clearTimeout(limit);
    }
  }

  function renderQuestion() {
    stopMedia();
    get("conversation-reply").hidden = true;
    question.textContent = questions[index];
    question.lang = language;
    question.dir = language === "he" ? "rtl" : "ltr";
    answer.lang = language;
    answer.value = answers[index];
    get("progress").textContent = ui.question + " " + (index + 1);
    get("previous").disabled = index === 0;
    get("next").hidden = index >= (preview ? 14 : 4);
    show("interview");
    question.focus({preventScroll:true});
    if (index === 0) get("interview").scrollIntoView({block:"start",behavior:"instant"});
    readAloud();
  }

  function responseFeedback(prompt, response) {
    const data = coach.analyzeAnswer(response,prompt,language);
    const kind = coach.questionKind(prompt);
    const feedback = [phrase("אורך התשובה: " + data.wordCount + " מילים.","Answer length: " + data.wordCount + " words.")];
    if (!response.trim()) feedback[0] = ui.empty;
    else if (kind === "behavioral") {
      if (data.context && data.action && data.outcome) feedback.push(phrase(
        "בתשובה יש סימנים לרקע, לפעולה אישית ולתוצאה. בדקו שהתוצאה קשורה ישירות לשאלה.",
        "The answer includes cues for context, personal action and outcome. Check that the result directly addresses the question."));
      else {
        const missing = [];
        if (!data.context) missing.push(phrase("משפט רקע קצר","one sentence of context"));
        if (!data.action) missing.push(phrase("פעולה שאתם ביצעתם","an action you personally took"));
        if (!data.outcome) missing.push(phrase("מה השתנה או מה למדתם","what changed or what you learned"));
        feedback.push(phrase("בתרגול הבא הוסיפו: ","On your next attempt, add: ") + missing.join(", ") + ".");
      }
    } else if (kind === "situational") {
      feedback.push(phrase("תרגלו תשובה בסדר הזה: מה תבדקו קודם, מה תעשו, ולפי מה תדעו שהפתרון עובד.",
        "Practice this sequence: what you would check first, what you would do, and how you would tell if it worked."));
    } else if (kind === "closing") {
      feedback.push(phrase("שאלו על מדד הצלחה בתפקיד או על אתגר שהצוות פותר עכשיו.",
        "Ask about a measure of success in the role or a challenge the team is solving now."));
    } else {
      feedback.push(phrase("פתחו במשפט ישיר על ההתאמה לתפקיד, הוסיפו דוגמה וחברו אותה לצורך של הצוות.",
        "Open with one direct sentence about your fit, add an example, and connect it to a team need."));
    }
    if (data.requirementHits.length) feedback.push(phrase("מילים מהדרישה שהופיעו בתשובה: ","Requirement terms included: ") +
      data.requirementHits.join(", ") + ".");
    if (data.fillers) feedback.push(phrase("זוהו " + data.fillers + " ביטויי מילוי בטקסט. אפשר לתרגל עצירה קצרה במקומם.",
      data.fillers + " possible filler expressions appeared in the text. Try replacing them with a short pause."));
    const speech = responseSpeech.get(prompt);
    const pace = speech && spokenPace(speech.words,speech.seconds);
    if (pace) feedback.push(phrase("קצב משוער במיקרופון: " + pace + " מילים לדקה.","Estimated microphone pace: " + pace + " words per minute."));
    const segments = audioSegments.filter(segment => segment.prompt === prompt)
      .map(segment => voice.summarizeSignal(segment.levels)).filter(Boolean);
    if (segments.length) {
      const gaps = segments.reduce((count,segment) => count + segment.gaps,0);
      feedback.push(phrase("קטעים שקטים בין קטעים חזקים יותר: " + gaps + ".","Quiet gaps between louder sections: " + gaps + "."));
    }
    const framing = summarizeFrames?.(cameraFrames.get(prompt) || []);
    if (framing?.count >= 5) feedback.push(phrase(
      "בזמן השאלה, הראש והכתפיים היו בפריים ב־" + framing.visible + "% מהדגימות, וממורכזים ב־" + framing.centered + "% מהדגימות התקינות.",
      "During this question, head and shoulders were detected in " + framing.visible + "% of sampled frames and centered in " + framing.centered + "% of usable frames."));
    return feedback;
  }

  function fillList(id, entries) {
    const list = get(id);
    list.replaceChildren();
    entries.forEach(entry => {
      const item = document.createElement("li");
      item.textContent = entry;
      list.append(item);
    });
  }

  function review() {
    stopTrial();
    get("review-totals").textContent = messages.answered + " " +
      answers.filter(value => value.trim()).length + " / " + questions.length + ". " + messages.tips;
    const pace = spokenPace(spokenWords,listeningSeconds);
    const observations = [];
    const actions = [];
    const behavioral = questions.findIndex((prompt,i) => {
      if (!answers[i].trim() || coach.questionKind(prompt) !== "behavioral") return false;
      const cues = coach.analyzeAnswer(answers[i],prompt,language);
      return !cues.action || !cues.outcome;
    });
    if (behavioral >= 0) actions.push(phrase(
      "חזרו לשאלה " + (behavioral + 1) + " והוסיפו פעולה אחת שעשיתם ותוצאה שאפשר לתאר.",
      "Revisit question " + (behavioral + 1) + " and add one action you took and an observable result."));
    else if (answers.some(value => value.trim())) actions.push(phrase(
      "בחרו תשובה אחת ותרגלו פתיחה ישירה שמחברת את הדוגמה לדרישה במשרה.",
      "Choose one answer and rehearse a direct opening that links your example to a job requirement."));
    else actions.push(phrase("ענו על שאלה אחת בקול ובדקו את התמלול לפני ההמשך.","Answer one question aloud and check your transcript before continuing."));
    observations.push(pace === null
      ? phrase("קול: אין מספיק דיבור מתומלל כדי להעריך קצב.","Voice: there is not enough transcribed speech to estimate pace.")
      : phrase("קול: כ־" + pace + " מילים לדקה בזמן שהמיקרופון הקשיב, כולל הפסקות. נסו לענות פעם נוספת בקצב שנוח לכם.",
        "Voice: about " + pace + " words per microphone minute, including pauses. Try the answer again at a comfortable pace."));
    const measured = audioSegments.map(segment => voice.summarizeSignal(segment.levels)).filter(Boolean);
    if (measured.length) {
      const total = measure => measured.reduce((count,segment) => count + segment[measure],0);
      const seconds = Math.round(total("seconds"));
      const audible = Math.round(100 * total("signalSeconds") / total("seconds"));
      const gaps = total("gaps");
      observations.push(phrase("אות המיקרופון: " + seconds + " שניות שנמדדו, " + audible + "% מעל סף השקט ו־" + gaps + " הפסקות פנימיות של כשנייה ומעלה. רעשי רקע משפיעים על המדידה.",
        "Microphone signal: " + seconds + " measured seconds, " + audible + "% above the quiet threshold and " + gaps + " gaps of about a second or longer between audible sections. Background noise affects the measurement."));
      if (gaps >= 2) actions.push(phrase("נסו לחזור על התשובה עם עצירה קצרה בסוף כל רעיון ולבדוק אם קל יותר לעקוב.",
        "Rehearse the answer with a brief pause between ideas and see whether it is easier to follow."));
    } else {
      observations.push(phrase("אות המיקרופון: צריך לפחות שלוש שניות של דגימות עם אות מספיק ברור.","Microphone signal: at least three seconds of samples with a usable signal are needed."));
    }
    const framing = summarizeFrames?.(poseSamples);
    if (framing?.count >= 5) {
      observations.push(phrase("מצלמה: הראש והכתפיים זוהו ב־" + framing.visible + "% מ־" + poseSamples.length + " הדגימות. בדגימות התקינות, הראש והכתפיים היו במרכז ב־" + framing.centered + "% והכתפיים נראו מאוזנות ב־" + framing.level + "%.",
        "Camera: head and shoulders were detected in " + framing.visible + "% of " + poseSamples.length + " sampled frames. Of usable frames, " + framing.centered + "% were centered and shoulders appeared level in " + framing.level + "%."));
      if (Math.min(framing.visible,framing.centered,framing.level) < 75) actions.push(phrase(
        "כוונו את המצלמה לגובה העיניים ובדקו בתצוגה ששתי הכתפיים נשארות בפריים.",
        "Set the camera near eye level and use the preview to check that both shoulders stay in frame."));
    } else if (preview) {
      observations.push(phrase("מצלמה: לא נאספו מספיק דגימות תקינות לניתוח ישיבה.","Camera: too few usable frames for posture feedback."));
    }
    fillList("review-actions", actions);
    fillList("delivery-review", observations);
    const list = get("review-list");
    list.replaceChildren();
    questions.forEach((prompt, i) => {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = prompt;
      title.lang = language;
      title.dir = language === "he" ? "rtl" : "ltr";
      title.className = "review-question";
      item.append(title);
      if (answers[i].trim()) {
        const response = document.createElement("p");
        response.textContent = answers[i];
        response.dir = "auto";
        response.className = "response";
        item.append(response);
      }
      for (const note of responseFeedback(prompt,answers[i])) {
        const feedback = document.createElement("p");
        feedback.textContent = note;
        feedback.className = "fine";
        item.append(feedback);
      }
      list.append(item);
    });
    show("review");
    get("review-title").focus();
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    sampleUtterance = null;
    checkMic?.abort();
    language = get("interview-language").value;
    automatic = get("conversation-mode").value === "automatic";
    interviewer = form.elements["interviewer-person"].value || "noa";
    avatar.dataset.person = interviewer;
    avatar.dataset.reaction = "neutral";
    avatar.querySelector("figcaption").textContent = interviewer === "amir"
      ? phrase("אמיר · מראיין וירטואלי","Amir · virtual interviewer") : phrase("נועה · מראיינת וירטואלית","Noa · virtual interviewer");
    savedRecording = null;
    get("download-recording").hidden = true;
    updateControls();
    const kind = get("application").value;
    preview = get("practice-mode").value === "preview";
    inInterview = true;
    const role = get("role").value;
    const job = get("job").value;
    const organization = get(kind === "military" ? "purpose" : "company").value;
    context = Object.freeze({kind,role,job,organization});
    previousAside = "";
    const activeRole = get("active-role");
    activeRole.textContent = [role,organization].filter(Boolean).join(" · ");
    activeRole.hidden = !activeRole.textContent;
    const run = ++sessionId;
    candidates = makeQuestions(language, Number(get("format").value), role, job,
      {kind, expanded:preview, organization:get(kind === "military" ? "purpose" : "company").value});
    if (preview) {
      const extra = bank[language][kind === "military" ? 1 : (Number(get("format").value) + 1) % 3];
      candidates.push(...extra.filter(prompt => !candidates.includes(prompt)));
    }
    const introduction = candidates.shift();
    questions = [introduction];
    followUpPrompts = new Set();
    spokenWords = 0;
    listeningSeconds = 0;
    audioSegments = [];
    responseSpeech = new Map();
    poseSamples = [];
    cameraFrames = new Map();
    if (preview) get("interview-camera").append(get("camera-box"));
    else stopCamera();
    if (!cameraSession) cameraStatus.textContent = "";
    answers = [""];
    index = 0;
    if (automatic) {
      void prepareTranscript().catch(() => {});
      if (prefersHebrewVoice(language)) {
        void loadVoiceCatalog("social-he");
        void loadVoiceAudio("social-he").catch(() => {});
        void speech.then(({speechTask}) => speechTask("voice","warmVoice")).catch(() => {});
      }
      question.textContent = phrase("פותח את חדר הראיון","Opening the interview room");
      get("progress").textContent = "";
      status.textContent = phrase("ממתין לאישור המיקרופון מהדפדפן…","Waiting for browser microphone permission…");
      show("interview");
      get("archive-audio").disabled = true;
      try {
        await openConversation();
      } catch (error) {
        if (run === sessionId) useManual(deviceError(error,"mic"));
      }
      if (run !== sessionId) return;
      get("archive-audio").disabled = false;
    }
    if (preview && automatic && !cameraSession) void startCamera();
    deadline = Date.now() + (preview ? 2400000 : 300000);
    clearInterval(timer);
    timer = setInterval(updateClock, 250);
    updateClock();
    renderQuestion();
    if (preview && camera.srcObject) void camera.play().catch(() => {});
  });
  answer.addEventListener("input", () => { answers[index] = answer.value; });
  get("previous").addEventListener("click", () => {
    if (advancing || index === 0 || localCapture || localJob) return;
    index--;
    renderQuestion();
  });
  async function finishListening() {
    const active = recognition;
    if (!active) return;
    await new Promise(resolve => {
      const timeout = setTimeout(resolve,650);
      active.addEventListener("end",() => { clearTimeout(timeout); resolve(); },{once:true});
      try { active.stop(); } catch { clearTimeout(timeout); resolve(); }
    });
    stopMedia();
  }
  async function nextQuestion({skip = false} = {}) {
    if (advancing) return;
    if (localCapture || localJob) {
      status.textContent = phrase("עצרו את ההקלטה והמתינו לתמלול לפני המעבר.","Stop recording and wait for transcription before continuing.");
      return;
    }
    const run = sessionId;
    advancing = true;
    get("next").disabled = true;
    try {
      await finishListening();
      if (run !== sessionId) return;
      const {candidateReply,reactionFor} = await conversation;
      if (run !== sessionId) return;
      const aside = skip ? null : candidateReply(answers[index],{...context,language,preview,interviewer,previous:previousAside,prompt:questions[index]});
      if (aside) {
        previousAside = aside.type;
        const speech = responseSpeech.get(questions[index]);
        if (speech) {
          spokenWords -= speech.words;
          listeningSeconds -= speech.seconds;
          responseSpeech.delete(questions[index]);
        }
        answers[index] = "";
        answer.value = "";
        avatar.dataset.reaction = "attentive";
        if (aside.type === "redirect") {
          questions[index] = aside.speech;
          renderQuestion();
        } else if (aside.type === "repeat") {
          get("conversation-reply").hidden = true;
          readAloud();
        } else {
          const reply = get("conversation-reply");
          reply.textContent = aside.speech;
          reply.lang = language;
          reply.hidden = false;
          readAloud(aside.speech);
        }
        return;
      }
      if (automatic && !skip && !answers[index].trim()) {
        void captureAnswer();
        return;
      }
      previousAside = "";
      if (index + 1 < questions.length) {
        index++;
        renderQuestion();
        return;
      }
      const history = questions.map((question,position) => ({
        question,answer:answers[position],followup:followUpPrompts.has(question),
      }));
      const options = {language,history,candidates,limit:preview ? 15 : 5,...context};
      const fallback = coach.conversationQuestion(options);
      if (!fallback) { review(); return; }
      let prompt = fallback;
      const nextIsFollowUp = !candidates.includes(fallback);
      avatar.dataset.reaction = reactionFor(answers[index],nextIsFollowUp);
      if (generator && nextIsFollowUp && !/ריחוק|led to the distance/.test(fallback)) {
        avatar.dataset.state = "thinking";
        modelStatus.textContent = phrase("מכין שאלת המשך…","Drafting a follow-up…");
        try {
          prompt = await bounded(modelModule.generateQuestion(generator,options),4200) || fallback;
        } catch {
          prompt = fallback;
        }
        if (run !== sessionId) return;
        modelStatus.textContent = "";
      }
      if (nextIsFollowUp) followUpPrompts.add(prompt);
      questions.push(prompt);
      answers.push("");
      index++;
      renderQuestion();
    } finally {
      if (run === sessionId) {
        advancing = false;
        get("next").disabled = false;
      }
    }
  }
  async function enableModel() {
    if (preparingModel || generator) return;
    preparingModel = true;
    get("enable-interview-model").disabled = true;
    modelStatus.textContent = phrase("מוריד ומכין מודל מקומי. אפשר להמשיך בינתיים.","Downloading and preparing the local model. You can continue meanwhile.");
    try {
      modelModule = await import("./dialogue.mjs");
      generator = await bounded(modelModule.prepareInterviewer((file,percent) => {
        if (preparingModel && file.endsWith(".onnx_data")) modelStatus.textContent =
          phrase("הורדת מודל השיחה: ","Downloading conversation model: ") + percent + "%";
      }),180000);
      modelStatus.textContent = phrase("מודל השיחה המקומי מוכן.","Local conversation model is ready.");
    } catch {
      modelStatus.textContent = phrase("טעינת מודל ה־AI נכשלה. השאלות המותאמות המובנות עדיין פועלות.","The AI model could not load. Built-in adaptive questions still work.");
      get("enable-interview-model").disabled = false;
    } finally {
      preparingModel = false;
    }
  }
  get("next").addEventListener("click",nextQuestion);
  get("archive-audio").addEventListener("click",toggleArchive);
  get("enable-interview-model").addEventListener("click",enableModel);
  get("finish").addEventListener("click", async () => {
    if (advancing) return;
    if (localCapture || localJob) {
      status.textContent = phrase("עצרו את ההקלטה והמתינו לתמלול לפני פתיחת הדוח.","Stop recording and wait for transcription before opening the report.");
      return;
    }
    const run = sessionId;
    await finishListening();
    if (run === sessionId) review();
  });
  get("speak").addEventListener("click", readAloud);
  get("listen").addEventListener("click", listen);
  get("local-listen").addEventListener("click",recordLocally);
  get("enable-camera").addEventListener("click", startCamera);
  get("disable-camera").addEventListener("click", () => { stopCamera(); cameraStatus.textContent = ""; });
  get("stop").addEventListener("click", () => {
    if (localCapture) {
      stopLocalCapture();
      return;
    }
    recognition?.stop();
    status.textContent = "";
  });
  function updateApplication() {
    const military = get("application").value === "military";
    get("company-field").hidden = military;
    get("format").disabled = military;
    get("reason-field").hidden = !military;
    get("military-note").hidden = !military;
  }
  get("application").addEventListener("change", updateApplication);
  get("interview-language").addEventListener("change",refreshVoices);
  get("sample-voice").addEventListener("click",sampleVoice);
  form.addEventListener("change",event => {
    if (event.target.name === "interviewer-person" && get("conversation-mode").value === "automatic") {
      void prepareTranscript().catch(() => {});
      void loadVoiceCatalog("conversation-he");
      void loadVoiceAudio("conversation-he").catch(() => {});
      void loadVoiceCatalog("social-he");
      void loadVoiceAudio("social-he").catch(() => {});
      if (event.target.value === "amir") {
        void loadVoiceCatalog("amir-he");
        void loadVoiceAudio("amir-he").catch(() => {});
      }
      if (get("interview-language").value === "he") {
        void speech.then(({speechTask}) => speechTask("voice","warmVoice")).catch(() => {});
      }
    }
  });
  get("check-mic").addEventListener("click",testMicrophone);
  synth?.addEventListener("voiceschanged",refreshVoices);
  refreshVoices();
  updateApplication();
  get("edit").addEventListener("click", () => { stopTrial(); show("setup"); get("interview-language").focus(); });
  window.addEventListener("pagehide", () => { checkMic?.abort(); stopTrial(); });
  get("restart").addEventListener("click", () => {
    questions = [];
    answers = [];
    answer.value = "";
    get("review-list").replaceChildren();
    form.reset();
    refreshVoices();
    updateApplication();
    show("setup");
    get("interview-language").focus();
  });
  function downloadFile(blob,name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  get("download-recording").addEventListener("click", () => {
    const blob = savedRecording?.blob;
    if (blob) downloadFile(blob,"interview-microphone." + (blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm"));
  });
  get("download").addEventListener("click", async () => {
    const {wordReport} = await import("./word-report.mjs");
    const list = id => Array.from(get(id).children,item => ({text:item.textContent}));
    const sections = questions.flatMap((prompt,i) => [{text:(i + 1) + ". " + prompt,level:2},
      {text:answers[i]},...responseFeedback(prompt,answers[i]).map(text => ({text}))]);
    const paragraphs = [
      {text:ui.summary,level:1},
      {text:get("review-totals").textContent},
      {text:phrase("מה לתרגל שוב","What to practice next"),level:2},...list("review-actions"),
      {text:phrase("קול ומצלמה","Voice and camera"),level:2},...list("delivery-review"),
      ...sections,
    ];
    downloadFile(wordReport(paragraphs,{rtl:isHebrew}),"interview-review.docx");
  });
}
