# Site content

The source text for the portfolio. Fill these in; the site pages are built from them.

| File | Becomes |
|---|---|
| `about.md` | The About me section on the home page |
| `ways-of-working.md` | The Ways of working & culture page |
| `case-studies/_template.md` | The PRD-style structure every case study follows |
| `case-studies/dtact-fusion-mvp.md` | Case study: Fusion MVP |
| `case-studies/dtact-ai-alert-triage.md` | Case study: AI assistant for cybersecurity alerting |
| `case-studies/tesla-amortisation-tool.md` | Case study: amortisation tool |
| `case-studies/tesla-polish-receipts.md` | Case study: Polish payment receipt issuing |
| `case-studies/tesla-tax-reconciliation.md` | Case study: tax reconciliation discrepancies |
| `writing/_template.md` | One file per article: copy it, fill the header |
| `writing/the-power-of-a-clear-vision.md` | The existing Notion article |

**Articles on Notion:** run `node scripts/sync-notion.js` before the build to copy each Notion page's title (and its date, if the file has none) into the markdown. It needs a `NOTION_TOKEN` from a Notion integration that the page is shared with; setup steps are at the top of the script. Without a token it skips quietly, and the markdown title is used.

To add an article: copy `writing/_template.md`, name it after the title (`my-article-title.md`), and fill in the header. With a `url`, the list links out to it. Without one, write the article below the header and it gets its own page. The home page shows the three newest; the Writing page shows all of them, filterable by topic.

## Rules for filling them in

- **Truthful scope.** Write "I" only for what you did yourself. Use "we" or "the team" for the rest.
- **Match the CV.** If a number here differs from the CV, the CV wins (or update both).
- **Keep it public-safe.** No client data, internal system names you can't share, or confidential figures.
- Lines marked `TODO` are what's still missing. Lines under **Known** are already confirmed by the CV or the current site.
