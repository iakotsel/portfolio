---
title: "Polish payment receipt issuing"
company: "Tesla"
domain: "Payments compliance"
role: "Senior Software Product Manager"
timeline: ""              # TODO (within Aug 2023 – July 2024)
team: ""                  # TODO
headline_result: "$120k/month avoided"
card_summary: "Poland requires a fiscal receipt for every transaction within a fixed window. Missing one carried sanctions."
chips: "$120k/month avoided"
---

## TL;DR
Launched a payment receipt issuing product for the Polish market, ensuring regulatory compliance and saving Tesla $120k a month in potential VAT sanctions.

## 1. Problem
Poland requires a fiscal receipt per transaction, on certified hardware, within a fixed window. Missing them carried sanctions.

TODO: scale (receipts a day / month), and how it was handled before.
TODO: problem statement.

## 2. Why this, why now
TODO: the trigger: regulation change, audit finding, or market growth in Poland.
TODO: how the $120k a month exposure was calculated.
TODO: options considered: manual issuing by local staff, an off-the-shelf fiscal printer service, build the integration.

## 3. Customers and what I learned from them
TODO: who is the user here: Polish customers receiving receipts, local finance / tax team, store or delivery staff?
TODO: how I learned: talks with the tax team, the partner, Polish legal requirements.
TODO: the insight: e.g. an edge case (refunds, split payments, duplicates) that changed the design.

## 4. Stakeholders
- **Polish tax authority:** the receipts are connected with and monitored by the Polish government.
- **Integration partner:** validates the data and prepares receipts for print.

TODO: internal stakeholders: tax, payments, engineering, legal. What each needed, how you involved them.

## 5. What we measure
TODO: primary: share of transactions with a receipt issued inside the legal window.
TODO: leading: failed / rejected receipts per day, time to fix.
TODO: guardrail: duplicates (two receipts for one payment).
TODO: business: sanctions exposure avoided ($120k a month).

## 6. Approach
Tesla-side customer, order and payment data is joined, validated, deduplicated and formatted, then handed to the partner integration, which validates and prepares receipts for print, connected with and monitored by the Polish government.

![Flow diagram: Tesla-side data is joined, validated and formatted, then handed to the partner integration, connected with and monitored by the Polish government](assets/tesla_polish_gov_fiscal_receipts.drawio.png)

TODO: key decision and trade-off (e.g. partner vs build).
TODO: constraint: the legal window, certified hardware.
TODO: out of scope.

## 7. Delivery
TODO: deadline, partner dependency, how failures were monitored after launch (SLA with partner?), what went wrong.

## 8. Example user stories
TODO

## 9. Results
- **$120k a month** in potential VAT sanctions avoided

## 10. Learnings and what I'd do next
TODO
