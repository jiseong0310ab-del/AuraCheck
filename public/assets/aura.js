(() => {
  'use strict';
  const txt = document.getElementById('aura-ui');
  const copy = txt ? JSON.parse(txt.textContent) : {};
  const locale = document.documentElement.lang;
  const socialAd = document.querySelector('[data-social-ad]');
  if (socialAd) {
    const frame = document.createElement('iframe');
    const homeOrigin = socialAd.dataset.adParent;
    const isWorkerHome = homeOrigin === location.origin && location.hostname.endsWith('.workers.dev') && !location.port;
    const frameOrigin = socialAd.dataset.adOrigin || (isWorkerHome ? homeOrigin + ':8443' : '');
    frame.title = socialAd.dataset.adTitle;
    frame.sandbox = frameOrigin ? 'allow-scripts allow-popups allow-same-origin' : 'allow-scripts allow-popups';
    frame.referrerPolicy = 'no-referrer';
    frame.tabIndex = -1;
    frame.src = frameOrigin + '/api/ad-social';
    window.addEventListener('message', event => {
      if (event.origin !== (frameOrigin || 'null') || event.source !== frame.contentWindow || event.data?.type !== 'auracheck-social-ad') return;
      const visible = event.data.visible === true;
      socialAd.classList.toggle('social-ad--visible', visible);
      document.body.classList.toggle('has-social-ad', visible);
      frame.tabIndex = visible ? 0 : -1;
    });
    socialAd.classList.add('social-ad');
    socialAd.append(frame);
  }

  const popunder = document.querySelector('[data-popunder]')?.dataset.popunder;
  if (popunder) {
    const loadPopunder = () => {
      const key = 'auracheck-popunder-last-load';
      const now = Date.now();
      try {
        const previous = Number(localStorage.getItem(key));
        if (previous && now - previous < 24 * 60 * 60 * 1000) return;
        localStorage.setItem(key, String(now));
      } catch {
        // Without persistent storage we cannot enforce the configured frequency.
        return;
      }
      const script = document.createElement('script');
      script.setAttribute('data-cfasync', 'false');
      script.referrerPolicy = 'strict-origin';
      script.src = popunder;
      document.body.append(script);
    };
    if (navigator.locks?.request) navigator.locks.request('auracheck-popunder', loadPopunder).catch(() => {});
    else loadPopunder();
  }

  const forms = document.querySelectorAll('[data-form]');
  const archive = document.querySelector('[data-archive]');
  if (archive) {
    const search = archive.querySelector('[data-archive-search]');
    const filter = archive.querySelector('[data-archive-filter]');
    const count = archive.querySelector('[data-archive-count]');
    const empty = archive.querySelector('[data-archive-empty]');
    const random = archive.querySelector('[data-archive-random]');
    const items = Array.from(archive.querySelectorAll('[data-archive-item]'));
    const normalize = value => value.normalize('NFKC').toLocaleLowerCase().trim();
    const entries = items.map(item=>({item, text:normalize(item.textContent), id:item.dataset.id, family:item.dataset.family}));
    let matches = entries;
    const refresh = () => {
      const term = normalize(search.value);
      const numeric = /^(?:ac[- ]?)?0*(\d{1,3})$/i.exec(term);
      matches = entries.filter(entry => {
        const match = (!filter.value || entry.family === filter.value) && (!term || (numeric ? Number(entry.id) === Number(numeric[1]) : entry.text.includes(term)));
        entry.item.hidden = !match;
        return match;
      });
      count.textContent = String(matches.length);
      empty.hidden = matches.length !== 0;
      random.disabled = matches.length === 0;
    };
    search.addEventListener('input', refresh);
    filter.addEventListener('change', refresh);
    archive.querySelector('[data-archive-reset]').addEventListener('click', () => {search.value='';filter.value='';refresh();search.focus();});
    random.addEventListener('click', () => {
      const entry=matches[Math.floor(Math.random()*matches.length)];
      if (entry) entry.item.querySelector('a').click();
    });
    archive.querySelector('[data-archive-controls]').hidden = false;
    const openArchive = () => {if (location.hash === '#archive') {archive.open = true; requestAnimationFrame(()=>archive.scrollIntoView({block:'start'}));}};
    window.addEventListener('hashchange', openArchive);
    window.addEventListener('pageshow', openArchive);
    openArchive();
    refresh();
  }
  const original = new Map();
  const q = new URLSearchParams(location.search);
  for (const f of forms) {
    const submit = f.querySelector('[type="submit"]');
    const err = f.querySelector('[data-error]');
    original.set(submit, submit.innerHTML);
    const showError = value => { err.textContent = value || ''; err.hidden = !value; };
    const draw = f.dataset.form === 'draw';
    const manual = f.querySelector('[data-manual]');
    const error = q.get('error');
    if (error && (draw ? error === 'empty_nickname' : ['empty_text','empty','invalid_username'].includes(error))) {
      if (draw) f.closest('details').open = true;
      showError(draw ? copy.emptyNickname : copy.emptyText);
    }
    f.addEventListener('submit', event => {
      if (f.dataset.busy) { event.preventDefault(); return; }
      const empty = draw ? !f.elements.nickname.value.trim() : !f.elements.bio.value.trim() && !f.elements.tweets.value.trim();
      if (empty) {
        event.preventDefault();
        if (manual) manual.open = true;
        showError(draw ? copy.emptyNickname : copy.emptyText);
        (draw ? f.elements.nickname : f.elements.tweets).focus();
        return;
      }
      showError('');
      f.dataset.busy = 'submit';
      submit.disabled = true;
      submit.textContent = copy.submitting;
    });
    const hasDraft = () => draw
      ? Boolean(f.elements.nickname.value.trim())
      : Boolean(f.elements.bio.value.trim() || f.elements.tweets.value.trim());
    const sample = f.querySelector('[data-fill-sample]');
    const hasExample = () => !draw && f.elements.tweets.value === copy.samplePosts;
    const refreshSample = () => {
      if (!sample) return;
      sample.hidden = hasDraft() && !hasExample();
      sample.textContent = hasExample() ? copy.clearSample : copy.sample;
    };
    const syncForm = () => {
      if (f.dataset.busy === 'ocr') return;
      delete f.dataset.busy;
      submit.disabled = false;
      submit.innerHTML = original.get(submit);
      if (hasDraft()) (manual ?? f.closest('details')).open = true;
      refreshSample();
    };
    window.addEventListener('pageshow', syncForm);
    f.addEventListener('input', () => {
      if (!draw && hasExample() && f.elements.bio.value.trim()) f.elements.tweets.value = '';
      if (hasDraft()) showError('');
      refreshSample();
    });
    if (sample) {
      refreshSample();
      sample.addEventListener('click', () => {
        if (f.dataset.busy || (hasDraft() && !hasExample())) return;
        const posts = f.elements.tweets;
        posts.value = hasExample() ? '' : copy.samplePosts;
        manual.open = true;
        refreshSample();
        showError('');
        posts.focus();
      });
    }
    if (draw) continue;
    const area = f.querySelector('[data-shot]');
    const picker = area.querySelector('[data-file]');
    const pick = area.querySelector('[data-pick]');
    const status = area.querySelector('[data-status]');
    const language = area.querySelector('[data-ocr-language]');
    const retry = area.querySelector('[data-ocr-retry]');
    if (!retry || !copy.scan) continue; // An earlier cached HTML shell still supports manual entry.
    const retryButton = retry.querySelector('[data-retry-scan]');
    const cancel = area.querySelector('[data-cancel-scan]');
    const conflict = f.querySelector('[data-ocr-conflict]');
    const extractedField = conflict.querySelector('textarea');
    let scan = null;
    let retryFiles = [];
    let pending = null;
    let generatedDraft;
    const currentDraft = () => JSON.stringify([f.elements.bio.value, f.elements.tweets.value]);
    const hasUserDraft = () => hasDraft() && !hasExample() && currentDraft() !== generatedDraft;
    if (typeof Worker !== 'function' || typeof WebAssembly !== 'object') continue;
    area.hidden = false;
    manual.open = Boolean(error);

    const setScanText = value => {
      status.hidden = false;
      if (status.textContent !== value) status.textContent = value;
    };
    const insert = ({ bio, tweets }) => {
      const existingBio = f.elements.bio;
      const posts = f.elements.tweets;
      if (hasExample()) posts.value = '';
      const key = value => value.normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
      const carryBio = existingBio.value.trim() && key(existingBio.value) !== key(bio) ? bio : '';
      if (bio && !existingBio.value.trim()) existingBio.value = bio.slice(0, existingBio.maxLength);
      const existing = posts.value.trim();
      const seen = new Set(existing.split(/\n\s*\n/).map(key));
      const next = [carryBio, ...tweets.split(/\n\s*\n/)].filter(line => {
        const normalized = key(line);
        if (!normalized || seen.has(normalized)) return false;
        seen.add(normalized);
        return true;
      });
      if (next.length) posts.value = [existing, ...next].filter(Boolean).join('\n\n').slice(0, posts.maxLength);
      refreshSample();
      showError('');
    };
    conflict.querySelector('button').addEventListener('click', () => {
      if (!pending || scan) return;
      insert(pending);
      pending = null;
      conflict.hidden = true;
      extractedField.value = '';
      manual.open = true;
      f.elements.tweets.focus();
    });

    async function read(files, manualLanguage) {
      if (f.dataset.busy) return;
      const chosen = Array.from(files).filter(file => file.type.startsWith('image/') || (!file.type && /\.(?:png|jpe?g|webp|gif|avif|heic|heif)$/i.test(file.name)));
      if (!chosen.length || chosen.length > 5) {
        setScanText(chosen.length > 5 ? copy.uploadRefused : copy.uploadError);
        picker.value = '';
        return;
      }
      retryFiles = chosen;
      const controller = new AbortController();
      scan = controller;
      const { signal } = controller;
      const existingDraft = hasUserDraft();
      f.dataset.busy = 'ocr';
      document.body.dataset.ocrActive = '';
      pick.disabled = language.disabled = submit.disabled = retryButton.disabled = true;
      retry.hidden = true;
      cancel.hidden = false;
      setScanText(copy.scan.preparing);
      if (sample) sample.disabled = true;
      let autoSubmit = false;
      try {
        const ocr = await untilAborted(import('/assets/ocr.js'), signal);
        const result = await ocr.readScreenshots(chosen, ({stage, current, total}) => {
          const label = copy.scan[stage];
          if (label) setScanText(total > 1 ? label + ' · ' + current + '/' + total : label);
        }, locale, signal, { language: manualLanguage });
        if (signal.aborted) return;
        retry.hidden = !(result.failed || result.lowQuality);
        if (!(result.bio + result.tweets).trim()) throw new Error('insufficient OCR text');
        if (existingDraft || hasUserDraft()) {
          pending = result;
          extractedField.value = [result.bio, result.tweets].filter(Boolean).join('\n\n');
          conflict.hidden = false;
          manual.open = true;
          setScanText(copy.scan.conflict);
          return;
        }
        if (currentDraft() === generatedDraft) {
          f.elements.bio.value = f.elements.tweets.value = '';
        }
        pending = null;
        conflict.hidden = true;
        extractedField.value = '';
        insert(result);
        generatedDraft = currentDraft();
        if (result.review) {
          manual.open = true;
          setScanText(result.failed ? copy.uploadPartial : copy.scan.review);
          return;
        }
        autoSubmit = true;
        retryFiles = [];
        setScanText(copy.submitting);
      } catch {
        manual.open = true;
        retry.hidden = signal.aborted;
        setScanText(signal.aborted ? copy.uploadCanceled : copy.uploadError);
      } finally {
        scan = null;
        delete f.dataset.busy;
        delete document.body.dataset.ocrActive;
        const focusBack = document.activeElement === cancel;
        cancel.hidden = true;
        pick.disabled = language.disabled = submit.disabled = retryButton.disabled = false;
        if (focusBack && !autoSubmit) pick.focus();
        picker.value = '';
        if (sample) sample.disabled = false;
        if (autoSubmit && !signal.aborted) {
          if (typeof f.requestSubmit === 'function') f.requestSubmit(submit);
          else submit.click();
        }
      }
    }
    pick.addEventListener('click', () => picker.click());
    cancel.addEventListener('click', () => scan?.abort());
    retryButton.addEventListener('click', () => read(retryFiles, language.value));
    picker.addEventListener('change', () => read(picker.files));
    window.addEventListener('pagehide', () => {
      scan?.abort();
      retryFiles = [];
      retry.hidden = true;
    });
    area.addEventListener('dragover', event => event.preventDefault());
    area.addEventListener('drop', event => { event.preventDefault(); read(event.dataTransfer.files); });
    document.addEventListener('paste', event => {
      const images = Array.from(event.clipboardData?.files || []).filter(f => f.type.startsWith('image/'));
      if (images.length && !f.dataset.busy) { event.preventDefault(); read(images); }
    });
    if (location.hash === '#shot') requestAnimationFrame(() => area.scrollIntoView({block:'start'}));
  }

  function untilAborted(promise, signal) {
    if (signal.aborted) {
      promise.catch(() => {});
      return Promise.reject(signal.reason);
    }
    return new Promise((resolve, reject) => {
      const abort = () => reject(signal.reason);
      signal.addEventListener('abort', abort, {once:true});
      promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
    });
  }

  const dirty = form => form.dataset.busy === 'ocr' || (
    form.dataset.form === 'draw' ? Boolean(form.elements.nickname.value.trim())
      : Boolean(form.elements.bio.value.trim() || (form.elements.tweets.value.trim() && form.elements.tweets.value !== copy.samplePosts))
  );
  if (forms.length) for (const link of document.querySelectorAll('.site-header a[href], .sampler a[href]')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      if (link.href !== location.href && Array.from(forms).some(dirty) && !window.confirm(copy.discard)) event.preventDefault();
    });
  }

  const shared = {
    'zh-CN': ['已复制', '请复制这条链接'],
    'zh-TW': ['已複製', '請複製這個連結'],
    ko: ['복사 완료', '아래 링크를 복사해줘'],
    en: ['Copied', 'Copy this link'],
    ja: ['コピーしました', 'リンクをコピーしてください'],
  }[locale] || ['Copied', 'Copy this link'];
  function shareFeedback(node, message) {
    const feedback = node.closest('[data-share-card]')?.querySelector('[data-share-feedback]');
    if (feedback) {
      feedback.hidden = !message;
      feedback.textContent = message;
    }
  }
  for (const button of document.querySelectorAll('[data-copy-url]')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copyUrl);
        shareFeedback(button, shared[0]);
      } catch {
        let fallback = button.closest('[data-share-card]').querySelector('[data-copy-fallback]');
        if (!fallback) {
          fallback = document.createElement('input');
          fallback.type = 'url';
          fallback.readOnly = true;
          fallback.dataset.copyFallback = '';
          fallback.setAttribute('aria-label', shared[1]);
          fallback.value = button.dataset.copyUrl;
          button.closest('.share__row').after(fallback);
        }
        shareFeedback(button, shared[1]);
        fallback.focus();
        fallback.select();
      }
    });
  }
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    const input = contactForm.querySelector('[data-contact-link]');
    const other = contactForm.elements.b;
    const fromLink = () => {
      input.setCustomValidity('');
      if (!input.value.trim()) return;
      try {
        const link = new URL(input.value.trim());
        const type = Number(link.searchParams.get('t'));
        if (link.origin === location.origin && link.pathname === '/result/card' &&
            Number.isInteger(type) && type >= 1 && type <= 100) {
          other.value = String(type);
          return;
        }
      } catch { /* Report invalid links on the field. */ }
      input.setCustomValidity(contactForm.dataset.contactInvalid);
    };
    input.closest('label').hidden = false;
    input.addEventListener('input', fromLink);
    other.addEventListener('change', () => { input.value = ''; input.setCustomValidity(''); });
  }

  const resultMetrics = document.querySelector('[data-result-metrics]');
  if (resultMetrics && typeof navigator.sendBeacon === 'function') {
    const record = ev => {
      const body = new URLSearchParams({ ev, lang: locale, type: resultMetrics.dataset.cardType, ad: resultMetrics.dataset.resultMetrics });
      navigator.sendBeacon('/api/e', body);
    };
    record('result_view');
    for (const [selector, event] of [
      ['[data-copy-url], [data-native-share], [data-x-share], [data-card-share]', 'share_click'],
      ['[data-card-download]', 'png_saved'],
      ['.contact-entry', 'contact_open'],
    ]) {
      document.querySelectorAll(selector).forEach(node => node.addEventListener('click', () => record(event)));
    }
  }

  for (const button of document.querySelectorAll('[data-make-card]')) {
    if (typeof HTMLCanvasElement.prototype.toBlob !== 'function') continue;
    button.hidden = false;
    const section = button.closest('[data-share-card]');
    const preview = section.querySelector('#image-card');
    const image = preview.querySelector('[data-card-preview]');
    const download = preview.querySelector('[data-card-download]');
    const shareImage = preview.querySelector('[data-card-share]');
    const format = section.querySelector('[data-card-format]');
    if (format) format.closest('label').hidden = false;
    let fileSharePayload;
    let url;
    format?.addEventListener('change', () => {
      if (url) URL.revokeObjectURL(url);
      url = fileSharePayload = undefined;
      shareImage.hidden = preview.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      shareFeedback(button, '');
    });
    shareImage.addEventListener('click', async () => {
      if (!fileSharePayload || shareImage.disabled) return;
      shareImage.disabled = true;
      try {
        await navigator.share(fileSharePayload);
      } catch (error) {
        if (error.name !== 'AbortError') shareFeedback(button, section.dataset.cardShareError);
      } finally {
        shareImage.disabled = false;
      }
    });
    button.addEventListener('click', async () => {
      if (button.disabled) return;
      if (!preview.hidden) {
        preview.hidden = true;
        button.setAttribute('aria-expanded', 'false');
        shareFeedback(button, '');
        return;
      }
      button.disabled = true;
      if (format) format.disabled = true;
      try {
        if (!url) {
          const { makeAuraCard } = await import(section.dataset.cardScript);
          const card = await makeAuraCard({
            artUrl: section.dataset.cardArt,
            secondArtUrl: section.dataset.cardArtTwo,
            secondName: section.dataset.cardNameTwo,
            format: format?.value,
            edition: section.dataset.cardEdition,
            masthead: section.dataset.cardMasthead,
            name: section.dataset.cardName,
            roast: section.dataset.cardRoast,
            type: Number(section.dataset.cardType),
            family: section.dataset.cardFamily,
            mode: section.dataset.cardMode,
            locale,
          });
          url = URL.createObjectURL(card);
          image.src = download.href = url;
          if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && typeof File === 'function') {
            const payload = { files:[new File([card], download.download, {type:'image/png'})] };
            try {
              if (navigator.canShare(payload)) {
                fileSharePayload = payload;
                shareImage.hidden = false;
              }
            } catch { /* Keep the ordinary PNG download available. */ }
          }
        }
        preview.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        shareFeedback(button, section.dataset.cardReady);
      } catch {
        shareFeedback(button, section.dataset.cardError);
      } finally {
        button.disabled = false;
        if (format) format.disabled = false;
      }
    });
    window.addEventListener('pagehide', event => {
      if (!event.persisted && url) URL.revokeObjectURL(url);
    });
  }

  if (typeof navigator.share === 'function') for (const button of document.querySelectorAll('[data-native-share]')) {
    button.hidden = false;
    button.addEventListener('click', () => navigator.share({title: button.dataset.shareTitle, url: button.dataset.shareUrl}).catch(() => {}));
  }
})();
