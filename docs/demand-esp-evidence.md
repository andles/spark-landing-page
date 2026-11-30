# Demand ESP landing-page evidence

Approved by the site owner in the landing-page review on 2026-09-14, including the instruction to commit and push to origin/main. Demand ESP (with a space) is the approved forecasting brand. The hero remains unchanged.

## Engine version disclosure

Both the 30% and 17% figures come from one run measured on 2026-11-25 on product tree `aa8d17dd2` (`develop` on 2026-11-20, released to production in `main`), server tree `f2554561`, run `IOWA-FINAL-modeA-remeasure-202611-v1`. The site owner approved replacing the September figures on 2026-11-30. The "How we measured it" disclosure says the figures were "measured in November 2026 on the version of our forecasting engine released that month". The rule that picks these two numbers was fixed before the run (monorepo `benchmarks/demandiq/docs/28-freshretailnet-lt-and-iowa-remeasure.md`, Part C) and the claim ledger rows are A5 and A8 in `docs/05-claim-ledger.md` there.

History: the 19% and 12% figures published from 2026-09-14 to this change came from build `9e710d402` (product base `9e2e1b8ca`), run `IOWA-FINAL-modeA-postfix-v1`: Spark WAPE 0.2202 vs Naive 0.2710 (18.7%), and $4.116M vs $4.671M on hand (11.9%).

## 30% lower forecast error

Source: Spark benchmark program, monorepo branch `claude/project-thread-2aq1mv` (commit `9f23daf3a`), `benchmarks/demandiq/results/IOWA-FINAL-modeA-remeasure-202611-v1/analysis/tables.json`, `by_horizon["6"]`.

Retrospective public Iowa wholesale-invoice cohort: the same 799 items and holdout as September (the prepared series file is byte-identical, sha256 `3aee6632...696c`), six-month forecast horizon, one eligible forecast origin. Spark pooled WAPE: 0.1886. Last-month (Naive) WAPE: 0.2710. Relative reduction: `(1 - Spark / Naive) * 100 = 30.4%`, rounded to 30%. Not a 30-percentage-point reduction. Spark is below Naive at every horizon from 1 to 6. No confidence interval at h=6 (one origin). At h=1..3 the item-cluster bootstrap shows Spark better than naive, seasonal naive, moving averages and Croston, and tied with SES, ETS, Theta, TSB and the ensemble, so the page makes no claim of superiority over all methods.

## 17% less inventory

Source: the same run's `sim/matched_service_0.98.md`. 400 public-data items, matched interpolated 98% fill rate, same order-up-to policy and safety stock for every method, 14-day lead time, lost sales, uniform $12 unit cost. Average on-hand cost approximately $3.870M for Spark versus $4.671M for last-month forecasting, 17.2% lower (with a 4-day lead-time sigma, 15.4%). Seasonal naive ($3.60M), MA6 ($3.84M) and TSB ($3.87M) needed slightly less inventory than Spark, so the claim names last-month forecasting only. No confidence interval. This measures a simulation, not realized customer savings; the on-page footnote and disclosure retain this distinction.

## Under one hour to forecast

Removed from the proof cards on 2026-11-30 (site owner's decision) in favour of the hidden-demand card below. The attestation stays on record if the claim is used elsewhere.


Source: site owner's explicit attestation on 2026-09-14 of a completed onboarding flow using real customer data, from export files to a working forecast. Owner authorized the claim and removal of the internal-test qualifier. No customer identity or data is published. Timing logs and dataset details were not supplied in this review; no universal timing guarantee or purchasing-completion claim is made.

## Branding and media

Source copy, Fishbowl video narration, metadata, visible transcript, and captions use Demand ESP. The approved September 14 media refresh replaces the old homepage inside the original hero video’s laptop shot with a fitted current-brand layout, preserving the original soundtrack and runtime. The outgoing swipe moves the laptop and replacement display together. The Fishbowl video uses fresh synthetic Northstar demo charts and continuous ESP pronunciation. Final media is referenced through new filenames to avoid stale cached playback. Intermediate review drafts are not deployed.

## 8x more lost sales recovered

Approved by the site owner on 2026-11-30 as the first proof card, replacing "Under 1 hour".

Source: spark-monorepo `benchmarks/demandiq/results/FRNLT-hidden-v1/summary.json`, `A2_replication` (protocol `docs/28-freshretailnet-lt-and-iowa-remeasure.md`, Part A, pre-registered 2026-11-21). 20,989 fully in-stock 30-day windows from FreshRetailNet-LT (CC BY 4.0). In M1, about 20.2% of demand was removed with another product's real stockout hours. The hour-of-day profile correction (E3) recovered 97.1% of the removed demand and the day rule (E1) recovered 12.2%: 7.92 times as much, shown as 8x. In M2 (calibrated sell-out, 20.1% removed), E3 recovered 64.1% and E1 0.0%. The disclosure gives both. Across all 239,924 natural 30-day blocks, stockouts hid an estimated 21.8% (E3) to 24.7% (E2) of demand.

E3 is the method the product ships as SPA-2307 `InStockDayEquivalents`. It applies only when the tenant's hour profile passes `InStockHourProfilePolicy`: at least 200 sale events in the last 28 days, with no single hour holding more than half of demand. Batch-stamped imports keep the day rule. The disclosure says so. It is a controlled test on public data, not a customer result, and it makes no claim about other vendors' tools. The bar-chart version (`StockoutCorrectionProof`, still missing: 20%, 18-20%, 1-7%, the absolute M1/M2 biases) is on the reduce-stockouts page.
