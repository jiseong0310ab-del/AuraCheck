(() => {
  'use strict';
  const txt = document.getElementById('aura-ui');
  const copy = txt ? JSON.parse(txt.textContent) : {};
  const locale = document.documentElement.lang;
  const forms = document.querySelectorAll('[data-form]');
  const original = new Map();
  const q = new URLSearchParams(location.search);
  for (const f of forms) {
    const submit = f.querySelector('[type="submit"]');
    const err = f.querySelector('[data-error]');
    original.set(submit, submit.innerHTML);
    const showError = value => { err.textContent = value || ''; err.hidden = !value; };
    const draw = f.dataset.form === 'draw';
    const error = q.get('error');
    if (error && (draw ? error === 'empty_nickname' : ['empty_text','empty','invalid_username'].includes(error))) {
      if (draw) f.closest('details').open = true;
      showError(draw ? copy.emptyNickname : copy.emptyText);
    }
    f.addEventListener('submit', event => {
      if (f.dataset.busy) { event.preventDefault(); return; }
      const empty = draw ? !f.elements.nickname.value.trim() : !f.elements.bio.value.trim() && !f.elements.tweets.value.trim();
      if (empty) { event.preventDefault(); showError(draw ? copy.emptyNickname : copy.emptyText); return; }
      showError('');
      f.dataset.busy = 'submit';
      submit.disabled = true;
      submit.textContent = copy.submitting;
    });
    window.addEventListener('pageshow', () => {
      if (f.dataset.busy === 'ocr') return;
      delete f.dataset.busy;
      submit.disabled = false;
      submit.innerHTML = original.get(submit);
    });
    if (draw) continue;
    const area = f.querySelector('[data-shot]');
    const picker = area.querySelector('[data-file]');
    const pick = area.querySelector('[data-pick]');
    const status = area.querySelector('[data-status]');
    const manual = f.querySelector('[data-manual]');
    if (typeof createImageBitmap !== 'function' || typeof Worker !== 'function' || typeof WebAssembly !== 'object') continue;
    area.hidden = false;
    manual.open = Boolean(error);
    async function read(files) {
      if (f.dataset.busy) return;
      const chosen = Array.from(files).filter(file => file.type.startsWith('image/')).slice(0, 5);
      if (!chosen.length) return;
      f.dataset.busy = 'ocr';
      pick.disabled = submit.disabled = true;
      status.hidden = false;
      status.textContent = copy.uploadBusy;
      try {
        const ocr = await import('/assets/ocr.js');
        const result = await ocr.readScreenshots(chosen, ({progress}) => {
          status.textContent = copy.uploadBusy + ' · ' + Math.round(progress * 100) + '%';
        });
        manual.open = true;
        if ((result.bio + result.tweets).replace(/\s/g, '').length < 10) throw new Error('insufficient OCR text');
        const bio = f.elements.bio;
        const posts = f.elements.tweets;
        if (result.bio.trim() && !bio.value.trim()) bio.value = result.bio.slice(0, bio.maxLength);
        const key = value => value.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
        const existing = posts.value.trim();
        const seen = new Set(existing.split(/\n\s*\n/).map(key));
        const next = result.tweets.split(/\n\s*\n/).filter(line => {
          const k = key(line);
          if (!k || seen.has(k)) return false;
          seen.add(k); return true;
        });
        if (next.length) posts.value = [existing, ...next].filter(Boolean).join('\n\n').slice(0, posts.maxLength);
        status.textContent = copy.uploadDone;
      } catch {
        manual.open = true;
        status.textContent = copy.uploadError;
      } finally {
        delete f.dataset.busy;
        pick.disabled = submit.disabled = false;
        picker.value = '';
      }
    }
    pick.addEventListener('click', () => picker.click());
    picker.addEventListener('change', () => read(picker.files));
    area.addEventListener('dragover', event => event.preventDefault());
    area.addEventListener('drop', event => { event.preventDefault(); read(event.dataTransfer.files); });
    document.addEventListener('paste', event => {
      const images = Array.from(event.clipboardData?.files || []).filter(f => f.type.startsWith('image/'));
      if (images.length && !f.dataset.busy) { event.preventDefault(); read(images); }
    });
    if (location.hash === '#shot') requestAnimationFrame(() => area.scrollIntoView({block:'start'}));
  }

  const shared = {
    ko: ['복사 완료', '아래 링크를 복사해줘'],
    en: ['Copied', 'Copy this link'],
    ja: ['コピーしました', 'リンクをコピーしてください'],
  }[locale] || ['Copied', 'Copy this link'];
  for (const button of document.querySelectorAll('[data-copy-url]')) {
    const label = button.textContent;
    let reset;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copyUrl);
        button.textContent = shared[0];
        clearTimeout(reset);
        reset = setTimeout(() => { button.textContent = label; }, 1500);
      } catch { window.prompt(shared[1], button.dataset.copyUrl); }
    });
  }
  if (typeof navigator.share === 'function') for (const button of document.querySelectorAll('[data-native-share]')) {
    button.hidden = false;
    button.addEventListener('click', () => navigator.share({title: button.dataset.shareTitle, url: button.dataset.shareUrl}).catch(() => {}));
  }
})();
