# H5 Demo Core HTML / CSS / JS Kit

> **Canonical runnable code**: [`starter/`](./starter/) — **one shell, one theme, one router**.  
> **This markdown**: explanation + patterns that are **already merged into `starter/`**. If anything here disagrees with `starter/`, **`starter/` wins**.  
> **Use with AI**: Hand `starter/` + playbook + handbook. Tell the AI: *“Copy starter/ only; do not invent a second shell/theme/router.”*  
> **Not a product**: No brand names, no vendor keys, no fake “cloud success”. Index: [README.md](./README.md).

---

## 0. How AI should apply this kit

1. **Greenfield**: copy entire `starter/` → rename tokens / pages / `demoApi`.  
2. **Brownfield**: map `starter` modules → existing files (do not create parallel `#app`).  
3. Keep one app column shell, one theme source (`DemoTheme`), one hash router.  
4. Icons = SVG dictionary + `currentColor`; never single-glyph placeholders.  
5. Display masking ≠ storage; camera sessions must stop tracks on leave.  
6. Asset vs merchant product / SPU-SKU / order-logistics → `h5-demo-general-reuse-handbook.md`.  
7. Replace storage NS / colors with project values — not leftover example palettes.

### Module map (`starter/assets/js`)

| Concern | File |
|---|---|
| SVG icons | `icons.js` |
| Versioned storage | `store.js` |
| Theme | `theme.js` |
| Display mask | `mask.js` |
| Camera seq + pagehide | `camera.js` |
| Chat ··· menu | `chat-menu.js` |
| Pages / hash router / mock | `app.js` |
| Tokens + shell + traps | `../css/base.css` |

---

## 1. HTML — app shell (mobile column)

```html
<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
  <title>[PRODUCT] Demo</title>
  <link rel="stylesheet" href="./css/tokens.css" />
  <link rel="stylesheet" href="./css/shell.css" />
  <link rel="stylesheet" href="./css/components.css" />
  <link rel="stylesheet" href="./css/theme-dark.css" />
</head>
<body>
  <div id="app" data-view="home">
    <header id="topbar" class="app-topbar">
      <div class="brand" aria-label="[PRODUCT]">
        <img class="brand-mark" src="./assets/mark.svg" alt="" width="28" height="28" />
        <span class="brand-name">[PRODUCT]</span>
      </div>
      <div class="top-actions">
        <button type="button" id="theme-toggle" class="icon-btn" aria-label="Toggle theme">☾</button>
        <button type="button" id="btn-settings" class="icon-btn" aria-label="Settings">⚙</button>
      </div>
    </header>

    <main id="main" class="app-main"></main>

    <nav id="tabbar" class="app-tabbar" aria-label="Primary">
      <button type="button" data-tab="home" class="is-on">Home</button>
      <button type="button" data-tab="work">Work</button>
      <button type="button" data-tab="capture">Capture</button>
      <button type="button" data-tab="chat">Chat</button>
      <button type="button" data-tab="me">Me</button>
    </nav>
  </div>

  <!-- Fullscreen overlays live OUTSIDE scrolling main, INSIDE #app -->
  <div id="overlay-root" class="overlay-root" hidden></div>

  <script src="./js/icons.js"></script>
  <script src="./js/storage.js"></script>
  <script src="./js/theme.js"></script>
  <script src="./js/router.js"></script>
  <script src="./js/display-mask.js"></script>
  <script src="./js/camera.js"></script>
  <script src="./js/chat-menu.js"></script>
  <script src="./js/app.js"></script>
</body>
</html>
```

**Rules learned from production demos**

- `viewport-fit=cover` + `interactive-widget=resizes-content` for keyboard.  
- `#app` uses `100dvh` column; `#main` scrolls; tabbar/composer fixed.  
- Brand mark: **no square filled badge behind logo** unless design requires it.  
- Only **one** right-side settings control in topbar unless product says otherwise.  
- Overlays (DM, group chat, camera) are siblings of main content, not nested in a transformed parent (breaks `position: fixed`).

---

## 2. CSS — tokens + shell + dark theme traps

### 2.1 `tokens.css`

> Example palette only. **Runnable tokens live in `starter/assets/css/base.css`** (slate-green). Do not paste both palettes into one product.

```css
:root {
  --brand: #2563eb;
  --brand-2: #0ea5e9;
  --ink: #0f172a;
  --ink-2: #475569;
  --ink-3: #94a3b8;
  --line: #e2e8f0;
  --bg: #f6f8fc;
  --surface: #ffffff;
  --soft: #f1f5f9;
  --ok: #10b981;
  --warn: #f59e0b;
  --danger: #ef4444;
  --radius: 16px;
  --shadow: 0 6px 24px rgba(15, 23, 42, 0.07);
  --top-h: 44px;
  --tab-h: 56px;
  --safe-b: env(safe-area-inset-bottom, 0px);
  color-scheme: light;
}

html[data-theme="dark"] {
  --brand: #93b4ff;
  --brand-2: #7dd3fc;
  --ink: #edf3ff;
  --ink-2: #b5c2d8;
  --ink-3: #8fa4c2;
  --line: rgba(184, 206, 239, 0.16);
  --bg: #0d1626;
  --surface: #162236;
  --soft: #1c2a40;
  --shadow: 0 10px 28px rgba(0, 0, 0, 0.28);
  color-scheme: dark;
}
```

### 2.2 `shell.css`

```css
* { box-sizing: border-box; }
html, body { height: 100%; margin: 0; }
body {
  font-family: "PingFang SC", "Segoe UI", system-ui, sans-serif;
  color: var(--ink);
  background: var(--bg);
  overflow: hidden;
}
#app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  max-width: 480px;          /* optional phone column on desktop */
  margin: 0 auto;
  background: var(--bg);
  position: relative;
}
.app-topbar {
  height: var(--top-h);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--surface) 92%, transparent);
  backdrop-filter: blur(14px);
  z-index: 40;
}
.brand { display: flex; align-items: center; gap: 8px; font-weight: 800; }
.brand-mark { display: block; background: transparent; border: 0; } /* no square box */
.app-main {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 14px 14px 18px;
}
.app-tabbar {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0;
  min-height: var(--tab-h);
  padding: 6px 4px calc(6px + var(--safe-b));
  border-top: 1px solid var(--line);
  background: var(--surface);
  z-index: 40;
}
.app-tabbar button {
  border: 0; background: transparent; color: var(--ink-2);
  font-size: 11px; font-weight: 700; padding: 6px 2px;
}
.app-tabbar button.is-on { color: var(--brand); }

/* Composer / bottom input */
.composer {
  display: flex; align-items: center; gap: 9px;
  padding: 10px 12px calc(10px + var(--safe-b));
  border-top: 1px solid var(--line);
  background: color-mix(in srgb, var(--surface) 90%, transparent);
}
```

### 2.3 Theme traps (must copy into AI constraints)

```css
/* BAD: paints every element whose class CONTAINS "card" — including icons/arrows/copy */
/* html[data-theme="dark"] [class*="card"] { background: ... } */

/* GOOD: style the card root only; exclude inner chrome */
html[data-theme="dark"] #app .study-card {
  background: linear-gradient(145deg, rgba(36,53,76,.96), rgba(19,32,50,.98));
  color: var(--ink);
  border: 1px solid var(--line);
}
html[data-theme="dark"] #app .study-card-icon,
html[data-theme="dark"] #app .study-card-copy,
html[data-theme="dark"] #app .study-card-arrow {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}

/* Link list: outer wrapper transparent; only rows are surfaces */
.link-list {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  display: grid;
  gap: 10px;
}
.link-row {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 12px;
}

/* Light mode hero must NOT reuse dark glass recipe */
.photo-hero {
  background: linear-gradient(160deg, #e8f0ff, #f5f8ff);
  color: var(--ink);
  border-radius: 18px;
  padding: 16px;
}
html[data-theme="dark"] .photo-hero {
  background: linear-gradient(145deg, rgba(36,53,76,.96), rgba(19,32,50,.98));
  color: var(--ink);
}
```

### 2.4 Member strip + silky menu (chat)

```css
.member-bar {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--surface) 85%, transparent);
  cursor: pointer;
}
.av-stack { display: flex; }
.av-stack .av {
  width: 24px; height: 24px; border-radius: 50%;
  margin-left: -7px; border: 2px solid var(--surface);
  font-size: 11px; font-weight: 700; color: #fff;
  display: grid; place-items: center;
}
.av-stack .av:first-child { margin-left: 0; }
.member-chip {
  padding: 2px 8px; border-radius: 999px;
  font-size: 11.5px; font-weight: 600;
  background: color-mix(in srgb, var(--ink) 6%, transparent);
}

.chat-menu {
  position: fixed; z-index: 9999; min-width: 156px; padding: 6px;
  border-radius: 16px;
  background: color-mix(in srgb, var(--surface) 94%, transparent);
  backdrop-filter: blur(22px) saturate(180%);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  transform-origin: top right;
  opacity: 0; transform: translateY(-6px) scale(0.94);
  pointer-events: none;
  transition: opacity .18s cubic-bezier(.22,1,.36,1),
              transform .22s cubic-bezier(.22,1,.36,1);
}
.chat-menu.is-open {
  opacity: 1; transform: none; pointer-events: auto;
}
.chat-menu-item {
  width: 100%; display: flex; gap: 10px; align-items: center;
  padding: 9px 12px; border: 0; border-radius: 10px;
  background: transparent; color: var(--ink); font-weight: 600;
}
.chat-menu-item.is-danger { color: var(--danger); }
```

### 2.5 Icon slot

```css
.icon-slot {
  width: 40px; height: 40px; border-radius: 12px;
  display: grid; place-items: center;
  background: color-mix(in srgb, var(--brand) 12%, transparent);
  color: var(--brand);
}
.icon-slot svg { width: 20px; height: 20px; display: block; }
```

---

## 3. JS — storage, theme, router

### 3.1 `storage.js`

```js
(function () {
  const NS = '[STORAGE_NS]'; // e.g. demo_app
  const VER = 2;

  function createDefault() {
    return { version: VER, theme: 'system', tab: 'home', drafts: {}, prefs: {} };
  }

  function migrate(parsed) {
    // map old shapes → VER; if hopeless, reset
    const next = createDefault();
    if (parsed && typeof parsed === 'object') {
      next.theme = parsed.theme || parsed.data?.theme || next.theme;
      next.tab = parsed.tab || parsed.data?.tab || next.tab;
    }
    return next;
  }

  window.DemoStore = {
    load() {
      try {
        const raw = localStorage.getItem(NS);
        if (!raw) return createDefault();
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return createDefault();
        if (parsed.version !== VER) return migrate(parsed);
        return { ...createDefault(), ...parsed };
      } catch {
        return createDefault();
      }
    },
    save(state) {
      try {
        localStorage.setItem(NS, JSON.stringify({ ...state, version: VER }));
        return true;
      } catch {
        return false;
      }
    }
  };
})();
```

### 3.2 `theme.js`

```js
(function () {
  const KEY = 'theme'; // inside DemoStore or standalone

  function resolve(pref) {
    if (pref === 'light' || pref === 'dark') return pref;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  window.DemoTheme = {
    getPref() {
      return DemoStore.load().theme || 'system';
    },
    getApplied() {
      return document.documentElement.getAttribute('data-theme') || 'light';
    },
    apply(pref) {
      const state = DemoStore.load();
      state.theme = pref;
      DemoStore.save(state);
      const mode = resolve(pref);
      document.documentElement.setAttribute('data-theme', mode);
      const btn = document.getElementById('theme-toggle');
      if (btn) btn.textContent = mode === 'dark' ? '☀' : '☾';
    },
    toggle() {
      const applied = this.getApplied();
      this.apply(applied === 'dark' ? 'light' : 'dark'); // explicit override
    }
  };

  // single source: topbar + settings must both call DemoTheme.apply
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (DemoTheme.getPref() === 'system') DemoTheme.apply('system');
  });
})();
```

### 3.3 `router.js` (optional tab + stack)

> **Starter default** uses Hash + `history` in `starter/assets/js/app.js`.  
> Use the stack router below only when you need multi-level detail push/pop beyond hash pages. Do **not** run both routers in parallel.

```js
(function () {
  const stack = [];
  let tab = 'home';

  window.DemoRouter = {
    getTab: () => tab,
    getStack: () => stack.slice(),

    goTab(next) {
      tab = next;
      document.getElementById('app')?.setAttribute('data-view', next);
      document.querySelectorAll('#tabbar [data-tab]').forEach((b) => {
        b.classList.toggle('is-on', b.dataset.tab === next);
      });
      const main = document.getElementById('main');
      if (main) main.scrollTop = 0;
      window.dispatchEvent(new CustomEvent('demo:route', { detail: { type: 'tab', tab } }));
    },

    push(route) {
      // route: { name, params, sourceTab, scrollTop }
      const main = document.getElementById('main');
      stack.push({
        ...route,
        sourceTab: tab,
        scrollTop: main ? main.scrollTop : 0
      });
      window.dispatchEvent(new CustomEvent('demo:route', { detail: { type: 'push', route } }));
    },

    back() {
      const prev = stack.pop();
      if (!prev) {
        this.goTab(tab);
        return null;
      }
      this.goTab(prev.sourceTab || tab);
      const main = document.getElementById('main');
      if (main) main.scrollTop = prev.scrollTop || 0;
      window.dispatchEvent(new CustomEvent('demo:route', { detail: { type: 'back', route: prev } }));
      return prev;
    }
  };
})();
```

---

## 4. JS — icons (SVG dictionary)

```js
// icons.js — NEVER use 文/§/!/⌖/♫ as production UI icons
(function () {
  const stroke = 'fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"';
  const svg = (body) =>
    `<svg width="20" height="20" viewBox="0 0 24 24" ${stroke} aria-hidden="true">${body}</svg>`;

  window.DemoIcons = {
    book: svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5Z" fill="currentColor" fill-opacity=".14"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5a2.5 2.5 0 0 0 2.5-2.5Z"/><path d="M7.5 8h2M7.5 11.5h2M14.5 8h2M14.5 11.5h2"/>'),
    chat: svg('<path d="M21 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2.5V11.5A7.5 7.5 0 0 1 10.5 4h3A7.5 7.5 0 0 1 21 11.5Z" fill="currentColor" fill-opacity=".14"/><path d="M8 9.5h8M8 13.5h5"/>'),
    pin: svg('<path d="M12 21s6.5-5.3 6.5-11a6.5 6.5 0 1 0-13 0c0 5.7 6.5 11 6.5 11Z" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="10" r="2.4"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" fill-opacity=".16"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/>'),
    headphones: svg('<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="7" rx="2" fill="currentColor" fill-opacity=".16"/><rect x="17" y="13" width="4" height="7" rx="2" fill="currentColor" fill-opacity=".16"/>'),
    cloud: svg('<path d="M7.5 19h9.5a4.5 4.5 0 0 0 .8-8.9A6 6 0 0 0 6.2 8.5 4.5 4.5 0 0 0 7.5 19Z" fill="currentColor" fill-opacity=".14"/><path d="M12 11v4M10 13h4"/>'),
    alert: svg('<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity=".14"/><path d="M12 8v4.5"/><circle cx="12" cy="16" r=".8" fill="currentColor"/>'),
    photo: svg('<rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor" fill-opacity=".14"/><circle cx="9" cy="10" r="1.5"/><path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.1 0L7 18"/>')
  };

  // SECURITY: only dictionary keys. Never accept arbitrary strings starting with "<svg".
  window.demoIconHTML = function (key) {
    if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(DemoIcons, key)) return '';
    return DemoIcons[key];
  };

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
    );
  }
})();
```

**Card render pattern**

```js
function cardHTML(item) {
  return `<button type="button" class="study-card" data-action="${item.id}">
    <span class="study-card-icon icon-slot">${demoIconHTML(item.icon)}</span>
    <span class="study-card-copy"><b>${escapeHtml(item.title)}</b><small>${escapeHtml(item.desc)}</small></span>
  </button>`;
}
```

---

## 5. JS — display mask vs storage

```js
// display-mask.js
(function () {
  // Demo: simple replace. Production: DFA/AC + curated word lists, e.g.
  // GitHub houbb/sensitive-word + cjh0613/tencent-sensitive-words / fwwdn/sensitive-stop-words
  // (+ platform msgSecCheck). Never treat this demo list as the full production lexicon.
  const BAD = [/badword/gi]; // replace with project list loader

  window.demoDisplay = function (text) {
    let s = String(text ?? '');
    BAD.forEach((re) => { s = s.replace(re, '***'); });
    return s;
  };

  // send / persist ORIGINAL
  window.demoSendText = function (list, text) {
    list.push({ from: 'me', type: 'text', text: String(text), at: Date.now() });
    // render uses demoDisplay(text)
  };
})();
```

```html
<!-- render -->
<div class="bubble">${escapeHtml(demoDisplay(msg.text))}</div>
```

---

## 6. JS — fullscreen camera (session seq + pagehide)

```js
// camera.js — pattern from a real H5 demo camera fix
(function () {
  let stream = null;
  let seq = 0;
  let facing = 'environment';

  function stopStream() {
    try { stream?.getTracks()?.forEach((t) => t.stop()); } catch (_) {}
    stream = null;
  }

  function close() {
    seq++; // invalidate in-flight getUserMedia
    stopStream();
    const el = document.getElementById('fs-cam');
    if (el) el.remove();
  }

  window.addEventListener('pagehide', close);

  async function getStream() {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('INSECURE_OR_UNSUPPORTED');
    }
    const tries = [
      { video: { facingMode: { ideal: facing } }, audio: false },
      { video: true, audio: false }
    ];
    let last;
    for (const c of tries) {
      try { return await navigator.mediaDevices.getUserMedia(c); }
      catch (e) { last = e; }
    }
    throw last || new Error('GUM_FAILED');
  }

  window.DemoCamera = {
    close,
    async open({ onCapture } = {}) {
      const my = ++seq;
      close(); // ensure previous dead
      seq = my;

      const root = document.createElement('div');
      root.id = 'fs-cam';
      root.innerHTML = `
        <div class="fs-cam-ui">
          <video id="fs-cam-video" playsinline muted autoplay></video>
          <div class="fs-cam-actions">
            <button type="button" data-act="close">Close</button>
            <button type="button" data-act="shot">Shutter</button>
            <button type="button" data-act="flip">Flip</button>
            <button type="button" data-act="file" hidden>Album</button>
            <button type="button" data-act="native" hidden>System camera</button>
          </div>
        </div>`;
      document.getElementById('overlay-root')?.appendChild(root) || document.body.appendChild(root);

      const video = root.querySelector('video');
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;

      const showFallback = () => {
        root.querySelector('[data-act="file"]').hidden = false;
        root.querySelector('[data-act="native"]').hidden = false;
      };

      const timer = setTimeout(() => { if (my === seq) showFallback(); }, 8000);

      try {
        const s = await getStream();
        if (my !== seq) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        video.srcObject = s;
        try { await video.play(); } catch (_) {}
      } catch {
        if (my === seq) showFallback();
      } finally {
        clearTimeout(timer);
      }

      root.addEventListener('click', async (e) => {
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (!act) return;
        if (act === 'close') return close();
        if (act === 'flip') {
          facing = facing === 'environment' ? 'user' : 'environment';
          return DemoCamera.open({ onCapture });
        }
        if (act === 'shot') {
          const c = document.createElement('canvas');
          c.width = video.videoWidth || 1280;
          c.height = video.videoHeight || 720;
          c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
          const dataUrl = c.toDataURL('image/jpeg', 0.92);
          close();
          onCapture?.(dataUrl);
        }
        if (act === 'file') document.getElementById('file-input')?.click();
        if (act === 'native') {
          // optional: <input capture="environment">
          document.getElementById('file-input-capture')?.click();
        }
      });
    }
  };
})();
```

```css
#fs-cam { position: fixed; inset: 0; z-index: 10000; background: #000; }
#fs-cam video { width: 100%; height: 100%; object-fit: cover; }
.fs-cam-actions {
  position: absolute; left: 0; right: 0; bottom: 0;
  display: flex; gap: 10px; justify-content: center;
  padding: 16px 16px calc(16px + env(safe-area-inset-bottom));
}
```

---

## 7. JS — chat more menu (friend vs group)

```js
// chat-menu.js
(function () {
  const KEY = '[STORAGE_NS]_chat_prefs';

  function readPrefs() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
  }
  function writePrefs(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (_) {}
  }

  function closeMenu() {
    const m = document.getElementById('chat-menu');
    if (!m) return;
    m.classList.remove('is-open');
    setTimeout(() => m.remove(), 220);
  }

  window.DemoChatMenu = {
    close: closeMenu,
    toggle(ev, kind, id) {
      ev?.stopPropagation?.();
      const key = `${kind}:${id}`;
      const existing = document.getElementById('chat-menu');
      if (existing?.dataset.key === key && existing.classList.contains('is-open')) {
        return closeMenu();
      }
      existing?.remove();

      const pref = readPrefs()[key] || { muted: false, blocked: false };
      const btn = ev?.currentTarget;
      const rect = btn?.getBoundingClientRect?.() || { bottom: 56, right: window.innerWidth - 16 };

      const menu = document.createElement('div');
      menu.id = 'chat-menu';
      menu.className = 'chat-menu';
      menu.dataset.key = key;
      menu.style.top = `${Math.round(rect.bottom + 8)}px`;
      menu.style.right = `${Math.max(12, Math.round(window.innerWidth - rect.right))}px`;
      menu.innerHTML = `
        <button type="button" class="chat-menu-item" data-act="mute">${pref.muted ? 'Unmute' : 'Mute'}</button>
        <button type="button" class="chat-menu-item" data-act="block">${pref.blocked ? 'Unblock' : 'Block'}</button>
        <div class="chat-menu-sep"></div>
        <button type="button" class="chat-menu-item is-danger" data-act="remove">
          ${kind === 'friend' ? 'Delete friend' : 'Leave group'}
        </button>`;
      document.body.appendChild(menu);
      requestAnimationFrame(() => menu.classList.add('is-open'));

      menu.addEventListener('click', (e) => {
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (!act) return;
        const prefs = readPrefs();
        const st = prefs[key] || { muted: false, blocked: false };
        if (act === 'mute') { st.muted = !st.muted; prefs[key] = st; writePrefs(prefs); closeMenu(); toast(st.muted ? 'Muted' : 'Unmuted'); }
        if (act === 'block') { st.blocked = !st.blocked; prefs[key] = st; writePrefs(prefs); closeMenu(); toast(st.blocked ? 'Blocked' : 'Unblocked'); }
        if (act === 'remove') {
          closeMenu();
          window.dispatchEvent(new CustomEvent('demo:chat-remove', { detail: { kind, id } }));
        }
      });
    }
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#chat-menu, .chat-more')) closeMenu();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  function toast(msg) { window.toast?.(msg) || console.log(msg); }
})();
```

**Header buttons**

```html
<button type="button" class="chat-more" aria-label="More"
  onclick="DemoChatMenu.toggle(event,'friend','u_123')">···</button>
```

---

## 8. JS — member strip HTML

```js
function memberStripHTML(members, onOpenInfo) {
  const palette = ['#5b7cfa', '#3b9b8f', '#e07a5f', '#8b6fd9', '#d9822b'];
  const avatars = members.slice(0, 5).map((m, i) =>
    `<span class="av" style="background:${palette[i % palette.length]}" title="${escapeHtml(m)}">${escapeHtml(String(m).slice(0, 1))}</span>`
  ).join('');
  const chips = members.map((m) => `<span class="member-chip">${escapeHtml(m)}</span>`).join('');
  return `<div class="member-bar" role="button" tabindex="0">
    <div class="av-stack">${avatars}</div>
    <div class="member-names">${chips}</div>
    <span class="member-count">${members.length} ›</span>
  </div>`;
}
```

---

## 9. JS — mock API adapter

```js
(function () {
  window.DemoAPI = {
    async request(path, { method = 'GET', body } = {}) {
      await delay(200 + Math.random() * 300);
      // NEVER claim cloud sync / payment success without demo:true
      return {
        demo: true,
        status: 'success',
        data: fixtureFor(path, body),
        message: 'Demo response (not a production service)'
      };
    }
  };

  function delay(ms) { return new Promise((r) => setTimeout(r, ms)); }
  function fixtureFor(path) { return { path, items: [] }; }
})();
```

UI copy: use “演示结果已生成 / 已保存到本次演示”, never “已保存到云端 / 支付成功” unless wired and evidenced.

---

## 10. HTML — composer (single DOM, no ghost controls)

```html
<div class="composer" id="composer">
  <button type="button" class="icon-btn" id="btn-mic" aria-label="Voice">${/* DemoIcons.mic */}</button>
  <textarea id="composer-input" rows="1" placeholder="Message…"></textarea>
  <button type="button" class="icon-btn" id="btn-cam" aria-label="Camera">${/* DemoIcons.photo */}</button>
  <!-- NO leftover train-mode / speaker / tip chips in DOM -->
</div>
```

**Delete** unused controls from HTML/JS; do not `display:none` forever.

---

## 11. CSS — study / work cards grid

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.study-card {
  display: flex; align-items: center; gap: 10px;
  text-align: left; width: 100%;
  padding: 12px; border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
}
.study-card-copy { flex: 1; min-width: 0; background: transparent; }
.study-card-copy b { display: block; font-size: 13px; }
.study-card-copy small { display: block; margin-top: 4px; color: var(--ink-2); font-size: 11px; }

@media (max-width: 360px) {
  .card-grid { grid-template-columns: 1fr; }
}
```

---

## 12. Minimal `app.js` boot

```js
(function () {
  DemoTheme.apply(DemoTheme.getPref());
  document.getElementById('theme-toggle')?.addEventListener('click', () => DemoTheme.toggle());
  document.getElementById('tabbar')?.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]')?.dataset.tab;
    if (tab) DemoRouter.goTab(tab);
  });
  DemoRouter.goTab(DemoStore.load().tab || 'home');
})();
```

---

## 13. Acceptance snippets AI must run after using this kit

```text
[ ] #app is single column 100dvh; main scrolls; tabbar safe-area OK
[ ] data-theme toggles all surfaces; no [class*="card"] collateral damage
[ ] Icons are SVG currentColor; escaping does not break SVG
[ ] Camera: leave page → tracks stopped (seq invalidated)
[ ] Chat ··· : mute/block/remove; Esc/outside closes; animation opens
[ ] Member strip: avatars + chips, not "A · B · C" only
[ ] Masked display; storage keeps original text
[ ] Mock responses include demo:true; UI copy not “cloud saved”
[ ] No vendor API keys in frontend
[ ] Composer DOM has only intended controls
```

---

## 14. Prompt fragment (paste into task)

```text
Copy h5-demo-kit/starter/ as the only runnable base (or map its modules into the existing repo).
Do not invent a second #app / theme / router. Prefer starter Hash routing; DemoRouter below is optional for stack-heavy apps.
Rename tokens / STORAGE_NS / page copy to this project. Keep demoApi mock-marked.
After changes, run starter README smoke checklist (+ kit §13) and report PASS/FAIL with evidence.
```

---

## 15. Hash router + event delegation (from `starter/assets/js/app.js`)

Prefer starter’s patterns when you need a single-file bootable demo:

```js
// Hash route
function navigate(route) {
  if (!PAGE_META[route]) return;
  state.route = route;
  history.pushState({ route }, '', `#${route}`);
  render();
}

window.addEventListener('popstate', routeFromLocation);
window.addEventListener('hashchange', routeFromLocation);

// Event delegation (avoid re-binding on every render)
document.addEventListener('click', (event) => {
  const routeBtn = event.target.closest('[data-route]');
  if (routeBtn) { navigate(routeBtn.dataset.route); return; }
  const actionBtn = event.target.closest('[data-action]');
  if (!actionBtn) return;
  // switch(actionBtn.dataset.action) { ... }
});
```

Also reuse starter for: modal focus restore, toast, `escapeHTML`, defensive `localStorage` hydrate, image type/size pre-check, and centralized `demoApi` (never claim cloud success).

---

## Revision

| Date | Note |
|---|---|
| 2026-12-14 | Initial kit distilled from mobile H5 demo practices (shell, theme traps, SVG icons, camera session, chat menu, mask-vs-store) |
| 2026-12-14 | Linked `starter/` runnable kit + general-reuse handbook; added §15 hash router / delegation notes |
| 2026-12-14 | Declared starter as sole runnable source; DemoRouter marked optional; AI prompt points at starter/ |
