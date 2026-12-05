"use strict";

const roleProfiles = [
  {id:"software", match:/software|developer|backend|frontend|full.?stack|devops|qa|sre|מפתח|פיתוח תוכנה|בדיקות תוכנה|מהנדס תוכנה/i,
    en:["Tell me about a production issue you investigated. What evidence narrowed down the cause, and how did you verify the fix?","Walk me through a technical trade-off you made. What alternatives did you consider, and how did you limit the risk?"],
    he:["ספרו על תקלה בסביבת ייצור שחקרתם. איזה מידע צמצם את מקור התקלה, ואיך וידאתם שהתיקון עבד?","תארו החלטה טכנית שדרשה פשרה. אילו חלופות שקלתם ואיך צמצמתם את הסיכון?"]},
  {id:"data", match:/data analyst|data scientist|analytics|machine learning|business intelligence|אנליסט|מדען נתונים|ניתוח נתונים/i,
    en:["Describe a decision you supported with data. What did you check about data quality, and how did you communicate uncertainty?","A dashboard metric suddenly drops. How would you distinguish a tracking bug from a real change?"],
    he:["תארו החלטה שסייעתם לקבל בעזרת נתונים. איך בדקתם את איכות הנתונים והסברתם את אי־הוודאות?","מדד בדשבורד יורד בחדות. איך תבדילו בין תקלה במדידה לשינוי אמיתי?"]},
  {id:"product", match:/product manag|product owner|product lead|מנהל.? מוצר|מנהלת מוצר|ניהול מוצר/i,
    en:["Tell me about a feature you deprioritized. What evidence informed the decision, and what happened afterward?","Activation drops after a release. How would you investigate it and decide whether to roll back?"],
    he:["ספרו על פיצ׳ר שהורדתם בעדיפות. על איזה מידע התבססתם ומה קרה בעקבות ההחלטה?","שיעור ההפעלה יורד אחרי שחרור גרסה. איך תבדקו מה השתנה ותחליטו אם לחזור לגרסה הקודמת?"]},
  {id:"design", match:/ux|ui designer|graphic design|product design|מעצב|מעצבת|עיצוב/i,
    en:["Walk me through a design decision you changed after user feedback. What did you observe, and how did you test the revision?","How would you respond if an important design request conflicts with an accessibility need?"],
    he:["ספרו על החלטת עיצוב ששיניתם בעקבות משוב משתמשים. מה ראיתם ואיך בדקתם את הפתרון החדש?","מה תעשו אם דרישת עיצוב חשובה מתנגשת עם צורך נגישות?"]},
  {id:"sales", match:/sales|account exec|business development|customer success|support|שירות לקוחות|תמיכה|מכירו/i,
    en:["Tell me about a customer objection you handled. How did you find out what was behind it and what was the outcome?","A customer asks for something you cannot promise. How would you set expectations and agree on a next step?"],
    he:["ספרו על התנגדות של לקוח שטיפלתם בה. איך גיליתם מה עומד מאחוריה ומה הייתה התוצאה?","לקוח מבקש משהו שאינכם יכולים להבטיח. איך תתאמו ציפיות ותסכמו צעד הבא?"]},
  {id:"operations", match:/operations|logistics|procurement|shift manager|supply chain|תפעול|לוגיסטיקה|רכש|אחראי משמרת/i,
    en:["Describe a process bottleneck you improved. How did you verify that wait time or errors actually fell?","Two urgent issues need the same team. How would you prioritize and communicate the decision?"],
    he:["ספרו על צוואר בקבוק בתהליך ששיפרתם. איך וידאתם שזמן ההמתנה או מספר הטעויות ירדו?","שתי בעיות דחופות דורשות את אותו צוות. איך תעדיפו ותסבירו את ההחלטה?"]},
  {id:"finance", match:/accountant|accounting|finance|bookkeep|financial analyst|חשבונ|רואה חשבון|כספים|הנהלת חשבונות/i,
    en:["Tell me about a discrepancy you found in a financial report. How did you trace it and protect the accuracy of the final numbers?","How would you explain a material variance to a colleague who does not work in finance?"],
    he:["ספרו על אי־התאמה שמצאתם בדוח כספי. איך איתרתם את המקור ושמרתם על דיוק הנתונים הסופיים?","איך תסבירו חריגה מהותית לעמית שאינו עובד בתחום הכספים?"]},
  {id:"leadership", match:/director|team lead|people manager|head of|ראש צוות|ניהול צוות|מנהל צוות|מנהלת צוות/i,
    en:["Tell me about a time you gave difficult feedback. How did you agree on improvement and follow up?","Two team members disagree about a decision with a deadline. How would you get to a decision without losing their input?"],
    he:["ספרו על משוב קשה שנתתם. איך הגדרתם שיפור ובדקתם מה השתנה?","שני חברי צוות חלוקים לגבי החלטה שצריך לקבל עד מועד קרוב. איך תקבלו החלטה בלי לאבד את התרומה שלהם?"]},
];

function rolePrompts(role, job, language) {
  const title = role.trim();
  const match = roleProfiles.find(profile => profile.match.test(title))
    || roleProfiles.find(profile => profile.match.test(job));
  return match ? match[language] : [];
}

function analyzeAnswer(answer, prompt, language) {
  const words = answer.match(/[\p{L}\p{N}]+(?:['׳’][\p{L}]+)*/gu) || [];
  const fillers = language === "he" ? /(?:^|\s)(אממ+|אהמ+|כאילו)(?=\s|[,.!?]|$)/giu
    : /\b(um+|uh+|erm+|you know)\b/giu;
  const action = language === "he" ? /(^|[\s,.])(בדקתי|יזמתי|בניתי|ניהלתי|הצעתי|בחרתי|החלטתי|ניתחתי|פתרתי|יישמתי|יצרתי|הובלתי|שיניתי|ביצעתי|כתבתי|תיקנתי)(?=$|[\s,.;])/u
    : /\bI\s+(led|built|tested|checked|decided|designed|changed|ran|worked|fixed|created|measured|coordinated|proposed|wrote|prioritized|investigated)\b/iu;
  const outcome = language === "he" ? /בעקבות|בסוף|כתוצאה|התוצאה|שיפרנ|הפחתנ|גדל|ירד|נחסכ|למדתי/u
    : /as a result|resulted|we achieved|improved|reduced|increased|saved|learned|that led|afterward/iu;
  const context = language === "he" ? /בפרויקט|בתפקיד|כאשר|במהלך|הצוות|הלקוח|המטרה/u
    : /during|while|when|on a project|my team|the customer|our goal/iu;
  const terms = prompt.split(/[:：]/).at(-1).match(/[\p{L}]{4,}/gu) || [];
  const answerWords = new Set(words.map(word => word.toLowerCase()));
  return {wordCount:words.length, fillers:(answer.match(fillers) || []).length, action:action.test(answer),
    outcome:outcome.test(answer), context:context.test(answer), number:/\d/u.test(answer),
    requirementHits:prompt.includes(":") ? [...new Set(terms.filter(term => answerWords.has(term.toLowerCase())))].slice(0,4) : []};
}

function questionKind(prompt) {
  if (/אילו שאלות|מה תרצו ללמוד|would you like to ask|would you like to learn/iu.test(prompt)) return "closing";
  if (/איך הייתם|איך תבדקו|איך תחליטו|איך תעדיפו|מה תעשו|מה הייתם|how would you|what would you/iu.test(prompt)) return "situational";
  if (/מה מושך|למה התפקיד|ספרו בקצרה|interests you|draws you|tell me about yourself/iu.test(prompt)) return "intro";
  return "behavioral";
}

function conversationQuestion({language,history,candidates,limit}) {
  const hebrew = language === "he";
  const say = (he,en) => hebrew ? he : en;
  const last = history.at(-1);
  if (!last || !last.answer.trim() || history.length >= limit - 1) {
    return candidates.find(question => !history.some(turn => turn.question === question)) || "";
  }
  const recent = history.slice(-2).map(turn => turn.question);
  const answer = last.answer;
  const used = question => history.some(turn => turn.question === question);
  const kind = questionKind(last.question);
  if (kind !== "closing" && !last.followup) {
    const family = /(?:לא בקשר|אין לי קשר|לא מדבר(?:ת)? עם).{0,22}(?:אבא|אביך|אבי|אמא|אמי|ההורים)|(?:not in touch|not on speaking terms|don.t speak).{0,32}(?:my dad|my father|my mother|my parents)|estranged from.{0,20}(?:father|mother|parents)/iu;
    if (family.test(answer)) {
      const question = say("אם נוח לכם לשתף, מה הוביל לריחוק? אפשר גם לבחור דוגמה אחרת שממחישה איך התמודדתם עם קשר מורכב.",
        "If you are comfortable sharing, what led to the distance? You can also choose another example of navigating a difficult relationship.");
      if (!used(question)) return question;
    }
    const score = analyzeAnswer(answer,last.question,language);
    const number = answer.match(/\b\d+(?:[.,]\d+)?\s*(?:%|[\p{L}]{2,14})?/u)?.[0].trim();
    if (number && /%|שעות|ימים|שבוע|לקוחות|hours|days|weeks|customers|percent/iu.test(number)) {
      const question = say("ציינתם " + number + ". איך מדדתם את הנתון, ומה התרומה האישית שלכם לתוצאה?",
        "You mentioned " + number + ". How did you measure that figure, and what was your own contribution?");
      if (!used(question)) return question;
    }
    const topic = answer.match(/(?:עבדתי על|עבדתי ב|עובד(?:ת)? ב|הובלתי את|ניהלתי את|התמודדתי עם|ניסיון ב|בניתי|לומד(?:ת)? |I (?:worked on|work in|managed|built|led|handled|have experience in))\s*([^.!?,;:<>]{4,64})/iu)?.[1]?.trim();
    if (topic) {
      const grounded = say("הזכרתם את הנושא ״" + topic + "״. מה השתנה בעקבות מה שעשיתם?",
        "You mentioned “" + topic + "”. What changed after your work?");
      if (!used(grounded)) return grounded;
    }
    const followups = [];
    if (score.action && !score.outcome) followups.push(say(
      "הבנתי מה עשיתם. מה השתנה בעקבות הפעולה, ואיך ידעתם שהיא הצליחה?",
      "I heard what you did. What changed afterward, and how did you know it worked?"));
    if (score.wordCount < 24) followups.push(say(
      "תוכלו לתאר מקרה אחד ספציפי, מה עשיתם בו בעצמכם ומה קרה בסוף?",
      "Can you walk me through one specific example, what you personally did, and what happened afterward?"));
    if (kind === "situational") followups.push(say(
      "איזה ממצא היה גורם לכם לשנות את הצעד הראשון שתיארתם?",
      "What finding would make you change the first step you just described?"));
    const detail = answer.match(/(?:למשל|לדוגמה|האתגר היה|המטרה הייתה|הפרויקט היה|for example|the challenge was|the project was)\s*[:,]?\s+([^.!?,;:<>]{5,64})/iu)?.[1]?.trim();
    if (detail) followups.unshift(say("ציינתם ״" + detail + "״. איך התמודדתם עם זה בפועל?",
      "You mentioned “" + detail + "”. How did you handle that in practice?"));
    const next = followups.find(question => !used(question));
    if (next) return next;
  }
  const tokens = new Set(history.map(turn => turn.answer).join(" ").toLowerCase().match(/[\p{L}]{4,}/gu) || []);
  const remaining = candidates.filter(question => !used(question));
  const related = remaining.map((question,index) => ({question,index, weight:
    (question.toLowerCase().match(/[\p{L}]{4,}/gu) || []).filter(token => tokens.has(token)).length
    - Number(recent.some(previous => previous.slice(0,18) === question.slice(0,18)))}));
  related.sort((left,right) => right.weight - left.weight || left.index - right.index);
  return related[0]?.question || "";
}

const coaching = {rolePrompts,analyzeAnswer,questionKind,conversationQuestion};
if (typeof module !== "undefined") module.exports = coaching;
if (typeof window !== "undefined") window.interviewCoaching = coaching;
