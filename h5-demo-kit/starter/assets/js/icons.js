/* SVG icon dictionary — only keys from DemoIcons are trusted; never insert arbitrary SVG strings */
(() => {
  'use strict';
  const stroke = 'fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"';
  const svg = (body) =>
    `<svg width="20" height="20" viewBox="0 0 24 24" ${stroke} aria-hidden="true">${body}</svg>`;

  window.DemoIcons = {
    home: svg('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1Z"/>'),
    library: svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5Z" fill="currentColor" fill-opacity=".14"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5a2.5 2.5 0 0 0 2.5-2.5Z"/><path d="M7.5 8h2M7.5 11.5h2M14.5 8h2M14.5 11.5h2"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    explore: svg('<circle cx="12" cy="12" r="8.5"/><path d="m14.5 9.5-1.2 3.8-3.8 1.2 1.2-3.8Z"/>'),
    me: svg('<circle cx="12" cy="8" r="3.2"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0"/>'),
    settings: svg('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M4.9 7.1l1.6 1.6M17.5 15.3l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.9 16.9l1.6-1.6M17.5 8.7l1.6-1.6"/>'),
    back: svg('<path d="M15 6 9 12l6 6"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: svg('<path d="M20 14.5A7.5 7.5 0 0 1 9.5 4 7.5 7.5 0 1 0 20 14.5Z"/>'),
    camera: svg('<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.2-1.8h4.6L15.5 6H17.5A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5Z"/><circle cx="12" cy="12.5" r="3.2"/>'),
    chat: svg('<path d="M21 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2.5V11.5A7.5 7.5 0 0 1 10.5 4h3A7.5 7.5 0 0 1 21 11.5Z" fill="currentColor" fill-opacity=".14"/><path d="M8 9.5h8M8 13.5h5"/>'),
    photo: svg('<rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor" fill-opacity=".14"/><circle cx="9" cy="10" r="1.5"/><path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.1 0L7 18"/>'),
    more: svg('<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>'),
    alert: svg('<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity=".14"/><path d="M12 8v4.5"/><circle cx="12" cy="16" r=".8" fill="currentColor"/>')
  };

  /** @param {string} key dictionary key only — arbitrary SVG strings are rejected */
  window.demoIconHTML = function (key) {
    if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(DemoIcons, key)) return '';
    return DemoIcons[key];
  };

  window.demoMountIcons = function (root = document) {
    root.querySelectorAll('[data-icon]').forEach((el) => {
      const html = demoIconHTML(el.getAttribute('data-icon'));
      if (html) el.innerHTML = html;
    });
  };
})();
