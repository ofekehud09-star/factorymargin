# BillCheck research and launch economics

The product compares actual out-of-pocket costs for two offers over a user-selected period. It serves households choosing internet or mobile service, and buyers comparing subscriptions. No catalogue, data feed or paid API is required. English and Hebrew have separate HTML entry points.

## Evidence and alternatives

- The [FCC consumer label fact sheet](https://docs.fcc.gov/public/attachments/DOC-401799A1.pdf) identifies introductory prices, additional charges and contract details as relevant inputs. A [Partner Israel offer](https://www.partner.co.il/u/all-in-campaign) illustrates multiple price phases and a separately billed router. This version supports a single promotional phase, so an offer with multiple phases needs a separate comparison or an extension to the model.
- The [FTC's 2024 announcement](https://www.ftc.gov/news-events/news/press-releases/2024/10/federal-trade-commission-announces-final-click-cancel-rule-making-it-easier-consumers-end-recurring) reports nearly 70 daily recurring-payment and negative-option complaints that year. That measures reported friction, not search volume or likely revenue.
- [PebbleLoft Connect](https://connect.pebbleloft.com/en/plan-cost/) already offers comparable English-language internet and mobile calculations. BillCheck's first positioning test is Hebrew and English, a shared interface for several categories, and local print/CSV.
- A PDF compression site competes with [Adobe's free compressor](https://www.adobe.com/acrobat/online/compress-pdf.html). A résumé builder faces [Europass](https://europass.europa.eu/en/create-europass-cv). Both have broad audiences, but a small launch would need more product work to offer a strong reason to switch.

## Simulations

## Affiliate programs screened

- [Quantum Fiber through CJ](https://public.cj.com/signup/publisher?advertiserId=5240294) lists $50 per installed internet sale. It requires an active CJ publisher account and targets customers in its US service area. Its published rate cannot be applied to Hebrew traffic or assumed to be the effective rate for this site.
- [Airalo through Impact](https://www.airalo.com/m/resources/airalo-affiliate-program) says joining is free and lists a standard 10% commission, subject to promotional method and successful referral. Travel eSIMs would require a dedicated comparison that accounts for included data, validity and top-ups. A $20 purchase at that standard rate would yield $2 before payment-related adjustments. This is a secondary opportunity, pending a suitable tool and acceptance.
- The launch pages are public at [BillCheck](https://billcheck-il.netlify.app/). The sitemap and canonical URLs support discovery. Treat impressions, qualified visits and approved transactions as separate milestones.

## Scenario results

The three example quote pairs are synthetic. Run `node scripts/billcheck-scenarios.cjs` from the repository root for the 3-, 12-, and 24-month comparisons and revenue sensitivity. The example internet promo wins over 3 months and loses over 12 and 24.

The first potential revenue channel is a disclosed referral to a suitable internet or mobile provider after a comparison. Start with one market, verify the partner has a no-upfront-cost program and accepts this site, and obtain the owner's approval before signing any agreement or adding a tracking link. A referral relationship and its placement must not change calculation results. No tracking, checkout, placements or revenue claims are active.

For 500, 3,000 or 15,000 qualified monthly visits, modeled referral click rates are 3%, 6% and 8%, modeled click-to-approved-sale rates 2%, 3% and 4%, and illustrative per-sale payouts $15, $20 and $25. Expected monthly gross revenue is $4.50, $108 and $1,200. These are assumptions, including the payout, not traffic, conversion or income forecasts. Zero traffic or partner approval means zero referral revenue. The first evidence to collect is whether search queries or shared examples bring relevant users and whether an eligible program actually accepts the site.
