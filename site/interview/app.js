"use strict";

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
  return questions;
}

function answerNotes(answer) {
  const text = answer.trim();
  if (!text) return ["empty"];
  return [text.split(/\s+/).length < 25 ? "short" : "specific", /[0-9]/.test(text) ? "number" : "check"];
}

if (typeof module !== "undefined") module.exports = { makeQuestions, answerNotes };
if (typeof document !== "undefined") {
  const ui = words[document.documentElement.lang];
  const messages = voiceCopy[document.documentElement.lang];
  const voice = window.interviewVoice;
  const get = id => document.getElementById(id);
  const answer = get("answer");
  const question = get("question");
  const form = get("setup-form");
  const status = get("speech-status");
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let language, index, questions, answers, deadline, timer, recognition;

  function stopMedia() {
    const activeRecognition = recognition;
    recognition = null;
    activeRecognition?.abort();
    window.speechSynthesis?.cancel();
    get("listen").hidden = false;
    get("stop").hidden = true;
  }

  function stopTrial() {
    clearInterval(timer);
    stopMedia();
  }

  function readAloud() {
    stopMedia();
    status.textContent = "";
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      status.textContent = messages.unsupported;
      return;
    }
    const utterance = new SpeechSynthesisUtterance(questions[index]);
    utterance.lang = voice.speechLocale(language);
    utterance.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const matching = voices.filter(candidate => candidate.lang.toLowerCase().startsWith(language));
    if (voices.length && !matching.length) {
      status.textContent = messages.unsupported;
      return;
    }
    const best = matching.find(candidate => candidate.localService) || matching[0];
    if (best) utterance.voice = best;
    utterance.onerror = event => {
      if (!["canceled","interrupted"].includes(event.error)) status.textContent = messages.unsupported;
    };
    window.speechSynthesis.speak(utterance);
  }

  function listen() {
    stopMedia();
    if (!Recognition) {
      status.textContent = messages.unavailable;
      return;
    }
    const listener = new Recognition();
    const questionIndex = index;
    recognition = listener;
    listener.lang = voice.speechLocale(language);
    listener.continuous = true;
    listener.interimResults = false;
    listener.onresult = event => {
      if (recognition !== listener || index !== questionIndex) return;
      answer.value = voice.appendSpeech(answer.value, event.results, event.resultIndex, answer.maxLength);
      answers[index] = answer.value;
    };
    listener.onstart = () => {
      if (recognition === listener) status.textContent = messages.listening;
    };
    listener.onerror = () => {
      if (recognition === listener) status.textContent = messages.unavailable;
    };
    listener.onend = () => {
      if (recognition !== listener) return;
      recognition = null;
      get("listen").hidden = false;
      get("stop").hidden = true;
      if (status.textContent === messages.listening) status.textContent = "";
    };
    try {
      listener.start();
      get("listen").hidden = true;
      get("stop").hidden = false;
    } catch {
      stopMedia();
      status.textContent = messages.unavailable;
    }
  }

  function updateClock() {
    const remaining = voice.secondsRemaining(deadline, Date.now());
    get("clock").firstElementChild.textContent = Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0");
    if (!remaining) review();
  }

  function show(id) {
    for (const panel of ["setup","interview","review"]) get(panel).hidden = panel !== id;
  }

  function renderQuestion() {
    stopMedia();
    question.textContent = questions[index];
    question.lang = language;
    question.dir = language === "he" ? "rtl" : "ltr";
    answer.lang = language;
    answer.value = answers[index];
    get("progress").textContent = ui.question + " " + (index + 1) + " / " + questions.length;
    get("previous").disabled = index === 0;
    get("next").hidden = index === questions.length - 1;
    show("interview");
    question.focus();
    readAloud();
  }

  function review() {
    stopTrial();
    get("review-totals").textContent = messages.answered + " " +
      answers.filter(value => value.trim()).length + " / " + questions.length + ". " + messages.tips;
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
      for (const key of answerNotes(answers[i])) {
        const feedback = document.createElement("p");
        feedback.textContent = ui[key];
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
    language = get("interview-language").value;
    const kind = get("application").value;
    questions = makeQuestions(language, Number(get("format").value), get("role").value, get("job").value,
      {kind, organization:get(kind === "military" ? "purpose" : "company").value});
    answers = questions.map(() => "");
    index = 0;
    deadline = Date.now() + 300000;
    clearInterval(timer);
    timer = setInterval(updateClock, 250);
    updateClock();
    renderQuestion();
  });
  answer.addEventListener("input", () => { answers[index] = answer.value; });
  get("previous").addEventListener("click", () => { index--; renderQuestion(); });
  get("next").addEventListener("click", () => { index++; renderQuestion(); });
  get("finish").addEventListener("click", review);
  get("speak").addEventListener("click", readAloud);
  get("listen").addEventListener("click", listen);
  get("stop").addEventListener("click", () => {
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
  updateApplication();
  get("edit").addEventListener("click", () => { stopTrial(); show("setup"); get("interview-language").focus(); });
  window.addEventListener("pagehide", stopTrial);
  get("restart").addEventListener("click", () => {
    questions = [];
    answers = [];
    answer.value = "";
    get("review-list").replaceChildren();
    form.reset();
    updateApplication();
    show("setup");
    get("interview-language").focus();
  });
  get("download").addEventListener("click", () => {
    const sections = questions.map((prompt, i) => [prompt, answers[i],
      ...answerNotes(answers[i]).map(key => ui[key])].join("\n"));
    const url = URL.createObjectURL(new Blob([ui.summary + "\n" + get("review-totals").textContent + "\n\n" + sections.join("\n\n")],
      {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "interview-review.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
