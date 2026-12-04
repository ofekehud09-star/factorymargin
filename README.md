# FactoryMargin

FactoryMargin helps small hardware buyers compare quotes, estimate cash tied up in a purchase, and check unit economics. The English-language site contains six calculators and a short buyer guide. All calculator inputs stay in the browser. Sample figures are illustrative.

## Run and test

Run `python -m http.server 8080 --directory site`, then open `http://localhost:8080`. Use Node 20 or later for `node --test tests/*.test.mjs`. No packages or build step are required.

## Business decision (December 2026)

- [OpenYuri](https://seller.openyuri.com/tools/quote-compare-calculator/) and [Landivexa](https://landivexa.com/tools/supplier-quote-comparison/) already compare landed supplier prices. FactoryMargin combines usable yield, order cash and excess inventory with a downstream margin check. That combined workflow is the differentiation hypothesis.
- [Xometry](https://www.xometry.com/capabilities/cnc-machining-service/) and [JLCPCB](https://cart.jlcpcb.com/) provide vendor quotes. FactoryMargin's CNC and PCB tools are neutral budgeting worksheets that use buyer-entered rates. They can't price a design from CAD or Gerbers.
- A standalone margin calculator is easy to build, but offers less purchasing context. A supplier marketplace would require supply, moderation and enough buyers to justify the work. Purchase economics is the lowest-cost test of these options. Public competitor evidence does not establish traffic, ranking potential or willingness to pay.

## Revenue test

1. Keep the calculators free. After launch, submit the verified host URL to Search Console if an authorized account is available. Publish example workflows answering concrete purchasing questions and share them where community rules permit.
2. Test a **$19 one-time quote review workbook** with multi-supplier scenarios, currency normalization, price-break comparisons and a printable approval sheet. Build and verify the workbook before listing it. Treat pricing as a hypothesis.
3. Try a sales-only-fee storefront such as [Lemon Squeezy](https://www.lemonsqueezy.com/pricing) only after the owner verifies seller eligibility and approves onboarding. Its published base ecommerce fee is 5% plus 50¢, with possible extra fees. At $19, ten completed sales would yield $175.50 after the base fee alone, before added fees, refunds and taxes. This is scenario math.
4. Set an initial review at 60 days. Use impressions and clicks to assess discoverability. After 100 visits from relevant buyer queries, use three completed workbook sales as a first signal to keep testing. Low traffic means the sales test is inconclusive. No store, ads, referral offers or lead forms are active.

## Hosting

[Netlify Free](https://www.netlify.com/solutions/web-applications/) expressly permits commercial projects. The [Free plan](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) has a hard usage cap and no auto-recharge. An existing authorized Netlify Free workspace can import this repository or manually upload the `site` folder. Publish `site` with an empty build command and use the provided subdomain. GitHub Pages restricts use as hosting for online businesses. After deployment, verify HTTPS and all routes, then add canonical URLs and a sitemap using the real origin.
