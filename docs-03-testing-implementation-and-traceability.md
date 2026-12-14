# Testing, Implementation & Traceability — Complete Reusable Playbook

> **How to use this file with an AI**  
> *“Using docs-03 as the only QA/delivery standard, generate the full testing, rollout, and traceability handbook set for {PRODUCT}. Reuse requirement IDs from docs-01 and API/module names from docs-02. Automations ≠ production E2E sign-off. Accounting facts are not undone by code rollback. Every SOURCE-VERIFIED claim in the matrix needs an evidence path.”*

**This playbook defines how to prove correctness, sequence delivery, roll out safely, and keep requirements↔code↔tests closed-loop.**

---

## A. Mission (three sub-pillars)

| Sub-pillar | Answers | Failure if missing |
|---|---|---|
| **Testing** | What to test, how to judge pass, defect severity | Ship on vibes |
| **Implementation** | Order, migration, flags, gray release, rollback | Big-bang outage |
| **Traceability** | Requirement ↔ doc ↔ API ↔ case ↔ result | “Documented but not built” disputes |

---

## B. Recommended handbook set

| File | Duty |
|---|---|
| `docs/15-testing-overview.md` | Status vocabulary; index to 23–27; pointers to root reports |
| `docs/23-test-strategy-and-plan.md` | Layers, envs, entry/exit, severity, automation policy |
| `docs/24-functional-and-exception-cases.md` | Executable cases |
| `docs/25-api-security-performance-ai-eval.md` | Non-UI specialty tests |
| `docs/26-release-acceptance-regression-report-templates.md` | Gates, regression pack, report forms |
| `docs/27-requirements-tech-test-trace-matrix.md` | End-to-end trace table |
| `docs/16-implementation-migration-gray-rollback.md` | Phases, migrate, flags, rollback scripts |
| `docs/17-requirements-evidence-and-open-questions.md` | Audit evidence; decisions; open items |
| `docs/20-screenshot-and-visual-acceptance-index.md` | Screenshot inventory by page/theme/state |
| `docs/28-deploy-release-ops.md` | Cross-link ops (owned w/ docs-02) |
| Root `TEST-REPORT.md` (optional) | Latest automation command results |

Minimal viable: **23 + 24 (P0/P1 only) + 26 + 27 + 16 rollback section**.

---

## C. Shared status vocabulary (mandatory)

| Status | Meaning |
|---|---|
| `PASS` | Steps executed; all expectations met; evidence recorded |
| `FAIL` | Reproducible miss; link defect ID |
| `BLOCKED` | Env/account/dependency prevents run; unblock condition stated |
| `NOT RUN` | Designed, not executed |
| `N/A` | Confirmed inapplicable (e.g. Demo has no real pay); reason required |
| `WAIVED` | Written risk acceptance; owner, conditions, expiry required |

**Hard rule:** automation smoke / doc-link audit / contract unit tests **do not** equal WeChat/iOS/Android/production-channel E2E acceptance. Say this in 15 and 26.

---

## D. Deep specs

### D1. Testing overview (`15`)

```markdown
# Testing documentation overview
## Status vocabulary (table above)
## Handbook map (23–27)
## Environments in play this release
## Pointer to TEST-REPORT.md / CI
## What automation does NOT prove
```

### D2. Test strategy & plan (`23`)

**Required sections:**

1. Objectives  
2. Scope by layer  

| Layer | Scope | Owner |
|---|---|---|
| Static | lint, routes, doc links | eng |
| Unit | state machines, money/quota math, schema | eng |
| API | auth, validation, errors, idempotency, paging | eng/QA |
| UI/component | pages, theme, forms | FE/QA |
| E2E | critical user journeys | QA |
| Security | RBAC, IDOR, upload, secrets, session revoke | sec/eng/QA |
| Performance | latency, concurrency, soak | eng/SRE |
| AI eval | quality rubrics, prompt regression | AI/product/QA |
| Release regression | candidate build | all |

3. Environments — each run records:

- Env id (demo/test/staging/prod-readonly)  
- Frontend build + git SHA  
- Backend + gateway versions  
- DB schema/migration version  
- Device/OS/browser/WeChat versions  
- Model provider + model id + prompt/skill versions  
- Test accounts/roles/entitlements/devices  
- Third-party sandbox vs real (**never paste prod secrets into docs**)

4. Entry criteria (start testing only if…)  
5. Exit criteria (ship only if…)  
6. Defect severity  

| Sev | Definition | Examples | Ship impact |
|---|---|---|---|
| P0 | Leak, IDOR, money wrong, total outage | cross-user DM read; double charge | Block |
| P1 | Core broken / severe | login fail; 4th device not kicked; entitlement wrong | Block unless WAIVED |
| P2 | Non-core; workaround exists | admin filter broken | Conditional |
| P3 | Visual/copy nits | icon align | Debt |

7. Automation vs mandatory human device tests  
8. Roles & schedule  
9. Risks & dependencies  

**Skeleton header:** use docs-01/02 Related links + version freeze statement.

### D3. Functional & exception case library (`24`)

**Case field schema (every row):**

| Field | Rule |
|---|---|
| Case ID | Stable forever (`PAY-012`). Never reuse ID for different meaning |
| Title | One-line scenario |
| Priority | P0–P3 |
| Preconditions | account, data, flags |
| Steps | numbered, executable |
| Expected | observable (UI text / API code / DB effect) |
| Req ID | from docs-01 |
| API | from docs-02 if any |
| Result | status enum |
| Evidence | log URL, screenshot ID, request_id |
| Notes | |

**Domains to cover (checklist — generate cases per domain):**

- [ ] Onboarding / profile  
- [ ] Auth / multi-device kick  
- [ ] Core learning or primary task flows  
- [ ] AI tasks + quota exhaustion  
- [ ] Media: camera/mic/upload permission failures  
- [ ] Assets/memory lifecycle + IDOR  
- [ ] Social: friend/group/approval/translation isolation from AI memory  
- [ ] Billing: pay idempotency, refund, invoice net amount  
- [ ] Admin RBAC deny paths  
- [ ] Theme light/dark  
- [ ] Responsive viewports / safe area / keyboard  
- [ ] Privacy export/delete  
- [ ] Demo-only N/A rules documented  

**Exception patterns (clone per feature):**

```markdown
### {ID} — Unauthenticated write blocked
### {ID} — Forbidden cross-tenant read returns 403 without leaking body
### {ID} — Double submit same idempotency key does not double charge/send
### {ID} — Timeout retry safe
### {ID} — Offline draft preserved
### {ID} — Quota exhausted shows guard; draft kept
### {ID} — Session replaced stops media and forces re-login
```

### D4. API / security / performance / AI eval (`25`)

**API:** contract conformance; auth matrix; error codes; pagination edges; idempotent replay.  
**Security:** IDOR matrix per resource; upload malice; secret scanning of bundles; kick kills WS/SSE; SSRF on any URL field; admin horizontal privilege.  
**Performance:** declare SLOs (e.g. P95); soak; queue overflow behavior.  
**AI eval:**

| Item | Required |
|---|---|
| Eval set version | pinned fixtures |
| Rubric | accuracy, safety, task success |
| Sampling method | n, stratification |
| Prompt/model versions under test | |
| Cost anomaly | spike thresholds |
| Fail policy | block release or WAIVE |

### D5. Release acceptance, regression, reports (`26`)

**Release gate table:**

| Gate | Standard | Evidence |
|---|---|---|
| P0 cases | 100% PASS | case sheet |
| P1 cases | no open FAIL without WAIVE | waiver record |
| Security checklist | no open high | report |
| Money/isolation/session | PASS on real-ish env | logs |
| Migration drill | staging dry-run | notes |
| Rollback drill | executed | notes |
| Secrets | no prod key in repo/demo | scan |
| Monitoring | dashboards + on-call | ack |

**Regression pack:** list case IDs for every release type (hotfix vs minor vs major).

**Report template:**

```markdown
# Test report — {version} — {env} — {date}
## Summary counts (PASS/FAIL/BLOCKED/NOT RUN/N/A/WAIVED)
## Build identities (SHAs, models, schema)
## P0/P1 results
## Defects filed
## Waivers (owner, expiry, conditions)
## Residual risks
## Sign-off
| Role | Name | Date |
```

### D6. Trace matrix (`27`)

**Columns:**

| Req ID | Summary | Product doc | Tech doc | API | Case IDs | Impl status | Test result | Evidence |

**Impl status enum:** `implemented` | `demo-only` | `not-started` | `needs-confirm`  
Align with fact levels from docs-01/02.

### D7. Implementation order, migration, gray, rollback (`16`)

#### Phases template

| Phase | Goal | Entry | Deliverables | Exit |
|---|---|---|---|---|
| P0 foundation | auth + contracts + audit spine | req freeze | deployable | smoke PASS |
| P1 core journey | primary user value path | P0 exit | … | P0 cases PASS |
| P2 hardening | quota, security, idempotency | … | … | security PASS |
| P3 adjacent domains | social/admin/etc. | … | … | … |
| P4 migrate+gray | data + flags | drills done | … | gate PASS |

Suggested dependency order (adapt): API contracts & authz → profile → task/AI orchestration → durable personal data → media → billing → social → admin → migrate/gray/full acceptance.

#### Pre-flight confirmations (`NEEDS-CONFIRM` until proven)

Production commit, DDL/indexes, gateway/nginx routes, token/session TTL, quota batch rules, pay/invoice/moderation/model vendor configs. **No evidence → no production migration.**

#### Migration runbook fields

1. Source→target mapping  
2. Backup  
3. Dry-run + row counts/hashes  
4. Dual-write / backfill / cutover  
5. Script idempotency  
6. Reverse migrate? (often **no** for forward-compatible DDL)  
7. Freeze window & comms  
8. Special: **ledger/money migrations require staging with anonymized data**

#### Gray release

| Flag | Default | Who can flip | Metrics to watch | Abort threshold |
|---|---|---|---|---|
| `ff_new_ai_workspace` | off | … | task success, **AI cost**, error rate | … |

Compat rule: new fields optional first; while old clients live, defaults preserve v1 behavior.

#### Rollback

| Layer | Action | Notes |
|---|---|---|
| App | redeploy previous artifact | |
| Flags | turn off new entries | keep data/audit |
| DB | do **not** assume down-migration | expand-contract |
| Money | **code rollback must not erase payment facts** | reconcile forward |
| Verify after | orders, wallet, subs, profiles, memory, gateway sessions | |

### D8. Evidence & open questions (`17`)

```markdown
## Evidence rules
Claim → path/class/config/API only. “Should be done” forbidden.

## KEEP / EXTEND / NEW rulings
| Area | Ruling | Notes |

## Explicit product decisions log
| Date | Decision | Dec |

## Open questions
| ID | Question | Options | Impact | Owner | Due | Status |
```

### D9. Screenshots & visual index (`20`)

Directory convention example:

`assets/screenshots/{release}/{page-id}-{theme}-{state}.png`

Index table: Page × Light/Dark × key states (empty/error/modal). Mark stale shots vs UI version.

---

## E. End-to-end workflow (AI + humans)

```text
1. Freeze docs-01 requirements IDs
2. Freeze docs-02 contracts/boundaries
3. Generate 27 matrix rows (NOT RUN)
4. Author 24/25 cases linked to matrix
5. Implement by 16 phases
6. Fill 17 evidence paths as code lands
7. Execute cases; update statuses
8. Run 26 gates; attach report
9. Gray per 16; watch metrics including AI cost / pay consistency
10. Rollback drill before prod
```

---

## F. AI generation prompt pack

### F1. Scaffold

```text
Using docs-03, create 15,16,17,20,23–27 stubs with the templates above for {PRODUCT}. Import requirement IDs from docs-01 and modules/APIs from docs-02 into an empty 27 matrix.
```

### F2. Case generation

```text
From docs/03 interaction specs and docs/02 APIs, generate P0/P1 cases in docs/24 covering authz, idempotency, quota, kick-session, IDOR, pay, and Demo N/A rules. Do not mark PASS.
```

### F3. Honesty pass

```text
Rewrite any statement that equates Demo smoke or doc-audit with production E2E. Add explicit WAIVE template.
```

### F4. Rollback money rule

```text
In docs/16, add a boxed warning: payment/ledger facts are not deleted by application rollback; define forward reconciliation steps.
```

---

## G. Quality gate

- [ ] Status vocabulary published  
- [ ] Severity table agreed  
- [ ] Entry/exit criteria written  
- [ ] P0 set covers money, security, primary path, IDOR, session kick  
- [ ] Matrix links req→case  
- [ ] Evidence paths for implemented rows  
- [ ] Migration pre-flight list  
- [ ] Gray metrics include cost/pay/error  
- [ ] Rollback distinguishes app vs DB vs money  
- [ ] Waivers have owner+expiry  
- [ ] Automation limitations stated  
- [ ] Device/visual matrix called out  
- [ ] Screenshot index versioned  

---

## H. Three-playbook operating model

```text
docs-01  defines WHAT & RULES
docs-02  defines WHERE & CONTRACTS & SAFETY MECHANISMS
docs-03  defines HOW TO PROVE, SEQUENCE, RELEASE, TRACE
```

**Dispute order:** (1) product scope/rules → (2) technical safety/contract → (3) gate/waiver.

When handing to an AI for a **new** project, always provide **all three** playbooks plus: product one-liner, repo map, and whether a Demo exists.

---

## I. Appendix — Full handbook checklist vs playbooks

| Handbook duty | Playbook |
|---|---|
| Baseline / next req / interaction / lifecycles / AI business / billing / social / legal / admin product | docs-01 |
| Client / business API / gateway / admin FE&BE / contracts / security / demo design / demo acceptance / schemas / deploy | docs-02 |
| Test overview/strategy/cases/specialty/release/matrix / implement-migrate-gray / evidence / screenshots | docs-03 |

If a duty above has no file in the new repo, the documentation set is **incomplete**.

---

## Revision history

| Date | Change |
|---|---|
| 2026-12-14 | Full AI-ready testing/implementation/traceability playbook |
