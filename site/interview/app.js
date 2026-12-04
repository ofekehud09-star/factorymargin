"use strict";

const bank = {"he":[["ספרו בקצרה על עצמכם ועל הניסיון שרלוונטי לתפקיד.","למה התפקיד הזה מעניין אתכם?","ספרו על בעיה מורכבת שפתרתם. מה עשיתם ומה הייתה התוצאה?","איך אתם מחליטים מה לעשות קודם כשיש כמה משימות דחופות?","אילו שאלות תרצו לשאול את המראיין?"],["ספרו על אי הסכמה בצוות ואיך התמודדתם איתה.","תארו טעות שלמדתם ממנה. מה שיניתם בעקבותיה?","ספרו על משימה שנדרשתם ללמוד במהירות.","תנו דוגמה למצב שבו שיניתם כיוון בעקבות משוב.","תארו הישג שאפשר למדוד. מה הייתה התרומה שלכם?"],["תארו פרויקט שבו יישמתם מיומנות רלוונטית לתפקיד.","מה הייתם בודקים לפני שתבחרו גישה לבעיה חדשה בתחום?","ספרו על החלטה מקצועית שכללה פשרה ומה שכנע אתכם לבחור בה.","איך הייתם בודקים שהתוצאה עומדת בדרישות?","מה הייתם משפרים בפרויקט מקצועי שעשיתם?"]],"en":[["Tell me about yourself and the experience most relevant to this role.","What interests you about this role?","Describe a difficult problem you solved. What did you do, and what changed?","How do you prioritize when several tasks are urgent?","What would you like to ask the interviewer?"],["Tell me about a disagreement with a teammate. How did you handle it?","Describe a mistake you learned from. What did you change afterward?","Tell me about a task you had to learn quickly.","Give an example of changing direction after feedback.","Describe a measurable achievement and the part you played."],["Describe a project where you applied a skill relevant to this role.","How would you evaluate approaches to an unfamiliar problem in this field?","Tell me about a technical trade-off and why you made it.","How would you check that your work met the requirements?","What would you improve about a past project?"]]};
const words = {"he":{"question":"שאלה","summary":"סיכום תרגול","empty":"לא נכתבה תשובה.","short":"כדאי להוסיף פרטים או דוגמה קונקרטית.","specific":"בדקו שהצגתם את הפעולה שלכם ואת התוצאה, ולא רק את הרקע.","check":"אם זה מתאים לשאלה, נסו להוסיף תוצאה שאפשר לתאר במספר או במדד.","number":"כללתם מספר. בדקו שהוא מבהיר את ההשפעה של העבודה שלכם."},"en":{"question":"Question","summary":"Practice review","empty":"No answer entered.","short":"Add more detail or a specific example.","specific":"Check that you explain what you did and what happened, as well as the context.","check":"If it fits the question, add a concrete result or measurement.","number":"You included a number. Check that it explains the impact of your work."}};

function makeQuestions(language, format, role, job) {
  const questions = [...bank[language][format]];
  const requirements = [...new Set(job.split(/\r?\n|[•;]/).map(line => line.trim().replace(/^[-*]\s+/, ""))
    .filter(line => line.length >= 4).map(line => line.slice(0, 140)))].slice(0, 2);
  const cleanRole = role.trim().slice(0, 100);
  if (cleanRole && format === 0) questions[1] = language === "he"
    ? "מה מושך אתכם בתפקיד הבא, ואיזה ניסיון מכין אתכם אליו? " + cleanRole
    : "What interests you about this role, and what experience prepares you for it? " + cleanRole;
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
  const get = id => document.getElementById(id);
  const answer = get("answer");
  const question = get("question");
  const form = get("setup-form");
  let language, index, questions, answers;

  function show(id) {
    for (const panel of ["setup","interview","review"]) get(panel).hidden = panel !== id;
  }

  function renderQuestion() {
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
  }

  function review() {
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
    questions = makeQuestions(language, Number(get("format").value), get("role").value, get("job").value);
    answers = questions.map(() => "");
    index = 0;
    renderQuestion();
  });
  answer.addEventListener("input", () => { answers[index] = answer.value; });
  get("previous").addEventListener("click", () => { index--; renderQuestion(); });
  get("next").addEventListener("click", () => { index++; renderQuestion(); });
  get("finish").addEventListener("click", review);
  get("edit").addEventListener("click", () => { show("setup"); get("interview-language").focus(); });
  get("restart").addEventListener("click", () => {
    questions = [];
    answers = [];
    answer.value = "";
    get("review-list").replaceChildren();
    form.reset();
    show("setup");
    get("interview-language").focus();
  });
  get("download").addEventListener("click", () => {
    const sections = questions.map((prompt, i) => [prompt, answers[i],
      ...answerNotes(answers[i]).map(key => ui[key])].join("\n"));
    const url = URL.createObjectURL(new Blob([ui.summary + "\n\n" + sections.join("\n\n")],
      {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "interview-review.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
