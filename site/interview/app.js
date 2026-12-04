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
  let preview = false, cameraSession, spokenWords = 0, listeningSeconds = 0, poseSamples = [];
  let audioMeter, audioSegments = [];
  let activeUtterance, mouthPulse, activeSpeechStats, responseSpeech = new Map();
  let followUpPrompts = new Set();
  let generator, modelModule, preparingModel = false, localCapture = null, localJob = null;
  const modelStatus = get("model-status");
  let advancing = false;
  let checkMic = null, sampleUtterance = null, cameraAccessTimeout;
  let neuralAudio = null, objectAudioUrl = "", audioVersion = 0;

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
    const best = matching.find(candidate => candidate.voiceURI === voiceSelect.value) || matching[0];
    if (best) {
      utterance.voice = best;
      utterance.lang = best.lang;
    }
    return utterance;
  }

  function stopVoicePlayback() {
    audioVersion++;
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

  async function playHebrew(text, output, animate, clip = "") {
    stopVoicePlayback();
    const version = audioVersion;
    const rate = Number(get("interviewer-rate").value);
    const done = () => {
      if (version !== audioVersion) return;
      stopVoicePlayback();
      if (animate) avatar.dataset.state = "idle";
      output.textContent = animate ? "" : phrase("ההשמעה הסתיימה.","Sample finished.");
    };
    output.textContent = phrase("מכין קול עברי…","Preparing Hebrew voice…");
    let deadline;
    try {
      let audio;
      if (clip) {
        audio = new Audio(clip);
        audio.playbackRate = rate;
      } else {
        const {synthesizeHebrew,wavAudio} = await import("./hebrew-tts.mjs");
        const {pcm,sampleRate} = await Promise.race([
          synthesizeHebrew(text,rate),
          new Promise((_,reject) => { deadline = setTimeout(() => reject(new Error("Speech loading timeout")),75000); }),
        ]);
        if (version !== audioVersion) return;
        objectAudioUrl = URL.createObjectURL(wavAudio(pcm,sampleRate));
        audio = new Audio(objectAudioUrl);
      }
      neuralAudio = audio;
      audio.onended = done;
      await audio.play();
      if (version !== audioVersion) return;
      if (animate) avatar.dataset.state = "speaking";
      output.textContent = animate ? "" : phrase("משמיע דוגמה…","Playing a sample…");
    } catch {
      if (version !== audioVersion) return;
      if (animate) avatar.dataset.state = "idle";
      const fallback = createUtterance(text,"he");
      if (fallback) {
        fallback.onstart = () => { if (animate && version === audioVersion) avatar.dataset.state = "speaking"; };
        fallback.onend = done;
        fallback.onerror = () => { if (version === audioVersion) output.textContent = messages.unsupported; };
        synth.speak(fallback);
      } else output.textContent = phrase("הקול המקומי לא נטען. אפשר לנסות להשמיע שוב או לקרוא את השאלה.",
        "The local voice could not load. Try playing again or read the question.");
    } finally {
      clearTimeout(deadline);
    }
  }

  function sampleVoice() {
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
    let stream, context, interval, timeout, permissionTimeout;
    const finish = () => {
      clearInterval(interval);
      clearTimeout(timeout);
      clearTimeout(permissionTimeout);
      stream?.getTracks().forEach(track => track.stop());
      context?.close().catch(() => {});
      if (checkMic === controller) {
        checkMic = null;
        button.textContent = originalLabel;
        get("sample-voice").disabled = false;
      }
    };
    controller.signal.addEventListener("abort",finish,{once:true});
    try {
      deviceStatus.textContent = phrase("ממתין לגישה למיקרופון…","Waiting for microphone access…");
      permissionTimeout = setTimeout(() => {
        controller.abort();
        deviceStatus.textContent = phrase("לא התקבל אישור למיקרופון. אפשר לאשר בדפדפן ולנסות שוב.",
          "Microphone permission was not received. Allow access in your browser and try again.");
      },15000);
      stream = await navigator.mediaDevices.getUserMedia({audio:true,video:false});
      clearTimeout(permissionTimeout);
      if (controller.signal.aborted) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      context = new AudioContext();
      await context.resume();
      if (controller.signal.aborted) return;
      const analyser = context.createAnalyser();
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      let peak = 0;
      deviceStatus.textContent = phrase("דברו עכשיו במשך ארבע שניות.","Speak now for four seconds.");
      interval = setInterval(() => {
        analyser.getByteTimeDomainData(samples);
        peak = Math.max(peak,voice.signalLevel(samples));
      },80);
      timeout = setTimeout(() => {
        deviceStatus.textContent = peak >= 0.012
          ? phrase("נקלט אות מהמיקרופון.","The microphone picked up sound.")
          : phrase("לא נקלט אות ברור. בדקו שהמיקרופון הנכון נבחר ונסו שוב.","No clear signal was detected. Check the selected microphone and try again.");
        finish();
      },4000);
    } catch {
      if (!controller.signal.aborted) deviceStatus.textContent = phrase(
        "הגישה למיקרופון לא הצליחה. בדקו הרשאות והגדרות קלט.","Microphone access failed. Check permissions and input settings.");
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
      stream = await navigator.mediaDevices.getUserMedia({audio:true,video:false});
      if (recognition !== listener) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      audio = new AudioContext();
      const analyser = audio.createAnalyser();
      audio.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      const levels = [];
      audioSegments.push({prompt,levels});
      const tick = setInterval(() => {
        if (audio.state !== "running" || levels.length >= 24000) return;
        analyser.getByteTimeDomainData(samples);
        levels.push(voice.signalLevel(samples));
      },100);
      audioMeter = () => {
        clearInterval(tick);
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
    camera.hidden = true;
    get("enable-camera").hidden = false;
    get("disable-camera").hidden = true;
  }

  async function startCamera() {
    if (!preview || cameraSession) return;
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
    const failed = ({previewAvailable = false} = {}) => {
      if (cameraSession !== controller) return;
      if (!previewAvailable) stopCamera();
      cameraStatus.textContent = previewAvailable
        ? phrase("התצוגה פועלת, אך מודל התנוחה לא זמין. אפשר לבדוק את המסגור בעצמכם.","Camera preview works, but the posture model is unavailable. You can still check your framing.")
        : phrase("המצלמה אינה זמינה. בדקו הרשאות או המשיכו בלי מצלמה.","Camera access is unavailable. Check permissions or continue without video.");
    };
    try {
      const {observeCamera} = await import("./presence.mjs");
      if (controller.signal.aborted) return;
      const active = await observeCamera(camera, frame => {
        if (cameraSession !== controller || !frame || poseSamples.length >= 10000) return;
        poseSamples.push(frame);
        cameraStatus.textContent = phrase("ניתוח תנוחה פעיל","Posture analysis is active");
      }, failed, controller.signal, {onPreview:() => {
        clearTimeout(cameraAccessTimeout);
        if (cameraSession === controller) cameraStatus.textContent =
          phrase("המצלמה פועלת. מודל התנוחה נטען…","Camera is on. Loading the posture model…");
      }});
      if (active && cameraSession === controller && !poseSamples.length) cameraStatus.textContent =
        phrase("מקמו את הראש והכתפיים בתוך הפריים.","Keep your head and both shoulders in frame.");
    } catch {
      failed();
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
    stopLocalCapture(true);
    advancing = false;
    get("next").disabled = false;
    clearInterval(timer);
    stopMedia();
    stopCamera();
  }

  function readAloud() {
    stopMedia();
    status.textContent = "";
    if (prefersHebrewVoice(language)) {
      const questionText = questions[index];
      const clip = questionText === bank.he[0][0] ? "voice-he-opening.mp3"
        : questionText.startsWith("אם נוח לכם לשתף, מה הוביל לריחוק?") ? "voice-he-family.mp3" : "";
      void playHebrew(questionText,status,true,clip);
      return;
    }
    const utterance = createUtterance(questions[index],language);
    if (!utterance) {
      status.textContent = messages.unsupported;
      return;
    }
    activeUtterance = utterance;
    utterance.onstart = () => {
      if (activeUtterance === utterance) avatar.dataset.state = "speaking";
    };
    utterance.onboundary = event => {
      if (activeUtterance !== utterance || event.name === "sentence") return;
      clearTimeout(mouthPulse);
      avatar.dataset.mouth = "open";
      mouthPulse = setTimeout(() => { delete avatar.dataset.mouth; },150);
    };
    utterance.onend = () => {
      if (activeUtterance !== utterance) return;
      avatar.dataset.state = "idle";
      delete avatar.dataset.mouth;
    };
    utterance.onerror = event => {
      if (activeUtterance !== utterance) return;
      avatar.dataset.state = "idle";
      delete avatar.dataset.mouth;
      if (!["canceled","interrupted"].includes(event.error)) status.textContent = messages.unsupported;
    };
    synth.speak(utterance);
  }

  function listen() {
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
    if (capture.recorder?.state === "recording") capture.recorder.stop();
    else capture.stream?.getTracks().forEach(track => track.stop());
    get("listen").hidden = false;
    get("stop").hidden = true;
    get("local-listen").disabled = false;
    avatar.dataset.state = "thinking";
  }

  async function recordLocally() {
    if (localCapture || localJob || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return;
    stopMedia();
    const capture = {run:sessionId,position:index,chunks:[]};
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
      capture.stream = await navigator.mediaDevices.getUserMedia({audio:true,video:false});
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
        if (capture.discard || !capture.chunks.length || sessionId !== capture.run) return;
        status.textContent = phrase("מתמלל במכשיר. בפעם הראשונה המודל יורד…","Transcribing on this device. The model downloads on first use…");
        const task = (async () => {
          try {
            const {transcribeLocally} = await import("./local-speech.mjs");
            const blob = new Blob(capture.chunks,{type:recorder.mimeType});
            const text = await bounded(transcribeLocally(blob,language),90000);
            if (sessionId !== capture.run || index !== capture.position) return;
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
      avatar.dataset.state = "listening";
      status.textContent = phrase("מקליט לתמלול מקומי. לחצו עצירה כשתסיימו.","Recording for local transcription. Select Stop when finished.");
    } catch {
      if (localCapture === capture) {
        stopLocalCapture(true);
        status.textContent = phrase("המיקרופון אינו זמין לתמלול מקומי.","The microphone is unavailable for local transcription.");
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
    question.textContent = questions[index];
    question.lang = language;
    question.dir = language === "he" ? "rtl" : "ltr";
    answer.lang = language;
    answer.value = answers[index];
    get("progress").textContent = ui.question + " " + (index + 1);
    get("previous").disabled = index === 0;
    get("next").hidden = index >= (preview ? 14 : 4);
    show("interview");
    question.focus();
    readAloud();
  }

  function responseFeedback(prompt, response) {
    if (!response.trim()) return [ui.empty];
    const data = coach.analyzeAnswer(response,prompt,language);
    const kind = coach.questionKind(prompt);
    const feedback = [phrase("אורך התשובה: " + data.wordCount + " מילים.","Answer length: " + data.wordCount + " words.")];
    if (kind === "behavioral") {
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
    const segments = audioSegments.filter(segment => segment.prompt === prompt);
    if (segments.some(segment => segment.levels.length >= 30)) {
      const gaps = segments.reduce((count,segment) => count + voice.countQuietGaps(segment.levels),0);
      feedback.push(phrase("קטעים שקטים בין קטעים חזקים יותר: " + gaps + ".","Quiet gaps between louder sections: " + gaps + "."));
    }
    return feedback;
  }

  function review() {
    stopTrial();
    get("review-totals").textContent = messages.answered + " " +
      answers.filter(value => value.trim()).length + " / " + questions.length + ". " + messages.tips;
    const delivery = get("delivery-review");
    delivery.replaceChildren();
    const pace = spokenPace(spokenWords,listeningSeconds);
    const observations = [];
    observations.push(pace === null
      ? phrase("קול: אין מספיק דיבור מתומלל כדי להעריך קצב.","Voice: there is not enough transcribed speech to estimate pace.")
      : phrase("קול: כ־" + pace + " מילים לדקה בזמן שהמיקרופון הקשיב, כולל הפסקות. נסו לענות פעם נוספת בקצב שנוח לכם.",
        "Voice: about " + pace + " words per microphone minute, including pauses. Try the answer again at a comfortable pace."));
    const monitored = audioSegments.reduce((count,segment) => count + segment.levels.length,0);
    if (monitored >= 30) {
      const gaps = audioSegments.reduce((count,segment) => count + voice.countQuietGaps(segment.levels),0);
      observations.push(phrase("אות המיקרופון כלל " + gaps + " קטעים שקטים של כשנייה ומעלה בין קטעים עם קול. רעשי רקע והגדרות המיקרופון משפיעים על המדידה.",
        "The microphone had " + gaps + " quiet gaps of roughly one second or more between louder sections. Background noise and microphone settings affect this estimate."));
    }
    if (poseSamples.length >= 5) {
      const percent = property => Math.round(100 * poseSamples.filter(sample => sample[property]).length / poseSamples.length);
      observations.push(phrase("מצלמה: הראש והכתפיים היו ממורכזים בכ־" + percent("centered") + "% מהדגימות התקינות. הכתפיים נראו מאוזנות בתמונה בכ־" + percent("level") + "%. אפשר לכוון מחדש את גובה המצלמה והכיסא.",
        "Camera: head and shoulders were centered in about " + percent("centered") + "% of usable frames; shoulders appeared level in about " + percent("level") + "%. Try adjusting camera and chair height."));
    } else if (preview) {
      observations.push(phrase("מצלמה: לא נאספו מספיק דגימות תקינות לניתוח ישיבה.","Camera: too few usable frames for posture feedback."));
    }
    for (const observation of observations) {
      const item = document.createElement("li");
      item.textContent = observation;
      delivery.append(item);
    }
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

  form.addEventListener("submit", event => {
    event.preventDefault();
    sampleUtterance = null;
    checkMic?.abort();
    language = get("interview-language").value;
    const kind = get("application").value;
    preview = get("practice-mode").value === "preview";
    const role = get("role").value;
    const job = get("job").value;
    const organization = get(kind === "military" ? "purpose" : "company").value;
    context = {kind,role,job,organization};
    sessionId++;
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
    get("camera-box").hidden = !preview;
    cameraStatus.textContent = "";
    answers = [""];
    index = 0;
    deadline = Date.now() + (preview ? 2400000 : 300000);
    clearInterval(timer);
    timer = setInterval(updateClock, 250);
    updateClock();
    renderQuestion();
  });
  answer.addEventListener("input", () => { answers[index] = answer.value; });
  get("previous").addEventListener("click", () => {
    if (advancing || index === 0) return;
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
  async function nextQuestion() {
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
      if (generator && nextIsFollowUp && !/ריחוק|led to the distance/.test(fallback)) {
        avatar.dataset.state = "thinking";
        modelStatus.textContent = phrase("מכין שאלת המשך…","Drafting a follow-up…");
        try {
          prompt = await bounded(modelModule.generateQuestion(generator,options),12000) || fallback;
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
  get("enable-interview-model").addEventListener("click",enableModel);
  get("finish").addEventListener("click", review);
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
  get("download").addEventListener("click", () => {
    const sections = questions.map((prompt, i) => [prompt, answers[i],
      ...responseFeedback(prompt,answers[i])].join("\n"));
    const delivery = Array.from(get("delivery-review").children).map(item => item.textContent).join("\n");
    const url = URL.createObjectURL(new Blob([ui.summary + "\n" + get("review-totals").textContent + "\n" + delivery + "\n\n" + sections.join("\n\n")],
      {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "interview-review.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
