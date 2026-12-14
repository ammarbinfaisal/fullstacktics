# JOURNEY.md — fullstacktics.com

Positioning (2026-12-14): **AI assistants + workflow automation, for any business.** RAG
assistants over the client's own documents, WhatsApp/web agents that call tools and hand off to a
person, and n8n / Make automations between the tools a business already uses. Supersedes the
SEO/PPC/web/design positioning (2026-11-15), which is dropped from the page entirely, as well as
the earlier 2026-09-03 and 2026-08-13 docs in `.design-foundations/plans/` (dated records, not
live spec).

---

## Job

**Job story:** When my team spends its day answering the same enquiries and retyping the same
data, I want to see that someone can automate it without making things up or locking me in, so I
can decide whether a 15-minute call is worth it.

**Binding constraint: anxiety** ("AI will say something wrong to my customers", "it's hype", "we'll
be locked in"). The page answers with mechanisms (citations, a test set before launch, human
handoff), a concrete trace of one run, and ownership terms (accounts and keys in the client's name).

**Proof status (be honest about it):** the WhatsApp agent is built but not yet live for a client.
Until it is, the page describes it in text and shows only a trace labelled as an illustration.
Make no claims that it runs for Tameer, Rockvest, or anyone else. When a pilot goes live, add it to
Work with numbers you can produce on request.

## Section order

Each section's `data-station` matches a `data-chapter` in the agent trace (see README).

| # | Section | `data-station` | Job |
|---|---|---|---|
| 1 | Hero | hero | Messages + copy-paste → flow; CTA → email, secondary → `#services` |
| 2 | Capability strip (6) | (none) | Knowledge assistants · WhatsApp agents · n8n · Make · CRM and Sheets sync · Human handoff |
| 3 | Where time leaks (3) | leaks | Slow first reply · answers buried in PDFs · data retyped into three tools |
| 4 | Services (4) | services | Knowledge assistant, Messaging agents (Assist) · Workflow automation, Integrations + handover (Automate) |
| 5 | Inside an agent | agent | Message → Retrieve → Tool call → Reply → **Person, if needed** |
| 6 | Work | work | Websites we built (Tameer, Rockvest, The Pure Shilajit, Abdul Samad Wani), labelled as sites, not automation |
| 7 | Approach (4) | approach | Map · Test set first · Person in the loop · Hand over in your name |
| 8 | Contact | contact | 15/30 min booking, email |

**Work section:** `assets/work/*.jpg` are 1200x750 homepage captures. Add testimonials or
automation case studies only with wording and numbers the client has approved.

**Agent trace:** a sample run, labelled "for illustration, not a real customer" in the terminal
itself. It must not show numbers that read like results (response times, conversion rates).

## SEO (the site is its own case study)

Canonical, OG tags, `ProfessionalService` JSON-LD, `robots.txt`, `sitemap.xml`, SVG favicon, lazy
images with explicit dimensions (no CLS). Update `sitemap.xml` `lastmod` when content changes.

## Exits

Email `ammar@fullstacktics.com` (header, hero, contact card, footer); `cal.com/ammarbinfaisal/15min`
and `/30min` once, at contact.

---

## Visual DNA

**Aesthetic direction: editor / terminal.** Gruvbox (2026-12-14), the palette of the editors
our audience's developers already use. It is warm, low-glare and retro without being a costume.
The pinned agent trace is the page's one moving part, and it shows the product itself (a run of
an agent) rather than decoration. A 3D Blender stage (fluid in clay channels) was built and
removed on 2026-12-14: it was too much motion for what it said.

**Themes:** System (default) / Light / Dark. The header switch writes `localStorage.theme`, and an
inline head script applies it before paint. Dark tokens are duplicated in `styles.css` for
`[data-theme="dark"]` and `prefers-color-scheme: dark`, so edit both.

**Hierarchy ladder (Kadavy ch. 7):** white space → size → weight → colour. Orange (`--accent`) is
for eyebrows, links and the primary button only. Yellow marks the `h1` highlight and the
numbered badges. Red (`--warn`) appears only on the "where time leaks" cards.

**Focus:** `--focus-ring` is Gruvbox blue (`#076678` light, `#83a598` dark). No other UI element
uses blue, so focus can't be confused with hover.

**Contrast contract (verified 2026-12-14, on `--bg` unless noted):**

| Pair | Light | Dark | Min |
|---|---|---|---|
| `--text` | 10.22 | 10.75 | 4.5 |
| `--muted` | 7.78 | 8.59 | 4.5 |
| `--soft` (text-safe) | 5.74 | 5.30 | 4.5 |
| `--soft` on `--surface` | 5.92 | 4.72 | 4.5 |
| `--accent` | 5.40 | 5.84 | 4.5 |
| `--on-accent` on `--accent-solid` | 5.40 | 5.84 | 4.5 |
| `--line-strong` (control borders) | 3.24 | 3.03 | 3.0 |
| terminal syntax colours on `--term-bg` | ≥ 4.5 | ≥ 5.9 | 4.5 |

> Gruvbox light's stock `fg4` (`#7c6f64`, 4.29:1), `green` (`#79740e`, 4.42:1) and `yellow`
> (`#b57614`, 3.43:1) fail 4.5:1 as text on the light ground. `--soft` uses `fg3` instead, and the
> terminal uses darkened green/yellow. Don't "restore" the stock values.

**Layout:** content sits in a left column (`--content`, 32rem). On ≥1100px the agent trace is
pinned in the right column. Rounded panels and pill chips are kept from the previous theme.

**Fonts:** Jost (display + body) and Intel One Mono (eyebrows, labels, numbers, terminal).

---

## Voice

Voice is stable across the page; tone does not vary (no error/success/celebration moments on a
static marketing page). Four attributes, each with its out-of-range expression
(Podmajersky: concrete adjectives, not vague ones):

| Attribute | In range | Out of range |
|---|---|---|
| **Direct** | "We deploy it, watch it, and fix what breaks." | "We'd love to explore how we might help." |
| **Specific** | "Hybrid search with reranking, and citations back to source." | "Enterprise-grade AI transformation." |
| **Unhyped** | "Agents that do bounded work." | "Autonomous, cutting-edge, 10x." |
| **Falsifiable** | "We build the eval set before we touch the system." | "We follow best practices." |

**Scannability (Redish):** every `h3` is a noun phrase that survives being read alone; every body
paragraph front-loads its subject in the first four words; no paragraph exceeds two sentences.

**Ban-list applied (deceptive-patterns):** no fabricated social proof, no manufactured scarcity
("limited slots"), no manufactured urgency (countdowns, "book before"), no confirmshaming on the
CTA, no metric the team cannot produce on request, and no claim about model capability that the
harness cannot demonstrate in a trace.
