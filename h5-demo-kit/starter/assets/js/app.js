/*
 * H5 Demo Kit — single app entry (Hash router)
 * Feature status: ACTIVE-DEMO | PLACEHOLDER | SERVICE-REQUIRED
 * Depends on: icons, store, theme, mask, camera, chat-menu
 */
(() => {
  'use strict';

  const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
  const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  /** Replace this config when reusing across domains — sample domain ≠ product defaults */
  const DEMO_CONFIG = {
    productName: '[PRODUCT]',
    projectLevel: 'STATIC_MOCK_DEMO',
    primaryTaskLabel: '主要任务',
    categories: ['全部', '上装', '下装', '外套', '鞋履', '配饰'],
    exploreItems: ['推荐内容 A', '推荐内容 B', '推荐内容 C', '推荐内容 D'],
    features: {
      createTask: 'ACTIVE-DEMO',
      camera: 'ACTIVE-DEMO',
      chat: 'ACTIVE-DEMO',
      settings: 'ACTIVE-DEMO',
      library: 'ACTIVE-DEMO',
      orders: 'PLACEHOLDER',
      uploadServer: 'SERVICE-REQUIRED',
      realAi: 'SERVICE-REQUIRED'
    }
  };

  const PAGE_META = {
    home: { title: '首页', eyebrow: 'WELCOME' },
    create: { title: '创建体验', eyebrow: 'CREATE' },
    library: { title: '我的资产', eyebrow: 'LIBRARY' },
    explore: { title: '发现内容', eyebrow: 'EXPLORE' },
    me: { title: '个人中心', eyebrow: 'ACCOUNT' },
    settings: { title: '设置', eyebrow: 'PREFERENCES' },
    chat: { title: '会话演示', eyebrow: 'CHAT' }
  };

  const state = DemoStore.load();
  const main = document.querySelector('#app-main');
  const title = document.querySelector('#header-title');
  const eyebrow = document.querySelector('#header-eyebrow');
  const modalLayer = document.querySelector('#modal-layer');
  const modalContent = document.querySelector('#modal-content');
  const toast = document.querySelector('#toast');
  let toastTimer = null;
  let previousFocus = null;
  let previousOverflow = '';
  let capturePreview = null;
  let taskToken = 0;
  let lastHash = '';
  const internalStack = [];

  function persist() {
    if (!DemoStore.save(state)) showToast('本次状态未能保存到本机');
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function navigate(route, { replace = false, fromPop = false } = {}) {
    if (!PAGE_META[route]) return;
    if (!fromPop && route === state.route) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!fromPop && !replace && state.route && state.route !== route) {
      internalStack.push(state.route);
      if (internalStack.length > 40) internalStack.shift();
    }
    state.route = route;
    DemoStore.save({ ...state, route });
    const hash = `#${route}`;
    if (replace || location.hash === hash) {
      history.replaceState({ route, demo: true }, '', hash);
    } else {
      history.pushState({ route, demo: true }, '', hash);
    }
    lastHash = hash;
    closeModal();
    DemoChatMenu.close?.();
    render();
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function routeFromLocation() {
    const hash = location.hash || '#home';
    if (hash === lastHash && state.route && PAGE_META[state.route]) {
      // dedupe popstate+hashchange double fire
      return;
    }
    let route = hash.replace(/^#\/?/, '');
    if (!PAGE_META[route]) {
      route = 'home';
      history.replaceState({ route, demo: true }, '', '#home');
    }
    lastHash = `#${route}`;
    state.route = route;
    render();
  }

  function goBack() {
    const prev = internalStack.pop();
    if (prev && PAGE_META[prev]) return navigate(prev, { replace: true, fromPop: true });
    if (state.route !== 'home') return navigate('home', { replace: true });
    showToast('已在首页');
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  function openModal(html) {
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    modalContent.innerHTML = html;
    modalLayer.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusable = modalLayer.querySelector('button, [href], input, select, textarea');
    (focusable || modalLayer.querySelector('.modal-close'))?.focus();
  }

  function closeModal() {
    if (modalLayer.hidden) return;
    modalLayer.hidden = true;
    modalContent.replaceChildren();
    document.body.style.overflow = previousOverflow;
    previousFocus?.focus?.();
  }

  function trapModalFocus(event) {
    if (modalLayer.hidden || event.key !== 'Tab') return;
    const nodes = [...modalLayer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function render() {
    const meta = PAGE_META[state.route] || PAGE_META.home;
    title.textContent = meta.title;
    eyebrow.textContent = meta.eyebrow;
    document.getElementById('app')?.setAttribute('data-view', state.route);

    document.querySelectorAll('#tabbar [data-route]').forEach((button) => {
      const on = button.dataset.route === state.route ||
        (state.route === 'chat' && button.dataset.route === 'me') ||
        (state.route === 'settings' && button.dataset.route === 'me');
      button.classList.toggle('is-active', on);
      if (on) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });

    const pages = {
      home: renderHome,
      create: renderCreate,
      library: renderLibrary,
      explore: renderExplore,
      me: renderMe,
      settings: renderSettings,
      chat: renderChat
    };
    try {
      main.innerHTML = pages[state.route]();
      demoMountIcons(main);
    } catch (error) {
      console.error(error);
      main.innerHTML = `<section class="card"><h2>页面渲染失败</h2><p class="helper">可返回首页重试。错误已写入控制台。</p><button class="button" data-action="go-home">回首页</button></section>`;
    }
  }

  function renderHome() {
    return `
      <section class="hero">
        <div>
          <p class="eyebrow">${escapeHTML(DEMO_CONFIG.productName)} · ${escapeHTML(DEMO_CONFIG.projectLevel)}</p>
          <h2>一套模板<br>走通主路径。</h2>
          <p>示例业务可替换。先改 DEMO_CONFIG，再改页面与 mock。</p>
        </div>
        <div class="button-row">
          <button class="button" data-action="go-create">开始体验</button>
          <button class="button secondary" data-action="go-library">查看资产</button>
        </div>
      </section>
      <section class="section">
        <div class="section-heading"><div><h2>核心入口</h2><p>ACTIVE-DEMO 可点通；PLACEHOLDER 仅占位。</p></div></div>
        <div class="grid">
          <button class="action-card" data-route="create"><strong>${escapeHTML(DEMO_CONFIG.primaryTaskLabel)}</strong><span>表单 · 上传预检 · Mock</span><span class="pill">${DEMO_CONFIG.features.createTask}</span></button>
          <button class="action-card" data-route="library"><strong>个人资产</strong><span>分类 · 空状态 · 详情</span><span class="pill">${DEMO_CONFIG.features.library}</span></button>
          <button class="action-card" data-route="chat"><strong>会话演示</strong><span>菜单 · 展示脱敏</span><span class="pill">${DEMO_CONFIG.features.chat}</span></button>
          <button class="action-card" data-route="me"><strong>个人中心</strong><span>设置 · 主题 · 边界</span><span class="pill">ACTIVE-DEMO</span></button>
        </div>
      </section>
      <section class="section">
        <div class="section-heading"><div><h2>能力卡片</h2><p>图标仅来自 DemoIcons 字典。</p></div></div>
        ${[
          { icon: 'camera', title: '相机会话', desc: '先绑关闭 · 超时作废 · 快门就绪', action: 'open-camera' },
          { icon: 'chat', title: '会话菜单', desc: '静音 / 屏蔽 / 删除', action: 'go-chat' },
          { icon: 'alert', title: '展示脱敏', desc: '存储原文，渲染打码', action: 'go-chat' }
        ].map((item) => `
          <button type="button" class="study-card" data-action="${item.action}">
            <span class="study-card-icon icon-slot icon-slot--lg">${demoIconHTML(item.icon)}</span>
            <span class="study-card-copy"><b>${escapeHTML(item.title)}</b><small>${escapeHTML(item.desc)}</small></span>
            <span class="study-card-arrow">${demoIconHTML('back')}</span>
          </button>`).join('')}
      </section>
      <section class="section card">
        <div class="section-heading"><div><h2>演示边界</h2><p>Mock ≠ 生产服务。</p></div><span class="pill">Mock</span></div>
        <p class="helper">订单=${DEMO_CONFIG.features.orders}；服务端上传=${DEMO_CONFIG.features.uploadServer}；真实 AI=${DEMO_CONFIG.features.realAi}。</p>
      </section>`;
  }

  function renderCreate() {
    const preview = capturePreview
      ? `<img src="${escapeHTML(capturePreview)}" alt="拍摄预览" style="max-width:100%;border-radius:14px;margin-top:8px" />`
      : '<span class="helper">尚未拍摄或选择图片。</span>';
    return `
      <section class="section-heading"><div><h2>创建新内容</h2><p>表单 + 上传预检 + 可选相机。</p></div><span class="pill">${DEMO_CONFIG.features.createTask}</span></section>
      <section class="card">
        <form id="create-form">
          <div class="field"><label for="task-name">任务名称</label><input id="task-name" name="taskName" maxlength="60" required placeholder="输入本次任务名称" /></div>
          <div class="field"><label for="task-note">补充说明</label><textarea id="task-note" name="note" maxlength="500" placeholder="选填"></textarea><span class="helper">最多 500 字。</span></div>
          <div class="field"><label for="image-upload">上传参考图片</label><input id="image-upload" name="image" type="file" accept="image/jpeg,image/png,image/webp" /><span class="helper">JPEG/PNG/WebP，≤ 8 MB。服务端上传=${DEMO_CONFIG.features.uploadServer}。</span></div>
          <div id="upload-preview" class="helper" aria-live="polite">尚未选择图片。</div>
          <div class="button-row">
            <button class="button" type="submit">生成演示结果</button>
            <button class="button secondary" type="button" data-action="open-camera">打开相机</button>
            <button class="button ghost" type="reset">重置</button>
          </div>
        </form>
      </section>
      <section class="section photo-hero">
        <strong>相机预览区</strong>
        <p class="helper">离开页 / 切后台 / Esc 会停轨；超时作废迟到的 stream。</p>
        <div id="capture-preview">${preview}</div>
      </section>
      <section class="section card">
        <h2>流程状态</h2>
        <p class="helper">待提交 → 处理中 → 成功 / 失败。切页后旧任务不弹窗污染。</p>
        <div id="task-status" class="status"><span class="status-dot"></span><span>等待提交</span></div>
      </section>`;
  }

  function renderLibrary() {
    const categories = DEMO_CONFIG.categories;
    const filtered = state.selectedCategory === '全部'
      ? state.items
      : state.items.filter((item) => item.category === state.selectedCategory);
    return `
      <section class="section-heading"><div><h2>已保存内容</h2><p>示例分类可经 DEMO_CONFIG 替换。</p></div><button class="text-link" data-action="add-item">新增</button></section>
      <div class="chip-row">${categories.map((category) =>
        `<button class="chip ${state.selectedCategory === category ? 'is-selected' : ''}" data-category="${escapeHTML(category)}">${escapeHTML(category)}</button>`
      ).join('')}</div>
      <section class="section grid">${filtered.length ? filtered.map((item) => `
        <article class="card item-card">
          <div class="item-visual">${demoIconHTML('photo')}</div>
          <div class="item-info">
            <strong>${escapeHTML(item.name)}</strong>
            <p>${escapeHTML(item.category)} · ${escapeHTML(item.description)}</p>
            <div class="button-row"><button class="button secondary" data-item-detail="${escapeHTML(item.id)}">查看</button></div>
          </div>
        </article>`).join('') : `<div class="empty-state" style="grid-column:1/-1"><strong>暂无内容</strong>更换筛选或新增一条。</div>`}</section>`;
  }

  function renderExplore() {
    return `
      <section class="section-heading"><div><h2>发现与选择</h2><p>静态示例列表。</p></div><span class="pill">ACTIVE-DEMO</span></section>
      <section class="grid">
        ${DEMO_CONFIG.exploreItems.map((name, index) => `
          <article class="card item-card">
            <div class="item-visual">${demoIconHTML('explore')}</div>
            <div class="item-info">
              <strong>${escapeHTML(name)}</strong>
              <p>分类信息 · 关键属性</p>
              <button class="text-link" data-product-detail="${index}">查看详情 →</button>
            </div>
          </article>`).join('')}
      </section>`;
  }

  function renderMe() {
    return `
      <section class="card">
        <div class="section-heading"><div><h2>账户概览</h2><p>仅 Demo 身份。</p></div><span class="pill">演示用户</span></div>
        <p><strong>${escapeHTML(state.displayName || '访客账户')}</strong></p>
        <p class="helper">正式项目说明登录来源、退出与数据隔离。</p>
      </section>
      <section class="section link-list">
        <button class="link-row" data-action="go-chat"><span>会话演示</span><span class="helper">${DEMO_CONFIG.features.chat}</span></button>
        <button class="link-row" data-action="go-orders"><span>订单记录</span><span class="helper">${DEMO_CONFIG.features.orders}</span></button>
        <button class="link-row" data-action="open-settings"><span>偏好设置</span><span class="helper">${DEMO_CONFIG.features.settings}</span></button>
        <button class="link-row" data-action="show-data-boundary"><span>数据说明</span><span class="helper">本地 ≠ 云端</span></button>
      </section>`;
  }

  function renderSettings() {
    const pref = DemoTheme.getPref();
    return `
      <section class="card">
        <h2>设置</h2>
        <p class="helper">显示名与主题写入本机（${DEMO_CONFIG.features.settings}）。</p>
        <div class="field"><label for="display-name">显示名称</label><input id="display-name" value="${escapeHTML(state.displayName)}" placeholder="输入显示名称" maxlength="40" /></div>
        <div class="field">
          <label for="theme-pref">外观</label>
          <select id="theme-pref">
            <option value="system" ${pref === 'system' ? 'selected' : ''}>跟随系统</option>
            <option value="light" ${pref === 'light' ? 'selected' : ''}>浅色</option>
            <option value="dark" ${pref === 'dark' ? 'selected' : ''}>深色</option>
          </select>
        </div>
        <div class="button-row">
          <button class="button" data-action="save-settings">保存设置</button>
          <button class="button secondary" data-action="clear-demo-data">清除本地演示数据</button>
        </div>
      </section>`;
  }

  function renderChat() {
    const msgs = (state.messages || []).map((msg) => {
      const shown = escapeHTML(demoDisplay(msg.text));
      return `<div class="bubble ${msg.from === 'me' ? 'is-me' : ''}">${shown}</div>`;
    }).join('');
    return `
      <button type="button" class="member-bar" data-action="chat-more" data-kind="group" data-id="demo-group" aria-haspopup="menu">
        <div class="av-stack">
          <span class="av">A</span><span class="av">B</span><span class="av">C</span>
        </div>
        <span class="member-chip">3 位成员</span>
        <span style="margin-left:auto">${demoIconHTML('more')}</span>
      </button>
      <p class="helper" style="margin-top:10px">发送「违禁词示例」可看展示脱敏；存储仍是原文。脱敏策略按业务/合规配置，非无限留存原文。</p>
      <div class="chat-thread" aria-live="polite">${msgs || '<p class="helper">暂无消息</p>'}</div>
      <form class="composer" id="chat-form">
        <label class="visually-hidden" for="chat-input">消息</label>
        <input id="chat-input" name="text" maxlength="500" placeholder="输入消息" autocomplete="off" />
        <button class="button" type="submit">发送</button>
      </form>`;
  }

  function onClick(event) {
    const routeButton = event.target.closest('[data-route]');
    if (routeButton) return navigate(routeButton.dataset.route);

    const categoryButton = event.target.closest('[data-category]');
    if (categoryButton) {
      state.selectedCategory = categoryButton.dataset.category;
      persist();
      return render();
    }

    const detailButton = event.target.closest('[data-item-detail]');
    if (detailButton) return showItemDetail(detailButton.dataset.itemDetail);

    const productButton = event.target.closest('[data-product-detail]');
    if (productButton) return showProductDetail(productButton.dataset.productDetail);

    const more = event.target.closest('[data-action="chat-more"]');
    if (more) {
      return DemoChatMenu.toggle(event, more.dataset.kind || 'group', more.dataset.id || 'demo');
    }

    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) return;
    const actions = {
      'go-create': () => navigate('create'),
      'go-library': () => navigate('library'),
      'go-chat': () => navigate('chat'),
      'go-home': () => navigate('home'),
      'back': goBack,
      'open-settings': () => navigate('settings'),
      'toggle-theme': () => { DemoTheme.toggle(); showToast('主题已切换'); },
      'close-modal': closeModal,
      'modal-primary': () => { closeModal(); showToast('主操作已触发（演示）'); },
      'add-item': addDemoItem,
      'go-orders': () => showToast(`订单入口状态：${DEMO_CONFIG.features.orders}（未实现真实流程）`),
      'show-data-boundary': () => openModal('<h2 id="modal-title">数据边界</h2><p class="helper">当前仅用静态数据与浏览器本地存储，不代表真实账号、订单或云端。</p>'),
      'save-settings': saveSettings,
      'clear-demo-data': clearDemoData,
      'open-camera': openCamera
    };
    actions[actionButton.dataset.action]?.();
  }

  function openCamera() {
    const routeAtOpen = state.route;
    DemoCamera.open({
      onCapture: (dataUrl) => {
        capturePreview = dataUrl;
        showToast('已获取演示图片（未上传）');
        if (state.route === routeAtOpen && state.route === 'create') render();
      }
    });
  }

  function showItemDetail(id) {
    const item = state.items.find((entry) => entry.id === id);
    if (!item) return showToast('内容不存在或已被删除');
    openModal(`<h2 id="modal-title">${escapeHTML(item.name)}</h2><p class="helper">分类：${escapeHTML(item.category)}</p><p>${escapeHTML(item.description)}</p>`);
  }

  function showProductDetail(id) {
    openModal(`<h2 id="modal-title">${escapeHTML(DEMO_CONFIG.exploreItems[Number(id)] || '详情')}</h2><p class="helper">详情典型信息：卖点、规格、价格、库存、服务规则、限制与主操作。</p><div class="button-row"><button class="button" data-action="modal-primary">执行主操作</button><button class="button secondary" data-action="close-modal">关闭</button></div>`);
  }

  function addDemoItem() {
    state.items.unshift({
      id: `item-${Date.now()}`,
      name: '新建示例内容',
      category: DEMO_CONFIG.categories[1] || '上装',
      description: '演示新增 · 未上传真实文件'
    });
    persist();
    render();
    showToast('已新增一条演示内容');
  }

  function saveSettings() {
    const name = document.querySelector('#display-name')?.value.trim() || '';
    const themePref = document.querySelector('#theme-pref')?.value || 'system';
    state.displayName = name.slice(0, 40);
    const ok = DemoStore.save(state);
    DemoTheme.apply(themePref);
    showToast(ok ? '设置已保存到本机' : '主题已应用，但本机存储失败');
  }

  function clearDemoData() {
    DemoStore.clear();
    Object.assign(state, DemoStore.defaults());
    capturePreview = null;
    internalStack.length = 0;
    closeModal();
    DemoTheme.apply('system');
    render();
    showToast('本地演示数据已重置');
  }

  function validateImage(file) {
    if (!file) return '未选择文件';
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return '请选择 JPEG、PNG 或 WebP';
    if (file.size > MAX_UPLOAD_BYTES) return '图片超过 8 MB，请压缩后重试';
    return '';
  }

  function onChange(event) {
    if (event.target.id !== 'image-upload') return;
    const file = event.target.files?.[0];
    const preview = document.querySelector('#upload-preview');
    if (!file) { if (preview) preview.textContent = '尚未选择图片。'; return; }
    const error = validateImage(file);
    if (error) {
      event.target.value = '';
      if (preview) preview.textContent = error;
      return;
    }
    if (preview) preview.textContent = `已选择：${file.name}（${(file.size / 1024 / 1024).toFixed(2)} MB）。仅前端校验，未上传。`;
  }

  function onReset(event) {
    if (event.target.id !== 'create-form') return;
    capturePreview = null;
    requestAnimationFrame(() => {
      const preview = document.querySelector('#upload-preview');
      if (preview) preview.textContent = '尚未选择图片。';
      const cap = document.querySelector('#capture-preview');
      if (cap) cap.innerHTML = '<span class="helper">尚未拍摄或选择图片。</span>';
      const status = document.querySelector('#task-status span:last-child');
      if (status) status.textContent = '等待提交';
    });
  }

  async function onSubmit(event) {
    if (event.target.id === 'chat-form') {
      event.preventDefault();
      const input = event.target.elements.text;
      demoSendText(state.messages, input.value);
      persist();
      input.value = '';
      render();
      document.querySelector('#chat-input')?.focus();
      return;
    }
    if (event.target.id !== 'create-form') return;
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const file = form.elements.image.files?.[0];
    const uploadError = file ? validateImage(file) : '';
    if (uploadError) return showToast(uploadError);

    const myTask = ++taskToken;
    const routeAtStart = state.route;
    const submitButton = form.querySelector('[type="submit"]');
    const status = document.querySelector('#task-status span:last-child');
    submitButton.disabled = true;
    submitButton.textContent = '处理中…';
    if (status) status.textContent = '处理中（模拟）';

    try {
      const payload = {
        taskName: form.elements.taskName.value.trim(),
        note: form.elements.note.value.trim(),
        hasImage: Boolean(file || capturePreview)
      };
      const result = await demoApi.createTask(payload);
      if (myTask !== taskToken || state.route !== routeAtStart) {
        // Stale: user left create page — keep result in state only
        state.lastResult = result;
        persist();
        return;
      }
      state.lastResult = result;
      persist();
      if (status) status.textContent = '演示完成';
      openModal(`<h2 id="modal-title">演示结果已生成</h2><p><strong>${escapeHTML(result.title)}</strong></p><p class="helper">${escapeHTML(result.description)}</p><button class="button" data-action="close-modal">完成</button>`);
    } catch (error) {
      console.error(error);
      if (myTask === taskToken && state.route === routeAtStart) {
        if (status) status.textContent = '处理失败，可重试';
        showToast(error.message || '处理失败，请稍后重试');
      }
    } finally {
      if (myTask === taskToken && submitButton.isConnected) {
        submitButton.disabled = false;
        submitButton.textContent = '生成演示结果';
      }
    }
  }

  const demoApi = {
    async createTask(payload) {
      await new Promise((resolve) => setTimeout(resolve, 450));
      if (!payload.taskName) throw new Error('请填写任务名称');
      return {
        id: `demo-${Date.now()}`,
        title: payload.taskName,
        description: '前端模拟接口返回成功。没有调用真实 AI 或远程服务。',
        demo: true
      };
    }
  };

  window.addEventListener('demo:chat-menu', (e) => {
    const { act } = e.detail || {};
    const map = { mute: '已更新静音', block: '已更新屏蔽', remove: '已执行移除（演示事件，未删云端关系）' };
    if (map[act]) showToast(map[act]);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (document.getElementById('fs-cam')) return DemoCamera.close();
      if (document.getElementById('chat-menu')) return DemoChatMenu.close();
      if (!modalLayer.hidden) return closeModal();
    }
    trapModalFocus(event);
  });

  main.addEventListener('click', onClick);
  main.addEventListener('change', onChange);
  main.addEventListener('submit', onSubmit);
  main.addEventListener('reset', onReset);
  document.querySelector('.app-header').addEventListener('click', onClick);
  document.querySelector('.tabbar').addEventListener('click', onClick);
  modalLayer.addEventListener('click', (event) => { if (event.target === modalLayer) closeModal(); });
  modalLayer.addEventListener('click', onClick);

  // Single routing signal: hashchange; popstate also updates hash — deduped in routeFromLocation
  window.addEventListener('hashchange', routeFromLocation);
  window.addEventListener('popstate', routeFromLocation);

  DemoTheme.boot();
  demoMountIcons(document);
  if (location.hash) routeFromLocation();
  else {
    history.replaceState({ route: 'home', demo: true }, '', '#home');
    lastHash = '#home';
    render();
  }

  window.DEMO_CONFIG = DEMO_CONFIG;
})();
