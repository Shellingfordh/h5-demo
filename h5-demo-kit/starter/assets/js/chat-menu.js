/* Friend / group ··· menu: mute · block · remove */
(() => {
  'use strict';
  const KEY = 'h5-demo-kit:chat-prefs:v1';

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
      const btn = ev?.currentTarget || ev?.target;
      const rect = btn?.getBoundingClientRect?.() || { bottom: 56, right: window.innerWidth - 16 };

      const menu = document.createElement('div');
      menu.id = 'chat-menu';
      menu.className = 'chat-menu';
      menu.dataset.key = key;
      menu.style.top = `${Math.round(rect.bottom + 8)}px`;
      menu.style.right = `${Math.max(12, Math.round(window.innerWidth - rect.right))}px`;
      menu.innerHTML = `
        <button type="button" class="chat-menu-item" data-act="mute">${pref.muted ? '取消静音' : '静音'}</button>
        <button type="button" class="chat-menu-item" data-act="block">${pref.blocked ? '解除屏蔽' : '屏蔽'}</button>
        <div class="chat-menu-sep"></div>
        <button type="button" class="chat-menu-item is-danger" data-act="remove">
          ${kind === 'friend' ? '删除好友' : '退出群聊'}
        </button>`;
      document.body.appendChild(menu);
      requestAnimationFrame(() => menu.classList.add('is-open'));

      menu.addEventListener('click', (e) => {
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (!act) return;
        const prefs = readPrefs();
        const cur = prefs[key] || { muted: false, blocked: false };
        if (act === 'mute') cur.muted = !cur.muted;
        if (act === 'block') cur.blocked = !cur.blocked;
        if (act === 'remove') delete prefs[key];
        else prefs[key] = cur;
        writePrefs(prefs);
        closeMenu();
        window.dispatchEvent(new CustomEvent('demo:chat-menu', { detail: { act, kind, id, pref: cur } }));
      });
    }
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#chat-menu') && !e.target.closest('[data-action="chat-more"]')) {
      closeMenu();
    }
  });
})();
