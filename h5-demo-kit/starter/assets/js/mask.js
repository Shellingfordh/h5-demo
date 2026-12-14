/* Display mask ≠ storage: mask for UI only. Whether to keep originals is a product/legal choice. */
(() => {
  'use strict';
  // Demo list only — replace with project word list / DFA / server moderation in production.
  const BAD = [/badword/gi, /违禁词示例/g];

  window.demoDisplay = function (text) {
    let s = String(text ?? '');
    BAD.forEach((re) => { s = s.replace(re, '***'); });
    return s;
  };

  // Demo default: keep original for round-trip illustration. Production must define retention.
  window.demoSendText = function (list, text) {
    const raw = String(text ?? '').trim();
    if (!raw) return null;
    const msg = { id: `m-${Date.now()}`, from: 'me', text: raw, at: Date.now() };
    list.push(msg);
    return msg;
  };
})();
