/* Fullscreen camera: bind UI first; seq invalidates in-flight GUM; timeout voids late streams */
(() => {
  'use strict';
  let stream = null;
  let seq = 0;
  let facing = 'environment';

  function stopStream() {
    try { stream?.getTracks()?.forEach((t) => t.stop()); } catch (_) {}
    stream = null;
  }

  function close() {
    seq += 1;
    stopStream();
    document.getElementById('fs-cam')?.remove();
  }

  window.addEventListener('pagehide', close);
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') close();
  });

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

  function setStatus(root, text) {
    const el = root.querySelector('[data-cam-status]');
    if (el) el.textContent = text;
  }

  function setShotEnabled(root, on) {
    const btn = root.querySelector('[data-act="shot"]');
    if (btn) btn.disabled = !on;
  }

  window.DemoCamera = {
    close,
    async open({ onCapture } = {}) {
      const my = ++seq;
      close();
      seq = my;

      const root = document.createElement('div');
      root.id = 'fs-cam';
      root.innerHTML = `
        <video id="fs-cam-video" playsinline muted autoplay></video>
        <p class="fs-cam-status" data-cam-status>正在请求相机权限…</p>
        <div class="fs-cam-actions">
          <button type="button" class="button secondary" data-act="close">关闭</button>
          <button type="button" class="button" data-act="shot" disabled>快门</button>
          <button type="button" class="button ghost" data-act="flip">翻转</button>
          <button type="button" class="button ghost" data-act="file" hidden>相册</button>
        </div>
        <input id="fs-cam-file" type="file" accept="image/jpeg,image/png,image/webp" hidden />`;
      (document.getElementById('overlay-root') || document.body).appendChild(root);

      const video = root.querySelector('video');
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;

      const showFallback = (reason) => {
        const fileBtn = root.querySelector('[data-act="file"]');
        if (fileBtn) fileBtn.hidden = false;
        setStatus(root, reason || '相机不可用，可改用相册');
        setShotEnabled(root, false);
      };

      const onReady = () => {
        if (my !== seq) return;
        if (video.videoWidth > 0 && video.readyState >= 2) {
          setShotEnabled(root, true);
          setStatus(root, '可以拍摄');
        }
      };
      video.addEventListener('loadedmetadata', onReady);
      video.addEventListener('loadeddata', onReady);

      // Bind controls BEFORE awaiting getUserMedia (close/fallback must work during permission wait)
      root.querySelector('#fs-cam-file')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file || my !== seq) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (my !== seq) return;
          close();
          onCapture?.(reader.result);
        };
        reader.readAsDataURL(file);
      });

      root.addEventListener('click', async (e) => {
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (!act) return;
        if (act === 'close') return close();
        if (act === 'flip') {
          facing = facing === 'environment' ? 'user' : 'environment';
          return DemoCamera.open({ onCapture });
        }
        if (act === 'file') return root.querySelector('#fs-cam-file')?.click();
        if (act === 'shot') {
          if (my !== seq) return;
          if (!video.videoWidth || !video.videoHeight || video.readyState < 2) {
            setStatus(root, '画面未就绪，请稍候');
            return;
          }
          try {
            const c = document.createElement('canvas');
            c.width = video.videoWidth;
            c.height = video.videoHeight;
            c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
            const dataUrl = c.toDataURL('image/jpeg', 0.92);
            close();
            onCapture?.(dataUrl);
          } catch (err) {
            console.warn(err);
            setStatus(root, '拍摄失败，请重试或改用相册');
            showFallback();
          }
        }
      });

      // Timeout: void this session so a late GUM cannot start the camera
      const timer = setTimeout(() => {
        if (my !== seq) return;
        seq += 1; // invalidate in-flight GUM for this open()
        stopStream();
        if (video.srcObject) {
          try { video.srcObject.getTracks?.().forEach((t) => t.stop()); } catch (_) {}
          video.srcObject = null;
        }
        showFallback('权限请求超时，已切换到相册');
      }, 8000);

      try {
        const s = await getStream();
        if (my !== seq) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        clearTimeout(timer);
        stream = s;
        video.srcObject = s;
        setStatus(root, '正在启动预览…');
        try { await video.play(); } catch (_) {}
        onReady();
      } catch (err) {
        if (my === seq) {
          clearTimeout(timer);
          const code = err?.name || err?.message || 'GUM_FAILED';
          const map = {
            NotAllowedError: '已拒绝相机权限',
            NotFoundError: '未找到可用相机',
            NotReadableError: '相机被占用',
            INSECURE_OR_UNSUPPORTED: '需 HTTPS 或浏览器不支持'
          };
          showFallback(map[code] || '无法打开相机，可改用相册');
        }
      } finally {
        clearTimeout(timer);
      }
    }
  };
})();
