# H5 Demo Kit Changelog

## 2026-12-15 — Social limits + sensitive-word library pointers

- Document hard caps: group members **≤100** (incl. owner); social voice record **≤60s** per take.
- Document production sensitive-word sources (GitHub `houbb/sensitive-word` + companion word lists); Demo lexicon is not production.

## 2026-12-14 — Second-pass review fixes (unify + harden starter)

### Docs
- README is the only load entry: scenario table, `PROJECT_LEVEL`, three status dimensions, Starter↔Kit mapping.
- Playbook evidence tags aligned to SOURCE/DEMO/TARGET/NEEDS-CONFIRM + implementation + test status.
- `real-ai-integration-end-to-end.md`: keep no-client-keys rule; Gateway+DB no longer absolute for every product.
- Core kit: `demoIconHTML` key-only; DemoRouter marked optional; starter is canonical.

### Starter (runnable baseline)
- Merged modules: icons / store / theme / mask / camera / chat-menu / app (single `#app` shell, light+dark).
- Camera: bind close/fallback before GUM; timeout voids late streams; shutter requires ready frames.
- Routing: internal back stack; same-tab no duplicate history; invalid hash replaced; hashchange dedupe.
- Async create task: token + route guard (no modal pollution after leave).
- Settings truly persist; form reset clears preview; modal Esc/Tab trap/overflow restore.
- `DEMO_CONFIG` + feature status pills (`ACTIVE-DEMO` / `PLACEHOLDER` / `SERVICE-REQUIRED`).
- Storage: per-item schema normalize, deep-cloned defaults, legacy key migrate.

### Not claimed as runtime-verified
- No Playwright / device WebView E2E in this release; use starter README smoke list and mark `NOT RUN` where untested.
