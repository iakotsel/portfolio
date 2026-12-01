---
title: "Fusion MVP: a virtual data lake in eight weeks"
company: "DTACT"
domain: "Data platform · 0→1"
role: "Product Manager"
timeline: "8 weeks (~8 sprints)"
team: "2 full-stack engineers, 1 infra engineer, 2 staff engineers (part-time)"
headline_result: "€1M pilot"
card_summary: "An EU-made, virtual-first data lake: query data where it lives, without heavy pipelines or US lock-in."
chips: "€1M pilot, €10M+ pipeline"
---

<!-- Everything below is published. Lines containing TODO are hidden. Confidential detail (strategy, architecture, partner name and tools) lives only in interview-prep/fusion-mvp.md. -->

## TL;DR
Built and shipped the DTACT Fusion MVP in eight weeks: a virtual-first data lake on top of the existing Fusion engine. Parallel testing with a strategic customer converted into a €1M pilot contract and unlocked a €10M+ pipeline.

**Connect once. Query where it lives. Control who gets it. Made in the EU.**

## 1. Problem
Incumbent data platforms need many consulting hours for implementation and change management, specialist hires or retraining, and they lock teams in, which makes migration hard. Most options are US-based, leaving the EU market with very few alternatives.

Our launch partner ran two paid data platforms alongside many internal data solutions. Every new project carried overhead and cognitive load, data experts were hard to move between tools, and getting from raw data to a usable dashboard or application took **months**.

**Problem statement:** "Data teams need a way to turn data from many systems into dashboards and applications without new specialists, extra pipelines or another lock-in, because today it takes months and ties experts to individual tools."

## 2. Why this, why now
- **Data sovereignty:** EU organisations want control over where their data lives and who can reach it.
- **AI needs governed data:** AI agents need access to company data, with control over who gets what.
- **A proven need:** we identified it six months before the MVP was assigned. By the time the build started, many of the screens and user stories were already designed and validated with existing DTACT customers in cybersecurity.
- **Business case:** eight weeks of a small team, reusing existing code and infrastructure, against a paid pilot with a strategic partner.

## 3. Target audience
- **Launch customer:** a strategic partner of DTACT, on a paid pilot.
- **Primary users:** tech-savvy data analysts and data engineers.
- **Secondary user:** the admin who invites the team and decides who gets which data.
- **How I learned:** before the build, I validated screens and user stories with existing DTACT customers in cybersecurity. During the pilot, I held weekly check-ins with the partner.
- **What the pilot taught us:** the MCP access layer could do more than share data. It could also build new connectors and custom apps, which we shipped as a beta after internal testing and UAT with the partner.

## 4. Stakeholders
| Stakeholder | What they needed | How I involved them |
|---|---|---|
| Leadership team | An MVP in two months for a strategic partner | Regular demos and alignment |
| Launch partner | A working platform on their own data | Weekly check-ins, UAT on new features |
| Staff engineers | A clear problem to de-risk | Spikes on the riskiest parts, architecture decisions |
| Engineering team | Clear epics and stable priorities | Epic planning, user stories, sprint planning |
| Design | A clear picture of each user problem | I explained the user problems behind every screen |

**My role:** I decided which parts of the existing architecture we would reuse, planned all the epics, and drove the designs by explaining user problems to designers and engineers.

## 5. What we measure
| Metric | Type | Definition | Target |
|---|---|---|---|
| Activation | Primary | A key user connects a first source and queries it | Within the first session |
| Platform stability | Guardrail | Uptime, failed queries, CPU and RAM usage | Green throughout the pilot |
| Partner satisfaction | Leading | Weekly check-ins: blockers, requests, sentiment | Blockers resolved fast |
| Pilot conversion | Outcome | The paid pilot becomes a contract | Contract signed |

Activation proved the core promise: from a raw source to a query in one session, against months with existing tools. Stability was the condition for trust, because the partner would only run business-critical processes on a platform that stays up. Weekly check-ins surfaced blockers before they became reasons not to sign. Together they turned the paid pilot into a **€1M contract**.

## 6. Approach
An EU-made, virtual-first data lake: query data where it lives, skip the heavy pipelines and storage, apply permissions, and expose it through an API that tools like Claude Code, Postgres and OData clients speak natively.

@include partials/fusion-diagram.html

- **Connect:** every source is connected once, with secrets managed centrally. Data stays where it lives unless a copy is needed; streamed data is indexed so it can be queried right away.
- **Manage:** tag data, query it with PostgreSQL, build materialised views, and watch data health and audit logs.
- **Access:** decide who sees what by role or group, and share data through tools teams already use: MCP, Postgres, an HTTP API, and BI tools.

- **Key decision:** reuse existing code, infrastructure and features wherever possible. That is what made eight weeks possible.
- **Constraint:** SaaS only for the MVP. Everything was built containerised, so self-hosted deployment could follow without a rebuild.
- **Out of scope:** self-hosted deployment, more than 10 connectors, and more than one access connector.

## 7. Delivery
- **Plan:** about eight one-week sprints. Epics: new infrastructure reusing existing code; a connector marketplace; the MCP access connector; the manage and query screens; a spike on access controls; and platform observability and monitoring.
- **MVP scope:** 10 connectors (e.g. MySQL, S3, an ingest endpoint, file upload), a manage and query layer with basic access control, and one access connector.
- **Biggest risk:** fine-grained access control at schema level. It moved to a later release.
- **Context:** the team was growing while we built.

## 8. Example user stories
- As an admin, I want to control which user gets access to which data, viewed per user and per data set, so that people only see what they should.
  - Acceptance: Given a user without access to a schema, when they query it, then the query is refused and the attempt is logged.
- As a data engineer, I want a step-by-step workflow to connect a new source such as MySQL, including a connection test, so that I can connect it without help.
  - Acceptance: Given valid details, when I test the connection, then I see success and can save the source. Given wrong credentials, I see which field failed.
- As the PM and an engineer of the product, I want to know at any moment whether the platform is live and healthy, so that we can act before an issue hits the business-critical processes our clients run on it.

## 9. Results
- **8 weeks** from idea to shipped MVP
- **€1M** pilot contract from parallel testing with a strategic customer
- **€10M+** pipeline unlocked

## 10. Learnings and what I'd do next
- **One room, every week.** Ambitious goals on tight timelines need constant alignment. Next time I'd run one weekly alignment and UAT session with the whole leadership team, instead of separate demos, so concerns surface once and in the open.
- **Plan for a growing team.** New team members slow a team down for a while. I'd agree a capacity-adjusted plan with leadership upfront.
- **Measure satisfaction, not just hear it.** I'd add a short scorecard to each check-in (confidence to roll out, top blocker, what got easier), track usage per user, and watch how long blockers stay open.
