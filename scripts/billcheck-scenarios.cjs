const { calculate, examples } = require("../site/billcheck/billcheck.js");

for (const [index, example] of examples.entries()) {
  const category = ["Internet", "Mobile", "Subscriptions"][index];
  console.log(category);
  for (const months of [3, 12, 24]) {
    const totals = example.map(offer => calculate(offer, months).at(-1) / 100);
    console.log("  %d months: A %s, B %s", months, totals[0].toFixed(2), totals[1].toFixed(2));
  }
}
for (const [visits, clickRate, conversion, payout] of [[500,.03,.02,15],[3000,.06,.03,20],[15000,.08,.04,25]]) {
  const expected = visits * clickRate * conversion * payout;
  console.log("%d monthly visits: $%s assumed gross referral revenue", visits, expected.toFixed(2));
}
