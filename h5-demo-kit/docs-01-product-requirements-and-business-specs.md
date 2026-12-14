# Product Requirements & Business Specs — Complete Reusable Playbook

> **How to use this file with an AI**  
> Paste this entire document into a new project chat and instruct:  
> *“Using docs-01 as the only product-doc standard, generate the full product/business handbook set for {PRODUCT}. Mark every claim with a fact level. Do not invent metrics. Separate Demo from Production. Output one Markdown file per handbook below.”*  
> Then feed `docs-02` and `docs-03` in the same session (or next turns) so technical and test docs stay aligned.

**Language of generated project docs**: match the product’s working language (often Chinese for CN teams). **This playbook stays English** so it is portable across repos.

**This playbook is NOT the product PRD.** It is the **meta-spec**: what to write, how to structure it, required fields, templates, anti-patterns, and acceptance checks so another AI or human can produce a complete suite without guessing.

---

## A. Mission of the “Product & Business” pillar

Answer, for every stakeholder:

| Question | Product/business docs must answer |
|---|---|
| Who is it for? | Personas, roles, eligibility |
| What problem? | Goals, non-goals, success criteria (no fabricated KPIs) |
| How does the user succeed? | Primary journeys, branches, failure recovery |
| What appears on screen? | Entries, fields, states, validation, empty/error |
| What are the rules? | Permissions, quotas, approvals, retention, pricing, confirmation gates |
| What is out of scope? | Explicit exclusions; removed features must not reappear |
| What do we tell users legally? | Privacy/AI disclosures at **requirement** level |

**Must NOT live here**: API path dictionaries, class names, deploy commands, step-by-step test cases (link to docs-02 / docs-03).

---

## B. Non-negotiable writing rules (copy into every generated doc’s header policy)

1. **One handbook = one primary job.** Do not merge interaction specs into billing, or legal into admin RBAC product pages.  
2. **Fact levels** (use exactly these tokens unless the project defines a mapping table):  
   - `SOURCE-VERIFIED` — production/source evidence exists  
   - `DEMO-VERIFIED` — prototype/demo proves UX only  
   - `TARGET-NEW` — planned, not done  
   - `NEEDS-CONFIRM` — blocked on decision, DDL, vendor, or env proof  
3. **Demo ≠ Production.** Mock, localStorage, fake pay, rule-based “AI” must be labeled.  
4. **Single documentation root.** One `docs/README.md` (or equivalent) is the only formal index.  
5. **Stable IDs.** Page IDs, requirement IDs, and handbook filenames do not change meaning after publish.  
6. **No chat-as-source-of-truth.** Decisions go into handbooks + revision log.  
7. **Do not invent user metrics** without a measurement plan and baseline. Prefer event definitions over vanity numbers.  
8. **Confirmation gates.** Anything that becomes durable user data (assets, memory, published config) must state whether user/admin confirmation is required.  
9. **Domain isolation.** Learning/AI sessions vs social/IM vs billing must not silently share context or storage semantics.  
10. **Destructive actions** always specify: confirm UI, irreversibility, what is deleted vs retained, and audit need.

---

## C. Recommended handbook set (generate these files)

Suggested English filenames (adapt numbering; keep order stable):

| File | Purpose |
|---|---|
| `docs/README.md` | Sole index; version; fact-level legend; links to all handbooks |
| `docs/01-baseline-requirements.md` | Current shipped baseline: flows, limits, historical decisions |
| `docs/02-next-version-requirements-and-rules.md` | Next version goals, rules, scope rulings |
| `docs/03-page-entry-and-interaction-specs.md` | Per-page interaction; global entries; shared states |
| `docs/04-domain-object-lifecycles.md` | Profile/assets/memory/orders/etc. create→use→delete |
| `docs/05-ai-or-automation-business-specs.md` | Task types, context policy, prompt versioning (business view) |
| `docs/06-membership-billing-and-ledger.md` | Catalog, pay, quota, refund, invoice, reconciliation |
| `docs/07-social-collaboration-and-content-governance.md` | Relations, messages, media, moderation, retention |
| `docs/18-user-agreements-privacy-and-ai-notices.md` | Disclosure requirements mapped to features |
| `docs/22-admin-console-product-and-permissions.md` | Admin roles, screens, high-risk ops (product view) |

Small teams may merge 04+05 or 06+07, but **must keep section headings** so nothing is skipped. Never merge 03 into 02.

---

## D. Universal document header template (paste at top of every handbook)

```markdown
# {Handbook title}

**Audience**: {product / design / eng / QA / ops / legal}
**Doc role**: {one sentence — what this file uniquely owns}
**Product / version**: {name} · {semver or codename}
**Client build / UI ver**: {if any}
**Date**: {YYYY-MM-DD}
**Fact-level legend**: SOURCE-VERIFIED | DEMO-VERIFIED | TARGET-NEW | NEEDS-CONFIRM
**Related**: [02](...) · [03](...) · tech [08](...) · test [23](...)
**Delivery posture**: Demo capabilities → see Demo boundary handbook; Production → only SOURCE-VERIFIED

---
```

**Revision log** (bottom of every file):

```markdown
## Revision history
| Date | Author | Change |
|---|---|---|
| YYYY-MM-DD | | Initial |
```

---

## E. Handbook deep specs + copy-paste skeletons

### E1. `docs/README.md` (index)

Must include:

- One-paragraph product positioning  
- Current Demo vs Production version lines  
- Fact-level legend  
- Table of all handbooks with one-line duty  
- Engineering boundary map (repo names only; details in docs-02)  
- “How to update docs” (change request → edit owning handbook → update trace matrix in docs-03)  
- Commands for doc link audit if any  

### E2. Baseline & next-version requirements (`01` / `02`)

**Required sections:**

1. Background & goals  
2. Users & personas  
3. Roles & data ownership  
4. In scope / Out of scope (table)  
5. Removed features (must not return via new entries)  
6. Primary journeys (3–7) with step lists or mermaid  
7. Business rules & state machines (quota, authz, moderation…)  
8. Confirmation gates (what needs user confirm before persistence)  
9. Success criteria & analytics event dictionary (no fake conversion rates)  
10. Dependencies & assumptions (login vendor, pay, model vendor…)  
11. Open questions (`NEEDS-CONFIRM`, owner, due date)  
12. Acceptance criteria in business language  

**Skeleton:**

```markdown
# {Product} {Version} Requirements & Business Rules

## 1. Background and goals
### 1.1 One-line positioning
### 1.2 Goals for this version
### 1.3 Non-goals

## 2. Users and scenarios
| Persona | Need | Primary success |

## 3. Roles and ownership
| Role | Can do | Cannot do | Owns data |

## 4. Scope
| In scope | Out of scope | Fact level |

## 5. Removed / deprecated capabilities
| Capability | Rule | Replacement |

## 6. Core journeys
### Journey A — {name}
1. …
Preconditions: …
Postconditions: …
Failure modes: …

## 7. Business rules
### 7.1 Authentication & session (product behavior)
### 7.2 Quota / entitlement
### 7.3 Content moderation (user-visible outcomes)
### 7.4 Domain isolation rules

## 8. Confirmation gates
| Object | Draft/candidate | Becomes official when | Who confirms |

## 9. Success criteria & events
| Event name | When fired | Properties | Notes |

## 10. Dependencies
## 11. Open questions
| ID | Question | Options | Impact | Owner | Due |

## 12. Business acceptance criteria
- [ ] …
```

### E3. Page entry & interaction specs (`03`) — highest detail bar

This handbook is the **shared language for design, frontend, and QA**. Incomplete 03 causes most “is this a bug?” fights.

#### E3.1 Global front-matter (required before any page)

1. **Confusable concepts table** (e.g. History vs Memory; Learning chat vs Social chat)  
2. **IA**: top bar, tabs, settings entry rules  
3. **Session-type isolation** rules  
4. **Global reusable UI states** (minimum five patterns):

| Component | When | Copy rules | Actions | Cleanup |
|---|---|---|---|---|
| EmptyState | list length 0 | first-empty vs filter-empty | CTA / reset filters | no fake rows |
| Loading/Skeleton | >150ms pending | skeleton vs button spinner | disable double-submit | cancel on unmount |
| NetworkErrorRetry | timeout/5xx/offline | no stack traces | retry same idempotency key | keep drafts |
| QuotaGuard | insufficient entitlement | show remaining + upgrade | keep draft | return path after purchase |
| SessionReplacedModal | kicked / token revoked | non-dismissible | stop media/streams; clear secrets; re-login | |

5. **Global entry & button master table** (every clickable control):

| Area | Control | Login gate | Destination / behavior | Params / API (fact level) | Idempotency / anti-double-tap | Errors | Version |

#### E3.2 Per-page / per-modal template (repeat for every screen)

```markdown
### {PAGE_ID} — {Title}
**Screenshot ref**: {path or ID}
**Purpose**: …
**Entry**: how user arrives
**Preconditions**: auth, entitlement, prior steps
**Visible structure**: regions and controls
**Fields**:
| Field | Type | Required | Default | Validation | Error copy |
**Primary actions**:
| Action | Result | API/event | Idempotency |
**States**: empty / loading / success / error / forbidden / quota
**Exceptions**: offline, timeout, partial failure, concurrent edit
**Leave / back**: unsaved prompt? landing page?
**Theme / a11y / responsive notes**: …
**Fact level**: DEMO-VERIFIED | SOURCE-VERIFIED | TARGET-NEW
**Open issues**: …
```

#### E3.3 Writing rules for 03

- Prefer “User does X → System does Y”.  
- One field definition; other pages reference it.  
- Deep links and query params documented.  
- Dark mode / safe-area only when behavior changes.  
- Every AI or pay entry must reference QuotaGuard / pay compliance notes if relevant.

### E4. Domain object lifecycles (`04`)

For **each** durable object (User/Learner profile, Asset types, Memory item, Order, Subscription, Device session, Group, Message…):

```markdown
## Object: {Name}
**Definition / non-definition**
**Owner key**: user_id / org_id / learner_id …
**States**: diagram or table (create → active → archived → deleted)
**Who can read/write/delete**
**Soft vs hard delete**; retention
**References & cascade** (what breaks if deleted)
**Demo storage vs production storage**
**Export / user deletion rights**
**Indexes into AI/search** (allowed or forbidden)
**Fact level**
```

**Hard rules to always ask:**

- Does delete remove derived indexes (search, memory projections, review queues)?  
- Can object A be read across accounts? (default no)  
- Is social content allowed into AI memory? (default no unless explicit user action)

### E5. AI / automation business specs (`05`)

Business view only (gateway keys belong in docs-02).

```markdown
## Task catalog
| task_preset_id | task_type | Entry points | Skills needed | Success criteria | Memory policy |

## Per-task card
### {task_preset_id}
- Objective
- Steps (interruptible points)
- Feedback rubric
- Retrieval scope (which personal data)
- Forbidden context sources
- Opening prompt intent (not full secret prompt text if sensitive)
- Output expectations (structured fields)
- Failure / degradation UX
- Fact level
```

Also document:

- Prompt **ownership** (who publishes), version immutability after publish  
- Candidate → official asset confirmation  
- `preview_only` / `real_model_call=false` for demos  

### E6. Membership, billing, ledger (`06`)

Must be reconciliation-grade:

| Topic | Required content |
|---|---|
| Catalog | SKU, price, currency, tax inclusive?, platform rules (e.g. iOS) |
| Order state machine | create → pay → fulfill → refund… |
| Payment authority | webhook/source of truth |
| Wallet / quota | debit order, freeze, expire, FIFO if any |
| Idempotency | keys for pay & invoice |
| Invoice | personal vs business fields; partial refund net amount |
| Demo pay | explicit non-revenue |
| Admin overrides | who can refund / adjust; audit |

### E7. Social / collaboration / governance (`07`)

| Topic | Required content |
|---|---|
| Identity | login vs IM identity |
| Friends | request, accept, block, delete visibility |
| Groups | code, join approval, admin, leave/dissolve |
| Thread list | sort (e.g. recent activity first); mute/block product meaning |
| Messages | original text as source of truth; recall; read; failed retry |
| Voice | keep original audio?; show translation how |
| Translation | original immutable; translation is derived |
| Moderation | nickname/avatar/message; display mask vs storage original |
| Isolation | social ↛ AI history/memory unless explicit save-as-learning |
| Retention | legal minimums; delete timelines |

### E8. Agreements, privacy, AI notices (`18`)

Requirement checklist mapped to features:

| Disclosure topic | Features that trigger it | User-facing need | Owner |
|---|---|---|---|
| Data collected | … | … | legal/product |
| Model / subprocessors | AI features | … | |
| Account deletion SLA | settings | … | |
| Generated content disclaimer | AI chat | … | |

State clearly: this handbook is the **product requirement list**; counsel owns final ToS text.

### E9. Admin console product & permissions (`22`)

```markdown
## Role × permission matrix
| Permission | RoleA | RoleB | RoleC | Notes |

## Screens
### {Admin page}
Purpose / entries / fields / dangerous actions / approval needed

## High-risk operations
| Op | Dual control? | Audit fields | Rollback |
```

Product rule: **hiding a button ≠ authorization**. Backend enforcement is mandatory (docs-02).

---

## F. Worked micro-example (desensitized)

**Confusable concepts**

| Term A | Term B | Difference |
|---|---|---|
| Learning session history | Cloud memory | History = past AI threads; Memory = durable profile/facts user manages |
| AI practice chat | Friend DM | AI uses learner assets; DM must not enter AI memory by default |

**Confirmation gate**

| Object | Candidate | Official when |
|---|---|---|
| Vocabulary asset | AI suggests after dialogue | User taps “Save to vocabulary” |

**Out of scope example**

| Out | Why |
|---|---|
| Class/LMS for schools | Separate B2B line; not this C-end release |

---

## G. AI generation prompt pack (paste-ready)

### G1. Bootstrap index + skeleton files

```text
Using docs-01-product-requirements-and-business-specs.md as the standard:
1) Create docs/README.md index for product {NAME}.
2) Create empty handbooks 01,02,03,04,05,06,07,18,22 with headers and section stubs from the playbook.
3) Fill fact-level legend and “Demo ≠ Production” warnings.
Do not invent SOURCE-VERIFIED claims.
```

### G2. Fill interaction bible

```text
From the current prototype/screenshots/repo UI, write docs/03 using the per-page template and a complete global entry/button table. Mark DEMO-VERIFIED vs TARGET-NEW. List confusable concepts first.
```

### G3. Align with engineering later

```text
After docs-02 exists, add Related links from each product handbook to the owning engineering boundary doc. Do not paste API schemas into product docs—link only.
```

---

## H. Quality gate (reject the handbook set if any fail)

- [ ] Index exists and is the only formal entry  
- [ ] Every handbook has header + revision log  
- [ ] Fact levels used consistently  
- [ ] Demo capabilities never claimed as production  
- [ ] 03 has confusable concepts + global states + entry master table + per-page sections  
- [ ] Durable objects have lifecycle + cascade notes  
- [ ] AI tasks list forbidden context sources  
- [ ] Billing has idempotency + reconciliation language  
- [ ] Social/AI isolation stated  
- [ ] Admin matrix states backend enforcement  
- [ ] Privacy disclosures mapped to features  
- [ ] Open questions have owners and dates  
- [ ] No secrets, no deploy runbooks, no raw test step dumps  

---

## I. Boundary with the other two playbooks

| Content | docs-01 | docs-02 | docs-03 |
|---|---|---|---|
| What user should experience | ✅ | | |
| API fields / gateway keys | link | ✅ | |
| How to test / ship / trace | acceptance bullets OK | | ✅ |

---

## Revision history

| Date | Change |
|---|---|
| 2026-12-14 | Full playbook rewrite: AI-ready templates, required fields, handbook set, gates |
