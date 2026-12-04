"use strict";
const examples = [
  [[59,3,99,12,0,0],[85,0,85,0,49,0]],
  [[25,6,55,0,20,0],[39,0,39,0,0,0]],
  [[4.99,3,14.99,0,0,0],[10.99,0,10.99,0,0,0]],
];
function calculate(offer, months) {
  const [intro, promoMonths, regular, extras, upfront, exit] = offer;
  const cents = value => Math.round(value * 100);
  let running = cents(upfront);
  return Array.from({length: months}, (_, index) => {
    running += cents(index < promoMonths ? intro : regular) + cents(extras);
    if (index === months - 1) running += cents(exit);
    return running;
  });
}
if (typeof module !== "undefined") module.exports = {calculate, examples};
if (typeof document !== "undefined") {
  const lang = document.documentElement.lang;
  const words = ({"en":{"lang":"en","dir":"ltr","alternate":"עברית","title":"Compare the real cost of any offer","desc":"Compare two internet, mobile or subscription offers, including introductory rates, setup fees and equipment.","skip":"Skip to calculator","label":"THE REAL PRICE","hero":"See what you’ll pay after the promo.","intro":"Compare two offers over the same period. Include the price jump, the equipment and the fees you’ll actually pay.","cta":"Compare offers","preset":"Example offers","presets":["Home internet","Mobile plans","Subscriptions"],"currency":"Currency","period":"Months to compare","offers":["Offer A","Offer B"],"fields":["Intro price per month","Intro months","Regular price per month","Extra fees per month","Upfront fees","Exit fees at the end"],"result":"Your comparison","empty":"Enter valid amounts to see your comparison.","win":"{offer} costs {amount} less over {months} months.","tie":"Both offers cost the same over {months} months.","avg":"Average per month","total":"Total cost","chart":"Cumulative cost by month","details":"Show month-by-month costs","month":"Month","print":"Print or save as PDF","csv":"Download CSV","guide":"Before you switch","tips":["Check when the promotional price ends and what you’ll pay next.","Add equipment, setup and other charges separately. Use prices in the same currency and include taxes consistently.","Enter an exit fee only if it applies when you leave at the end of the selected period. Eligibility, service quality and future price changes need a separate check."],"formula":"Total = intro months used × intro rate + remaining months × regular rate + monthly extras × months + upfront fees + exit fees.","privacy":"Runs in your browser. Your numbers are not sent or saved by this calculator.","illustrative":"The examples use illustrative prices. Replace them with your quotes."},"he":{"lang":"he","dir":"rtl","alternate":"English","title":"השוואת המחיר האמיתי של שתי הצעות","desc":"השוו שתי הצעות לאינטרנט, סלולר או מנויים, כולל המחיר אחרי המבצע, ציוד ודמי התקנה.","skip":"דילוג למחשבון","label":"המחיר האמיתי","hero":"כמה באמת תשלמו אחרי המבצע?","intro":"השוו שתי הצעות לאותה תקופה. הכניסו את המחיר אחרי המבצע, את עלות הציוד ואת העמלות שתשלמו בפועל.","cta":"להשוואת הצעות","preset":"דוגמאות להשוואה","presets":["אינטרנט ביתי","חבילות סלולר","מנויים"],"currency":"מטבע","period":"תקופת השוואה בחודשים","offers":["הצעה א׳","הצעה ב׳"],"fields":["מחיר חודשי במבצע","מספר חודשי מבצע","מחיר חודשי אחרי המבצע","תוספות חודשיות","תשלום חד־פעמי בהתחלה","דמי יציאה בסוף התקופה"],"result":"תוצאות ההשוואה","empty":"הזינו סכומים תקינים כדי לראות את ההשוואה.","win":"{offer} זולה ב־{amount} לאורך {months} חודשים.","tie":"שתי ההצעות עולות אותו סכום לאורך {months} חודשים.","avg":"ממוצע לחודש","total":"עלות כוללת","chart":"עלות מצטברת לפי חודש","details":"פירוט עלויות לפי חודש","month":"חודש","print":"הדפסה או שמירה כ־PDF","csv":"הורדת CSV","guide":"מה לבדוק לפני שעוברים","tips":["בדקו מתי המבצע נגמר ומה יהיה המחיר החודשי בהמשך.","הוסיפו ציוד, התקנה ותוספות בנפרד. השתמשו באותו מטבע וכללו מסים באופן אחיד.","הזינו דמי יציאה רק אם הם חלים בסוף התקופה שנבחרה. תנאי זכאות, איכות השירות ושינויי מחיר עתידיים דורשים בדיקה בנפרד."],"formula":"העלות הכוללת היא מחיר המבצע כפול חודשי המבצע שנכללו, ועוד המחיר הרגיל בשאר החודשים, התוספות החודשיות, עלות ההקמה ודמי היציאה.","privacy":"החישוב מתבצע בדפדפן. המחשבון לא שולח או שומר את הנתונים שלכם.","illustrative":"המחירים בדוגמאות להמחשה. החליפו אותם במחירי ההצעות שלכם."}})[lang];
  const get = id => document.getElementById(id);
  const form = get("offers");
  const preset = get("preset");
  const currency = get("currency");
  const fields = [0,1].map(i => [0,1,2,3,4,5].map(j => get("f" + i + j)));
  let series;
  function node(tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function render() {
    const valid = [...form.querySelectorAll("input")].every(input => input.validity.valid);
    get("print").disabled = get("csv").disabled = !valid;
    for (const id of ["totals","chart","rows"]) get(id).replaceChildren();
    get("breakdown").hidden = !valid;
    if (!valid) {
      get("verdict").textContent = words.empty;
      return;
    }
    const count = get("months").valueAsNumber;
    const format = new Intl.NumberFormat(lang, {style:"currency",currency:currency.value});
    const money = cents => format.format(cents / 100);
    series = fields.map(offer => calculate(offer.map(input => input.valueAsNumber), count));
    const totals = series.map(values => values.at(-1));
    const difference = Math.abs(totals[0] - totals[1]);
    get("verdict").textContent = (difference ? words.win : words.tie)
      .replace("{offer}", words.offers[totals[0] < totals[1] ? 0 : 1])
      .replace("{amount}", money(difference)).replace("{months}", count);
    totals.forEach((total,index) => {
      const card = node("div","","total t" + index);
      card.append(node("p",words.offers[index]), node("strong",money(total)),
        node("small",words.avg + " · " + money(total / count)));
      get("totals").append(card);
    });
    const maximum = Math.max(...totals,1);
    for (let i = 0; i < count; i++) {
      const pair = node("span","","pair");
      const row = document.createElement("tr");
      const heading = node("th",i + 1);
      heading.scope = "row";
      row.append(heading);
      series.forEach((values,index) => {
        const bar = node("span","","bar c" + index);
        bar.style.height = (values[i] / maximum * 100) + "%";
        pair.append(bar);
        row.append(node("td",money(values[i])));
      });
      get("chart").append(pair);
      get("rows").append(row);
    }
  }
  preset.addEventListener("change", () => {
    examples[Number(preset.value)].forEach((offer,i) => offer.forEach((value,j) => {
      fields[i][j].value = value;
    }));
    render();
  });
  form.addEventListener("input", event => {
    if (event.target !== preset) render();
  });
  form.addEventListener("submit", event => event.preventDefault());
  get("print").addEventListener("click", () => window.print());
  get("csv").addEventListener("click", () => {
    const rows = [words.month + "," + words.offers.map(name => name + " (" + currency.value + ")").join(",")];
    series[0].forEach((a,i) => rows.push([i + 1,(a / 100).toFixed(2),
      (series[1][i] / 100).toFixed(2)].join(",")));
    const url = URL.createObjectURL(new Blob(["\uFEFF" + rows.join("\r\n")],{type:"text/csv;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "billcheck.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  });
  render();
}
