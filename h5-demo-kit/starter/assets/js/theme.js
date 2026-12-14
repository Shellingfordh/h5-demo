/* Single theme source: header toggle + settings must both call DemoTheme.apply */
(() => {
  'use strict';

  function resolve(pref) {
    if (pref === 'light' || pref === 'dark') return pref;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function syncToggle(mode) {
    const btn = document.getElementById('theme-toggle');
    if (!btn || !window.demoIconHTML) return;
    btn.innerHTML = demoIconHTML(mode === 'dark' ? 'sun' : 'moon');
    btn.setAttribute('aria-label', mode === 'dark' ? '切换到浅色' : '切换到深色');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#121612' : '#f4f5f3');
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
      syncToggle(mode);
      return mode;
    },
    toggle() {
      const next = this.getApplied() === 'dark' ? 'light' : 'dark';
      return this.apply(next);
    },
    boot() {
      this.apply(this.getPref());
    }
  };

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (DemoTheme.getPref() === 'system') DemoTheme.apply('system');
  });
})();
