/*
 * H5 Demo Starter
 * - Pure HTML/CSS/JavaScript; no framework or external dependency.
 * - Mock data only. Replace demoApi with real API adapters before production.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'demo-project:state:v1'; // Change namespace and schema version per project.
  const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
  const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  const PAGE_META = {
    home: { title: '首页', eyebrow: 'WELCOME' },
    create: { title: '创建体验', eyebrow: 'CREATE' },
    wardrobe: { title: '我的资产', eyebrow: 'LIBRARY' },
    mall: { title: '发现内容', eyebrow: 'EXPLORE' },
    profile: { title: '个人中心', eyebrow: 'ACCOUNT' },
    settings: { title: '设置', eyebrow: 'PREFERENCES' }
  };

  const initialState = {
    route: 'home',
    selectedCategory: '全部',
    uploads: [],
    items: [
      { id: 'item-1', name: '示例单品 A', category: '上装', description: '示例数据 · 可替换' },
      { id: 'item-2', name: '示例单品 B', category: '下装', description: '示例数据 · 可替换' }
    ],
    lastResult: null
  };

  const cloneInitialState = () => JSON.parse(JSON.stringify(initialState));
  const state = loadState();
  const main = document.querySelector('#app-main');
  const title = document.querySelector('#header-title');
  const eyebrow = document.querySelector('#header-eyebrow');
  const modalLayer = document.querySelector('#modal-layer');
  const modalContent = document.querySelector('#modal-content');
  const toast = document.querySelector('#toast');
  let toastTimer = null;
  let previousFocus = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneInitialState();
      const parsed = JSON.parse(raw);
      // Defensive hydration: only accept known fields and supported schema.
      return {
        ...cloneInitialState(),
        selectedCategory: typeof parsed.selectedCategory === 'string' ? parsed.selectedCategory : initialState.selectedCategory,
        items: Array.isArray(parsed.items) ? parsed.items : initialState.items,
        lastResult: parsed.lastResult ?? null
      };
    } catch (error) {
      console.warn('Local state could not be restored; using defaults.', error);
      return cloneInitialState();
    }
  }

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        selectedCategory: state.selectedCategory,
        items: state.items,
        lastResult: state.lastResult
      }));
    } catch (error) {
      // Private browsing, quota exhaustion, or blocked storage must not crash the UI.
      console.warn('Local state was not saved.', error);
      showToast('本次状态未能保存到本机');
    }
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function navigate(route) {
    if (!PAGE_META[route]) return;
    state.route = route;
    history.pushState({ route }, '', `#${route}`);
    render();
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function routeFromLocation() {
    const route = location.hash.replace(/^#\/?/, '');
    state.route = PAGE_META[route] ? route : 'home';
    render();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  function openModal(html) {
    previousFocus = document.activeElement;
    modalContent.innerHTML = html;
    modalLayer.hidden = false;
    document.body.style.overflow = 'hidden';
    modalLayer.querySelector('.modal-close')?.focus();
  }

  function closeModal() {
    modalLayer.hidden = true;
    modalContent.replaceChildren();
    document.body.style.overflow = '';
    previousFocus?.focus?.();
  }

  function render() {
    const meta = PAGE_META[state.route] || PAGE_META.home;
    title.textContent = meta.title;
    eyebrow.textContent = meta.eyebrow;
    document.querySelectorAll('[data-route]').forEach(button => {
      button.classList.toggle('is-active', button.dataset.route === state.route);
      if (button.dataset.route === state.route) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });

    const pages = {
      home: renderHome,
      create: renderCreate,
      wardrobe: renderWardrobe,
      mall: renderMall,
      profile: renderProfile,
      settings: renderSettings
    };
    main.innerHTML = pages[state.route]();
  }

  function renderHome() {
    return `
      <section class="hero">
        <div><p class="eyebrow">DEMO EXPERIENCE</p><h2>把核心体验<br>先走通。</h2><p>这是可替换的首页示例。先明确主任务，再组织入口和内容层级。</p></div>
        <div class="button-row"><button class="button" data-action="go-create">开始体验</button><button class="button secondary" data-action="go-wardrobe">查看资产</button></div>
      </section>
      <section class="section"><div class="section-heading"><div><h2>核心入口</h2><p>每个入口应有明确结果，不做无效按钮。</p></div></div>
        <div class="grid">
          <button class="action-card" data-route="create"><strong>主要任务</strong><span>进入本产品最重要的操作流程</span><span class="pill">主流程</span></button>
          <button class="action-card" data-route="wardrobe"><strong>个人资产</strong><span>查看、分类和管理已保存内容</span><span class="pill">数据列表</span></button>
          <button class="action-card" data-route="mall"><strong>内容发现</strong><span>浏览内容、商品或可选服务</span><span class="pill">列表/详情</span></button>
          <button class="action-card" data-route="profile"><strong>个人中心</strong><span>账户、设置、订单和帮助入口</span><span class="pill">账户</span></button>
        </div>
      </section>
      <section class="section card"><div class="section-heading"><div><h2>演示边界</h2><p>示例数据不会产生真实订单或调用真实 AI 服务。</p></div><span class="pill">Mock</span></div><p class="helper">将页面展示、前端模拟、真实接口三种状态分别标记，避免把“按钮可点击”误判为“业务已完成”。</p></section>`;
  }

  function renderCreate() {
    return `
      <section class="section-heading"><div><h2>创建新内容</h2><p>用一个明确、可验证的表单承载主流程。</p></div><span class="pill">步骤 1 / 2</span></section>
      <section class="card">
        <form id="create-form">
          <div class="field"><label for="task-name">任务名称</label><input id="task-name" name="taskName" maxlength="60" required placeholder="输入本次任务名称" /></div>
          <div class="field"><label for="task-note">补充说明</label><textarea id="task-note" name="note" maxlength="500" placeholder="选填，说明目标、风格或约束"></textarea><span class="helper">最多 500 字。提交前应校验必填项并提供明确反馈。</span></div>
          <div class="field"><label for="image-upload">上传参考图片</label><input id="image-upload" name="image" type="file" accept="image/jpeg,image/png,image/webp" /><span class="helper">模板限制：JPEG/PNG/WebP，单张不超过 8 MB。正式项目还需服务端校验。</span></div>
          <div id="upload-preview" class="helper" aria-live="polite">尚未选择图片。</div>
          <div class="button-row"><button class="button" type="submit">生成演示结果</button><button class="button secondary" type="reset">重置</button></div>
        </form>
      </section>
      <section class="section card"><h2>流程状态</h2><p class="helper">待提交 → 校验中 → 处理中 → 成功 / 失败。每个异步状态都要有明确 UI，不要只依赖按钮文字变化。</p><div id="task-status" class="status"><span class="status-dot"></span><span>等待提交</span></div></section>`;
  }

  function renderWardrobe() {
    const categories = ['全部', '上装', '下装', '外套', '鞋履', '配饰'];
    const filtered = state.selectedCategory === '全部' ? state.items : state.items.filter(item => item.category === state.selectedCategory);
    return `
      <section class="section-heading"><div><h2>已保存内容</h2><p>分类筛选、空状态和数据缺失都要有明确表现。</p></div><button class="text-link" data-action="add-item">新增</button></section>
      <div class="chip-row">${categories.map(category => `<button class="chip ${state.selectedCategory === category ? 'is-selected' : ''}" data-category="${escapeHTML(category)}">${escapeHTML(category)}</button>`).join('')}</div>
      <section class="section grid">${filtered.length ? filtered.map(item => `
        <article class="card item-card"><div class="item-visual">◇</div><div class="item-info"><strong>${escapeHTML(item.name)}</strong><p>${escapeHTML(item.category)} · ${escapeHTML(item.description)}</p><div class="button-row"><button class="button secondary" data-item-detail="${escapeHTML(item.id)}">查看</button></div></div></article>`).join('') : `<div class="empty-state" style="grid-column:1/-1"><strong>暂无内容</strong>更换筛选条件或新增一条内容。</div>`}</section>`;
  }

  function renderMall() {
    return `
      <section class="section-heading"><div><h2>发现与选择</h2><p>列表卡片信息应足够支持初步判断。</p></div><span class="pill">示例数据</span></section>
      <section class="grid">
        ${['推荐内容 A', '推荐内容 B', '推荐内容 C', '推荐内容 D'].map((name, index) => `
          <article class="card item-card"><div class="item-visual">${['✧','◈','◇','✳'][index]}</div><div class="item-info"><strong>${name}</strong><p>分类信息 · 关键属性</p><button class="text-link" data-product-detail="${index}">查看详情 →</button></div></article>`).join('')}
      </section>`;
  }

  function renderProfile() {
    return `
      <section class="card"><div class="section-heading"><div><h2>账户概览</h2><p>这里仅展示 Demo 身份，不代表真实登录态。</p></div><span class="pill">演示用户</span></div><p><strong>访客账户</strong></p><p class="helper">正式项目应说明登录来源、账户标识、退出登录和数据隔离方式。</p></section>
      <section class="section grid">
        <button class="action-card" data-action="go-orders"><strong>订单记录</strong><span>订单列表、详情和售后入口</span></button>
        <button class="action-card" data-action="open-settings"><strong>偏好设置</strong><span>通知、外观、隐私和账户设置</span></button>
        <button class="action-card" data-action="show-about"><strong>关于项目</strong><span>版本、协议和帮助说明</span></button>
        <button class="action-card" data-action="show-data-boundary"><strong>数据说明</strong><span>本地数据与真实服务边界</span></button>
      </section>`;
  }

  function renderSettings() {
    return `
      <section class="card"><h2>设置</h2><p class="helper">设置项必须保存、恢复，并明确是否仅对当前设备生效。</p>
        <div class="field"><label for="display-name">显示名称</label><input id="display-name" placeholder="输入显示名称" /></div>
        <div class="button-row"><button class="button" data-action="save-settings">保存设置</button><button class="button secondary" data-action="clear-demo-data">清除本地演示数据</button></div>
      </section>`;
  }

  function onClick(event) {
    const routeButton = event.target.closest('[data-route]');
    if (routeButton) return navigate(routeButton.dataset.route);
    const categoryButton = event.target.closest('[data-category]');
    if (categoryButton) {
      state.selectedCategory = categoryButton.dataset.category;
      persistState();
      return render();
    }
    const detailButton = event.target.closest('[data-item-detail]');
    if (detailButton) return showItemDetail(detailButton.dataset.itemDetail);
    const productButton = event.target.closest('[data-product-detail]');
    if (productButton) return showProductDetail(productButton.dataset.productDetail);
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) return;
    const actions = {
      'go-create': () => navigate('create'),
      'go-wardrobe': () => navigate('wardrobe'),
      'back': () => history.length > 1 ? history.back() : navigate('home'),
      'open-settings': () => navigate('settings'),
      'close-modal': closeModal,
      'modal-primary': () => { closeModal(); showToast('主操作已触发（演示）'); },
      'add-item': addDemoItem,
      'go-orders': () => showToast('订单页需要按项目实际范围接入'),
      'show-about': () => openModal('<h2 id="modal-title">关于</h2><p class="helper">此处替换为项目名称、版本和协议链接。</p>'),
      'show-data-boundary': () => openModal('<h2 id="modal-title">数据边界</h2><p class="helper">当前示例仅使用静态数据与浏览器本地存储，不代表真实账号、订单或云端数据。</p>'),
      'save-settings': saveSettings,
      'clear-demo-data': clearDemoData
    };
    actions[actionButton.dataset.action]?.();
  }

  function showItemDetail(id) {
    const item = state.items.find(entry => entry.id === id);
    if (!item) return showToast('内容不存在或已被删除');
    openModal(`<h2 id="modal-title">${escapeHTML(item.name)}</h2><p class="helper">分类：${escapeHTML(item.category)}</p><p>${escapeHTML(item.description)}</p><p class="helper">此详情由本地演示数据生成。</p>`);
  }

  function showProductDetail(id) {
    openModal(`<h2 id="modal-title">推荐内容 ${Number(id) + 1}</h2><p class="helper">详情页需要补齐的典型信息：核心卖点、规格/属性、价格、库存、配送/服务规则、限制条件和操作按钮。</p><div class="button-row"><button class="button" data-action="modal-primary">执行主操作</button><button class="button secondary" data-action="close-modal">关闭</button></div>`);
  }

  function addDemoItem() {
    const nextId = `item-${Date.now()}`;
    state.items.unshift({ id: nextId, name: '新建示例内容', category: '上装', description: '演示新增 · 未上传真实文件' });
    persistState();
    render();
    showToast('已新增一条演示内容');
  }

  function saveSettings() { showToast('设置已在当前演示界面提交'); }

  function clearDemoData() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (error) { console.warn(error); }
    state.items = cloneInitialState().items;
    state.selectedCategory = '全部';
    state.lastResult = null;
    closeModal();
    render();
    showToast('本地演示数据已重置');
  }

  function validateImage(file) {
    if (!file) return '未选择文件';
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return '文件格式不支持，请选择 JPEG、PNG 或 WebP 图片';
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
    if (preview) preview.textContent = `已选择：${file.name}（${(file.size / 1024 / 1024).toFixed(2)} MB）。当前仅做前端校验，未上传服务器。`;
  }

  async function onSubmit(event) {
    if (event.target.id !== 'create-form') return;
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const file = form.elements.image.files?.[0];
    const uploadError = file ? validateImage(file) : '';
    if (uploadError) return showToast(uploadError);

    const submitButton = form.querySelector('[type="submit"]');
    const status = document.querySelector('#task-status span:last-child');
    submitButton.disabled = true;
    submitButton.textContent = '处理中…';
    if (status) status.textContent = '处理中（模拟）';

    try {
      const payload = {
        taskName: form.elements.taskName.value.trim(),
        note: form.elements.note.value.trim(),
        hasImage: Boolean(file)
      };
      const result = await demoApi.createTask(payload);
      state.lastResult = result;
      persistState();
      if (status) status.textContent = '演示完成';
      openModal(`<h2 id="modal-title">演示结果已生成</h2><p><strong>${escapeHTML(result.title)}</strong></p><p class="helper">${escapeHTML(result.description)}</p><p class="helper">这是模拟响应。接入真实服务前，需要定义请求 ID、超时、错误码、重试和结果保存规则。</p><button class="button" data-action="close-modal">完成</button>`);
    } catch (error) {
      console.error(error);
      if (status) status.textContent = '处理失败，可重试';
      showToast(error.message || '处理失败，请稍后重试');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = '生成演示结果';
    }
  }

  const demoApi = {
    async createTask(payload) {
      // Replace this mock adapter with fetch() to a documented backend API.
      await new Promise(resolve => setTimeout(resolve, 450));
      if (!payload.taskName) throw new Error('请填写任务名称');
      return { id: `demo-${Date.now()}`, title: payload.taskName, description: '前端模拟接口返回成功。没有调用真实 AI 或远程服务。' };
    }
  };

  main.addEventListener('click', onClick);
  main.addEventListener('change', onChange);
  main.addEventListener('submit', onSubmit);
  document.querySelector('.app-header').addEventListener('click', onClick);
  document.querySelector('.tabbar').addEventListener('click', onClick);
  modalLayer.addEventListener('click', event => { if (event.target === modalLayer) closeModal(); });
  modalLayer.addEventListener('click', onClick);
  window.addEventListener('popstate', routeFromLocation);
  window.addEventListener('hashchange', routeFromLocation);

  if (location.hash) routeFromLocation(); else render();
})();
