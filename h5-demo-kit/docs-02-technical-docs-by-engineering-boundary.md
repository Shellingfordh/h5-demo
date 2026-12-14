# Technical Documentation by Engineering Boundary — Complete Reusable Playbook

> **How to use this file with an AI**  
> *“Using docs-02 as the only engineering-doc standard, generate the full technical handbook set for {PRODUCT}. Split by deployable boundaries. Every ‘done’ claim needs an evidence path. Never put vendor API keys in docs or clients. Separate Demo Worker/BFF from production Mobile/API. Align filenames and Related links with docs-01 and docs-03.”*

**This playbook is the meta-spec for engineering docs**, not the system design of one product.

---

## A. Mission of the technical pillar

| Question | Engineering docs must answer |
|---|---|
| Where does code live? | Repo/service map |
| Who calls whom? | Trust boundaries; forbidden client→vendor calls |
| What is the contract? | APIs, errors, idempotency, compatibility |
| Where is state? | Data model concepts, ownership keys, cascades |
| What is true today vs planned? | SOURCE-VERIFIED / TARGET-NEW / NEEDS-CONFIRM |
| How is it kept safe? | Authn/z, secrets, upload, session revoke, audit |
| What does Demo prove? | Explicit non-production boundary |

**Must NOT live here**: marketing copy, legal ToS prose, full manual test scripts (link docs-01 / docs-03).

---

## B. What “engineering boundary” means

An engineering boundary is a unit with clear **ownership**, **code/config location**, **inbound/outbound contracts**, **failure impact**, **data ownership**, and **security responsibility**. A **deployable unit** is one kind of boundary — not every boundary must deploy alone (e.g. Shared contracts, Cross-cutting security, Design system).

When the boundary *is* a runtime service, also document: independently failurable behavior and its auth/trust surface.

| Boundary | Owns | Must not own |
|---|---|---|
| Client (app/mini-program/H5) | UI, local draft, media capture UX | Vendor keys, final charge authority |
| Business / Mobile API | Authz, orchestration, persistence, prompt assembly | Exposing vendor keys to clients |
| AI Gateway | Provider protocols, key pool, rate/budget, stream | Final business entitlement decisions (unless explicitly delegated & documented) |
| Admin Frontend | Ops UI only | Believing UI hide = security |
| Admin Backend | RBAC, publish/approve, audit APIs | Sharing C-end tokens carelessly |
| Shared contracts | OpenAPI/JSON Schema/error catalog | Environment secrets |
| Cross-cutting security | Session devices, upload safety, privacy tech controls | Product marketing |
| Demo / prototype | Mock, theme, acceptance boundary | Production billing/IM/model claims |
| Deploy/ops | Build, health, rollback commands | Product rules |

**Anti-pattern:** one “AI tech doc” mixing client widgets, gateway routes, admin key UI, and vendor invoices.

Also document relationship between:

- **Runnable Demo repo**  
- **Production source snapshot / live services**  
Never treat a zip snapshot path as proof of production deploy without `NEEDS-CONFIRM` clearance.

---

## C. Recommended handbook set

| File | Boundary |
|---|---|
| `docs/08-client-frontend.md` | C-end client |
| `docs/09-business-backend.md` | Mobile/business API |
| `docs/10-ai-gateway.md` | Model gateway |
| `docs/11-admin-frontend.md` | Admin UI |
| `docs/12-admin-backend-rbac-audit.md` | Admin API + audit |
| `docs/13-api-contracts-data-dictionary.md` | Cross-boundary contracts |
| `docs/14-security-privacy-device-session.md` | Security cross-cut |
| `docs/19-demo-design-system-and-mock-boundary.md` | Design tokens + Mock |
| `docs/21-demo-delivery-and-acceptance-boundary.md` | This Demo release scope |
| `docs/schemas/*` | Machine-readable contracts |
| `docs/28-deploy-release-ops.md` | Deploy/health/rollback (may also be linked from docs-03) |

Minimal set depends on `PROJECT_LEVEL` (see kit README):

- `STATIC_MOCK_DEMO`: **19 + 21** (+ short client note). Do **not** invent empty backend/gateway handbooks.
- `CONTROLLED_INTEGRATION_DEMO`: **08 + 13 + 14 + 19 + 21** (+ 09/10 if adapters exist).
- `PRODUCTION_PRODUCT`: **08 + 09 + 13 + 14 + 21**; add 10/11/12/28 when those systems exist.

---

## D. Universal technical header

```markdown
# {Service or repo} — Current state & build spec

**Audience**: eng / architecture / SRE / QA
**Boundary**: {what this doc owns}
**Non-goals**: {what this doc refuses to own}
**Version**: {service tag / commit / client build}
**Fact levels**: SOURCE-VERIFIED | DEMO-VERIFIED | TARGET-NEW | NEEDS-CONFIRM
**Related**: product handbooks · sibling eng docs · test matrix
**Secrets policy**: no raw keys/certs/passwords in this file

## 1. Boundary & responsibilities
## 2. Module / directory map
## 3. Runtime dependencies & config keys (names only)
## 4. Inbound / outbound interfaces
## 5. Data model highlights
## 6. State machines & failure/retry
## 7. Security controls in this boundary
## 8. Gaps vs TARGET-NEW
## 9. Evidence index (paths)
## 10. Revision history
```

**Status table pattern** (use everywhere):

| Capability | Current evidence | Target |
|---|---|---|
| X | `path/or/Class` SOURCE-VERIFIED | … TARGET-NEW |

---

## E. Deep specs per boundary

### E1. Client frontend (`08`)

**Must document:**

1. Route table & deep-link params  
2. Auth gates (browse vs write)  
3. Global media state machines: mic / camera / upload  
   - permission denied → fallback  
   - timeout → retry  
   - app background → stop?  
4. **Forbidden**: vendor API keys; arbitrary model base URLs  
5. Local cache policy: what is authoritative server-side  
6. API client conventions: error mapping, idempotent retry, `request_id`  
7. Theme tokens consumption (link 19)  
8. Session replaced handling (stop streams, clear secrets)  

**Template extras:**

```markdown
## Route table
| Path/Tab | Auth | Data sources | Notes |

## Media state machine
States: idle → requesting_permission → capturing → uploading → success/fail
Events: …

## Client security checklist
- [ ] No provider keys in bundle
- [ ] No secrets in logs
- [ ] Certificate pinning policy (if any)
```

### E2. Business backend (`09`)

**Must document:**

1. AuthN/AuthZ checklist per write API  
2. Domain services map  
3. **Authoritative assembly**: AI context, prices, quotas rebuilt server-side; client hints untrusted  
4. Transactions: order+ledger, message+seq, etc.  
5. Idempotency store: key, TTL, conflict response  
6. Persistence concepts + cascades  
7. Calls to Gateway / Pay / IM: timeouts, retries, compensation  
8. Feature flags consumed here  

```markdown
## Orchestration example — AI turn
1. Validate session & device not revoked
2. assertQuota(user, skill)
3. loadPublishedTaskPreset(id)
4. loadLearnerProfile + retrieveAssets (tenant isolation)
5. assemblePrompt/context (server authority)
6. call Gateway with app credential
7. persist messages with client_message_id
8. debitQuota; write audit/invocation ref
9. return sanitized payload (no provider secrets)
```

### E3. AI Gateway (`10`)

**Must document:**

| Item | Content |
|---|---|
| Routes | Chat, ASR file, ASR WS, TTS, Vision, interpret… |
| Skill × Channel × Model | config model |
| Key pool | rotation, revoke-on-leak (**no raw keys in doc**) |
| Limits | QPS, budget, circuit break, fallback |
| Adapter whitelist | which sampling params allowed per provider |
| Logs | latency, tokens/cost, trace_id, error class |
| Admin port | loopback/private only |
| SSRF controls | deny client-chosen base URLs |

**Skill separation rule:** Chat ≠ “shove arbitrary audio+image into one endpoint” unless a real multimodal product API exists and is verified.

### E4. Admin FE/BE (`11` / `12`)

- FE route guards are UX only  
- BE enforces RBAC + tenant scope  
- High-risk APIs: price publish, refund, prompt publish, key pool, user export  
- Audit schema: actor, action, object_type/id, before/after, request_id, ts  
- MFA / break-glass if required  

### E5. API contracts & data dictionary (`13`)

For **each** external API:

| Field | Required |
|---|---|
| Method + path | stable; deprecation sunset |
| Auth | bearer/cookie/signature |
| Request fields | type, required, bounds, example |
| Response | success + error bodies |
| Error codes | business code ↔ HTTP |
| Idempotency | key name, scope, replay semantics |
| Pagination | cursor/page; default sort |
| Compatibility | additive fields OK; defaults preserve old client behavior |
| Timeouts/retries | client vs server |
| Tracing | request_id / trace_id propagation |
| File APIs | MIME allowlist, size, re-validate server-side |

Also maintain:

- Resource inventory by path family  
- V1→V2 delta table: KEEP / EXTEND / NEW (never label NEW as live)  
- Entity dictionary: field, type, nullability, sensitivity, owner  
- `docs/schemas/*.json` as source of truth; Markdown links to them  
- CI: schema/lint/contract tests if available  

**Error code table template:**

| Code | HTTP | Meaning | Client action | Idempotent retry? |

### E6. Security, privacy, device session (`14`)

| Topic | Required writing |
|---|---|
| Upload | MIME, size, dimension, malware/content scan, fail-closed |
| Session | issue/refresh/revoke; multi-device cap; kick oldest |
| Kick propagation | HTTP + SSE + WS + uploads all stop |
| Secrets | env/KMS; rotation; never in git/client |
| Log redaction | phone, ID, tokens, raw audio URLs policy |
| Privacy APIs | export/delete SLA technical hooks |
| Threat notes | spoofing, replay, SSRF, IDOR on assets |

### E7. Demo design system & Mock (`19`)

- Design tokens (color, type, radius, glass) light/dark  
- Component inventory that must theme  
- Responsive breakpoints / safe areas  
- **Mock inventory**: which endpoints return fixtures  
- Local persistence keys (and that they ≠ cloud)  

### E8. Demo delivery & acceptance boundary (`21`)

| Section | Content |
|---|---|
| Version | UI_VER / package |
| Change summary | this iteration |
| In acceptance | UX/flows/visual |
| **Out of acceptance** | real pay, real IM ACK, prod model calls, cloud profile sync… |
| Mock full list | |
| Automation mapping | which smokes cover which changes |
| Visual limits | if headless can’t screenshot, say so—don’t claim visual sign-off |

### E9. Deploy & ops (`28`)

Build commands, artifacts, env var **names**, health endpoints, dependencies, rollback steps, monitoring entry points. Mark unknown prod values `NEEDS-CONFIRM`.

---

## F. Canonical call chain (draw in README or 09/10)

```text
Client --(user JWT)--> Business API --(app credential, private net)--> AI Gateway --(provider key)--> Vendor
         \________________________ FORBIDDEN: direct provider calls ________________________/
```

**Three bans (copy into client + gateway docs):**

1. Client never holds provider API keys.  
2. Client never chooses arbitrary model base URLs.  
3. Gateway does not silently become the billing/authz system of record.

---

## G. Cross-cutting topics often missed (must cover somewhere)

| Topic | Where |
|---|---|
| Feature flags | 09 + 28 + docs-03 rollout |
| WebSocket lifecycle | 08/09/10 + 14 (kick) |
| Media/CDN auth GETs | 09/14 |
| Observability minimum fields | 13/28 |
| Demo Worker / fake BFF | 21 + 19 (label non-prod) |
| Doc link audit in CI | 28 or docs-03 |
| CHANGELOG / delivery manifest vs doc version | README |

---

## H. AI generation prompt pack

### H1. Scaffold

```text
Using docs-02, create technical handbooks 08–14,19,21,28 stubs with boundary/non-goals headers for {PRODUCT}. Create docs/schemas/README.md. Do not invent SOURCE-VERIFIED evidence.
```

### H2. Evidence pass

```text
Scan the repo. For each capability in 08/09/10, fill the Current evidence column with real paths. Anything not found → TARGET-NEW or NEEDS-CONFIRM. Never upgrade to SOURCE-VERIFIED without a path.
```

### H3. Contract extraction

```text
From controllers/routes, draft docs/13 path inventory + error code table + idempotency rules. Mark unverified as NEEDS-CONFIRM.
```

### H4. Demo honesty

```text
Write docs/21 listing every Mock/fake path and explicit non-acceptance list for production concerns (pay, IM, real model, cloud sync).
```

---

## I. Quality gate

- [ ] Boundaries named; non-goals stated  
- [ ] No secrets in docs  
- [ ] Demo vs prod separated (21/19)  
- [ ] Trust chain diagram present  
- [ ] 13 has idempotency, errors, compatibility, tracing  
- [ ] 14 has kick-all-channels behavior  
- [ ] Gateway forbids arbitrary base URL  
- [ ] Admin: backend RBAC + audit fields  
- [ ] Evidence paths for SOURCE-VERIFIED  
- [ ] V1→V2 delta doesn’t claim NEW as live  
- [ ] Related links to product + test docs  

---

## J. Boundary with other playbooks

| Content | docs-01 | docs-02 | docs-03 |
|---|---|---|---|
| UX rules | ✅ | link | |
| Schemas, keys, modules | | ✅ | |
| Release gates, cases, migration drills | | ops cmds OK | ✅ |

---

## Revision history

| Date | Change |
|---|---|
| 2026-12-14 | Full AI-ready engineering playbook with templates and gates |
