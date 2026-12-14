/* Versioned localStorage: schema normalize + migrate; defaults always deep-cloned */
(() => {
  'use strict';
  const NS = 'h5-demo-kit:state:v2';
  const VER = 2;
  const OLD_KEYS = ['h5-demo-kit:state:v1', 'demo-project:state:v1'];

  function createDefault() {
    return {
      version: VER,
      theme: 'system',
      route: 'home',
      selectedCategory: '全部',
      displayName: '',
      items: [
        { id: 'item-1', name: '示例单品 A', category: '上装', description: '示例数据 · 可替换' },
        { id: 'item-2', name: '示例单品 B', category: '下装', description: '示例数据 · 可替换' }
      ],
      messages: [
        { id: 'm1', from: 'peer', text: '你好，这是演示会话。', at: Date.now() - 60000 },
        { id: 'm2', from: 'me', text: '收到。敏感词在展示时脱敏，存储仍是原文。', at: Date.now() - 30000 }
      ],
      lastResult: null
    };
  }

  function cloneDefault() {
    return JSON.parse(JSON.stringify(createDefault()));
  }

  function normalizeItem(raw, index) {
    if (!raw || typeof raw !== 'object') return null;
    const id = typeof raw.id === 'string' && raw.id ? raw.id : `item-recovered-${index}`;
    const name = typeof raw.name === 'string' && raw.name ? raw.name.slice(0, 80) : '未命名';
    const category = typeof raw.category === 'string' && raw.category ? raw.category.slice(0, 40) : '全部';
    const description = typeof raw.description === 'string' ? raw.description.slice(0, 500) : '';
    return { id, name, category, description };
  }

  function normalizeMessage(raw, index) {
    if (!raw || typeof raw !== 'object') return null;
    const id = typeof raw.id === 'string' && raw.id ? raw.id : `m-recovered-${index}`;
    const from = raw.from === 'me' ? 'me' : 'peer';
    const text = typeof raw.text === 'string' ? raw.text.slice(0, 2000) : '';
    const at = typeof raw.at === 'number' ? raw.at : Date.now();
    if (!text) return null;
    return { id, from, text, at };
  }

  function normalizeState(parsed) {
    const next = cloneDefault();
    if (!parsed || typeof parsed !== 'object') return next;
    if (typeof parsed.theme === 'string') next.theme = parsed.theme;
    if (typeof parsed.route === 'string') next.route = parsed.route;
    if (typeof parsed.selectedCategory === 'string') next.selectedCategory = parsed.selectedCategory;
    if (typeof parsed.displayName === 'string') next.displayName = parsed.displayName.slice(0, 40);
    if (Array.isArray(parsed.items)) {
      const items = parsed.items.map(normalizeItem).filter(Boolean);
      if (items.length) next.items = items;
    }
    if (Array.isArray(parsed.messages)) {
      const messages = parsed.messages.map(normalizeMessage).filter(Boolean);
      if (messages.length) next.messages = messages;
    }
    next.lastResult = parsed.lastResult && typeof parsed.lastResult === 'object' ? parsed.lastResult : null;
    next.version = VER;
    return next;
  }

  function migrate(parsed) {
    // Demo preference data may reset; business-like items/messages are kept when schema-valid.
    return normalizeState(parsed);
  }

  function readRaw() {
    try {
      const raw = localStorage.getItem(NS);
      if (raw) return raw;
      for (const key of OLD_KEYS) {
        const legacy = localStorage.getItem(key);
        if (legacy) {
          try { localStorage.removeItem(key); } catch (_) {}
          return legacy;
        }
      }
    } catch (_) {}
    return null;
  }

  window.DemoStore = {
    NS,
    VER,
    load() {
      try {
        const raw = readRaw();
        if (!raw) return cloneDefault();
        const parsed = JSON.parse(raw);
        const next = parsed?.version === VER ? normalizeState(parsed) : migrate(parsed);
        // Persist normalized shape so corrupt fields do not linger.
        try { localStorage.setItem(NS, JSON.stringify(next)); } catch (_) {}
        return next;
      } catch {
        return cloneDefault();
      }
    },
    save(state) {
      try {
        localStorage.setItem(NS, JSON.stringify({ ...normalizeState(state), version: VER }));
        return true;
      } catch {
        return false;
      }
    },
    clear() {
      try {
        localStorage.removeItem(NS);
        OLD_KEYS.forEach((k) => localStorage.removeItem(k));
      } catch (_) {}
    },
    defaults: cloneDefault
  };
})();
