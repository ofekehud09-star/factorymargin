const { calculate, examples } = require("../site/billcheck/billcheck.js");

for (const [index, example] of examples.entries()) {
  const category = ["Internet", "Mobile", "Subscriptions"][index];
  console.log(category);
  for (const months of [3, 12, 24]) {
    const totals = example.map(offer => calculate(offer, months).at(-1) / 100);
    console.log("  %d months: A %s, B %s", months, totals[0].toFixed(2), totals[1].toFixed(2));
  }
}
console.log("Illustrative installed-broadband referrals");
for (const [visits, clickRate, conversion, payout] of [[500,.03,.02,15],[3000,.06,.03,20],[15000,.08,.04,25]]) {
  const expected = visits * clickRate * conversion * payout;
  console.log("%d monthly visits: $%s assumed gross referral revenue", visits, expected.toFixed(2));
}

console.log("Airalo eSIM offer sensitivity (conditional on approval)");
const averageOrder = 20;
const commissionRates = [0.10, 0.15];
for (const [visits, clickRate, approvedSaleRate] of [[500,0.03,0.02],[3000,0.06,0.03],[15000,0.08,0.04]]) {
  const sales = visits * clickRate * approvedSaleRate;
  const revenue = commissionRates.map(rate => (sales * averageOrder * rate).toFixed(2));
  console.log("%d targeted visits: %s expected approved orders, $%s to $%s gross",
    visits, sales.toFixed(2), ...revenue);
}
for (const goal of [15, 100, 500]) {
  const orders = [...commissionRates].reverse().map(rate => Math.ceil(goal / (averageOrder * rate)));
  console.log("$%d gross target: %d to %d approved $%d orders", goal, ...orders, averageOrder);
}
