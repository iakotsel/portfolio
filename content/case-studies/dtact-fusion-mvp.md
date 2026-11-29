---
title: "Fusion MVP: a virtual data lake in eight weeks"
company: "DTACT"
domain: "Data platform · 0→1"
role: "Product Manager"
timeline: "8 weeks"
team: ""                  # TODO: team size and roles
headline_result: "€1M pilot"
card_summary: "An EU-made, virtual-first data lake: query data where it lives, without heavy pipelines or US lock-in."
chips: "€1M pilot, €10M+ pipeline"
---

<!-- Everything below is published. Lines containing TODO are hidden until you replace them; a section with only TODO lines is hidden. -->

## TL;DR
Built and shipped the DTACT Fusion MVP in eight weeks: a virtual-first data lake on top of the existing Fusion engine. Parallel testing with a strategic customer converted into a €1M pilot contract and unlocked a €10M+ pipeline.

## 1. Problem
Data providers require heavy ETL pipelines and complex implementations, plus vendor lock-in, and most options are US-based, leaving the EU market with very few alternatives.

TODO: who felt this most (which role at the strategic customer), and what it cost them: weeks to onboard a source, € in pipeline/storage, a project that stalled.
TODO: problem statement: "[Users] need a way to [job] because [pain], which today costs [impact]."

## 2. Why this, why now
TODO: company goal: what DTACT needed in that period (new revenue line? reduce dependence on Cyber? investor story?) and why Fusion went ahead of other bets.
TODO: opportunity size: how many target customers / what deal size; how the €10M+ pipeline figure was built.
TODO: why now: EU sovereignty / US lock-in concern; the trigger (customer ask, regulation, competitor move).
TODO: options considered: classic ETL + warehouse, partner with an existing vendor, or don't build. Why virtual-first won.
TODO: business case: 8 weeks of team effort against a €1M pilot and €10M+ pipeline.

## 3. Customers and what I learned from them
TODO: primary user: who at the strategic customer touches Fusion day to day (data engineer, analyst, security officer?).
TODO: how I learned: calls, workshops, watching them try to connect a source, parallel testing.
TODO: the insight that changed the product, e.g. something they said during parallel testing that changed scope.

## 4. Stakeholders
TODO: table: strategic customer, engineering, leadership, sales. What each needed, how you involved them.

## 5. What we measure
TODO: primary: e.g. time from contract to first query on customer data.
TODO: leading: e.g. sources connected, queries run per week during parallel testing.
TODO: guardrail: e.g. query latency, permission errors (zero data leaks).
TODO: business: pilot conversion (€1M), pipeline (€10M+).
TODO: a decision the data changed during the 8 weeks.

## 6. Approach
An EU-made, virtual-first data lake: query data where it lives, skip the heavy pipelines and storage, apply permissions, and expose it through an API that tools like Claude Code, Postgres and OData clients speak natively.

@include partials/fusion-diagram.html

- **Virtual first:** query data where it lives instead of copying it, so customers skip heavy pipelines and storage.
- **Permissions in the path:** access rules are applied centrally, before anything leaves through the API.
- **Speak existing tools:** one API that Claude Code, Postgres and OData clients already understand.

TODO: key decision and trade-off: what virtual-first gave up (e.g. performance on very large joins?) and why that was acceptable.
TODO: constraint: the 8-week deadline, and building on the existing Fusion engine.
TODO: out of scope for the MVP, and why.

## 7. Delivery
TODO: how 8 weeks were cut: milestones, what shipped first, when the customer started parallel testing.
TODO: biggest risk or dependency and how you handled it.
TODO: one thing that went wrong.

## 8. Example user stories
TODO

## 9. Results
- **8 weeks** from idea to shipped MVP
- **€1M** pilot contract from parallel testing with a strategic customer
- **€10M+** pipeline unlocked

## 10. Learnings and what I'd do next
TODO
