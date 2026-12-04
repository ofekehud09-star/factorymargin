import { models } from "./models.mjs";

const form = document.querySelector("[data-model]");
const output = document.querySelector("#output");
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 4 });

function render() {
  if (!form.checkValidity()) return;
  const values = Object.fromEntries(
    Array.from(form.querySelectorAll("input"), input => [input.id, input.valueAsNumber]),
  );
  try {
    const rows = Object.entries(models[form.dataset.model](values));
    if (rows.some(([, value]) => !Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER)) {
      throw new Error("Use smaller amounts or quantities to keep the results within the supported range.");
    }
    const list = document.createElement("dl");
    for (const [label, value] of rows) {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const amount = document.createElement("dd");
      term.textContent = label;
      amount.textContent = number.format(value);
      row.append(term, amount);
      list.append(row);
    }
    output.replaceChildren(list);
  } catch (error) {
    output.textContent = error.message;
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  render();
});
form.addEventListener("reset", () => setTimeout(render, 0));
form.addEventListener("input", () => {
  output.textContent = "Select Calculate to update the results.";
});
render();
form.querySelector('button[type="submit"]').disabled = false;
