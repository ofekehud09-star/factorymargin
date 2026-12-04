"use strict";

function tripCost(plan, trip) {
  if (plan.validity < trip.days) return {reason:"expired"};
  const units = value => Math.round(value * 100);
  const missing = Math.max(0, units(trip.usage) - units(plan.included));
  const addOn = units(plan.addOn);
  if (missing && !addOn) return {reason:"low"};
  const count = missing ? Math.ceil(missing / addOn) : 0;
  return {count, cents:units(plan.price) + count * units(plan.addOnPrice)};
}

if (typeof module !== "undefined") module.exports = {tripCost};
if (typeof document !== "undefined") {
  const lang = document.documentElement.lang;
  const labels = ({"en":{"plans":["Plan A","Plan B"],"expired":"Expires before the trip ends","low":"Not enough data and no add-on","invalid":"Check the numbers you entered.","none":"Neither plan fits this trip.","only":"{plan} is the only plan that fits this trip.","tie":"Both plans cost the same.","win":"{plan} costs {amount} less.","add":"Add-ons needed"},"he":{"plans":["חבילה א׳","חבילה ב׳"],"expired":"תוקף החבילה נגמר לפני סוף הנסיעה","low":"אין מספיק גלישה ואין אפשרות להוסיף","invalid":"בדקו את הערכים שהזנתם.","none":"אף חבילה לא מספיקה לנסיעה.","only":"{plan} היא היחידה שמתאימה לנסיעה.","tie":"שתי החבילות עולות אותו סכום.","win":"{plan} זולה ב־{amount}.","add":"תוספות נדרשות"}})[lang];
  const get = id => document.getElementById(id);
  const form = get("travel");
  const totals = get("totals");
  const verdict = get("verdict");
  const number = id => get(id).valueAsNumber;
  function render() {
    totals.replaceChildren();
    if (![...form.querySelectorAll("input")].every(input => input.validity.valid)) {
      verdict.textContent = labels.invalid;
      return;
    }
    const formatter = new Intl.NumberFormat(lang,{style:"currency",currency:get("currency").value});
    const money = cents => formatter.format(cents / 100);
    const trip = {days:number("days"),usage:number("usage")};
    const results = labels.plans.map((name,index) => {
      const [price,included,validity,addOn,addOnPrice] = [0,1,2,3,4].map(field => number("p" + index + field));
      const result = tripCost({price,included,validity,addOn,addOnPrice},trip);
      const card = document.createElement("div");
      card.className = "total t" + index;
      const heading = document.createElement("p");
      heading.textContent = name;
      const amount = document.createElement("strong");
      amount.textContent = result.reason ? labels[result.reason] : money(result.cents);
      card.append(heading,amount);
      if (!result.reason) {
        const detail = document.createElement("small");
        detail.textContent = labels.add + " · " + result.count;
        card.append(detail);
      }
      totals.append(card);
      return {name,...result};
    });
    const eligible = results.filter(result => !result.reason).sort((a,b) => a.cents - b.cents);
    if (!eligible.length) verdict.textContent = labels.none;
    else if (eligible.length === 1) verdict.textContent = labels.only.replace("{plan}",eligible[0].name);
    else {
      const difference = eligible[1].cents - eligible[0].cents;
      verdict.textContent = difference ? labels.win.replace("{plan}",eligible[0].name)
        .replace("{amount}",money(difference)) : labels.tie;
    }
  }
  form.addEventListener("input",render);
  form.addEventListener("submit",event => event.preventDefault());
  render();
}
