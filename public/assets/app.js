/**
 * AuraCheck 클라이언트 스크립트 (빌드 없이 바로 쓰는 순수 JS)
 *
 *  - 홈: 입력 검증, 에러 메시지 표시, 제출 중 버튼 잠금, ?u= 로 아이디 미리 채우기
 *  - 홈: 스크린샷 → 글자 읽기 (assets/ocr.js 를 그때그때 불러옴) → 바이오/트윗 칸 자동 채우기
 *  - 결과: 링크 복사, 기기 기본 공유(Web Share API)
 *
 * 분석 자체는 서버(POST /analyze)에서 한다. 이 파일이 없어도 서비스는 동작한다.
 * (스크린샷 기능만 JS 가 필요해서, JS 가 꺼져 있으면 스크린샷 버튼은 아예 안 보인다)
 */
(() => {
  'use strict';

  const ERRORS = {
    empty: '빈손으로 오면 분석도 못 해줌. 아이디든 텍스트든 뭐라도 넣어.',
    invalid_username: '그런 아이디는 트위터에 없다. 영문·숫자·밑줄(_) 15자 이내로 다시.',
  };

  // ── 홈: 분석 폼 ─────────────────────────────────────────────
  const form = document.querySelector('[data-analyze-form]');
  if (form) {
    const errorBox = form.querySelector('[data-error]');
    const submit = form.querySelector('[type="submit"]');
    const params = new URLSearchParams(location.search);

    const showError = (message) => {
      errorBox.textContent = message || '';
      errorBox.hidden = !message;
    };

    // 서버가 돌려보낸 에러 (?error=empty 등)
    const code = params.get('error');
    if (code && ERRORS[code]) showError(ERRORS[code]);

    const manual = form.querySelector('[data-manual]');
    const shotReady = setupScreenshots(form, { showError, submit, manual });

    // 결과 페이지의 "재심 청구" 링크 (?u=아이디#shot)
    const prefill = params.get('u');
    if (prefill) form.username.value = prefill;
    if (location.hash === '#shot' && shotReady) {
      // 스크롤은 브라우저가 #shot 으로 알아서 한다. 포커스는 그 뒤에 줘야 안 풀린다.
      const shot = form.querySelector('[data-shot]');
      shot.classList.add('shot--highlight');
      window.addEventListener('load', () => shot.querySelector('[data-shot-button]').focus({ preventScroll: true }), {
        once: true,
      });
    } else if (prefill) {
      if (manual) manual.open = true;
      form.bio.focus();
    }

    form.addEventListener('submit', (event) => {
      const username = form.username.value.trim().replace(/^@+/, '');
      const hasText = form.bio.value.trim() !== '' || form.tweets.value.trim() !== '';
      const isProfileUrl = /(twitter|x)\.com\//i.test(username);

      if (!username && !hasText) {
        event.preventDefault();
        showError(ERRORS.empty);
        return;
      }
      if (username && !isProfileUrl && !/^[A-Za-z0-9_]{1,15}$/.test(username)) {
        event.preventDefault();
        showError(ERRORS.invalid_username);
        form.username.focus();
        return;
      }

      showError('');
      submit.disabled = true;
      submit.textContent = '분석 중… 마음의 준비 해';
    });

    // 뒤로 가기(bfcache)로 돌아왔을 때 버튼 원상복구
    window.addEventListener('pageshow', () => {
      if (form.dataset.reading) return; // 스크린샷 읽는 중이면 그대로 잠가 둔다
      submit.disabled = false;
      submit.textContent = submit.dataset.label || '분석하기';
    });
  }

  /**
   * 스크린샷 업로드 → 브라우저 안에서 글자 읽기 → 바이오/트윗 칸 채우기
   * 사진은 서버로 안 보낸다. 무거운 OCR 엔진은 사용자가 사진을 고른 뒤에야 불러온다.
   * @returns {boolean} 스크린샷 기능을 켰는지
   */
  function setupScreenshots(form, { showError, submit, manual }) {
    const shot = form.querySelector('[data-shot]');
    const supported =
      typeof createImageBitmap === 'function' && typeof Worker === 'function' && typeof WebAssembly === 'object';
    if (!shot || !supported) return false;

    const MAX_FILES = 5;
    const input = shot.querySelector('[data-shot-input]');
    const button = shot.querySelector('[data-shot-button]');
    const status = shot.querySelector('[data-shot-status]');
    const bar = shot.querySelector('[data-shot-bar]');
    const text = shot.querySelector('[data-shot-text]');
    const buttonLabel = button.innerHTML;
    shot.hidden = false;

    const setStatus = (message, { progress = null, tone = '' } = {}) => {
      status.hidden = !message;
      status.dataset.tone = tone;
      text.textContent = message;
      bar.parentElement.hidden = progress === null;
      if (progress !== null) bar.style.width = `${Math.round(progress * 100)}%`;
    };

    const setBusy = (busy) => {
      if (busy) form.dataset.reading = '1';
      else delete form.dataset.reading;
      button.disabled = busy;
      submit.disabled = busy;
      button.innerHTML = busy ? '읽는 중…' : buttonLabel;
    };

    /** maxlength 를 넘지 않게 자른다 */
    const fit = (field, value) => value.slice(0, Number(field.getAttribute('maxlength')) || value.length);

    const fill = (result) => {
      const filled = [];
      if (result.bio && !form.bio.value.trim()) {
        form.bio.value = fit(form.bio, result.bio);
        filled.push(`바이오 ${form.bio.value.length}자`);
      }
      // 이미 칸에 있는 트윗은 다시 넣지 않는다 (같은 사진을 두 번 올린 경우)
      // 비교는 글자·숫자만 보고 한다 (ocr-text.js 의 tweetKey 와 같은 방식)
      const key = (t) => t.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
      const existing = form.tweets.value.trim();
      const existingKey = key(existing);
      const fresh = result.tweets.split('\n\n').filter((t) => key(t) && !existingKey.includes(key(t)));
      if (fresh.length) {
        form.tweets.value = fit(form.tweets, [existing, ...fresh].filter(Boolean).join('\n\n'));
        filled.push(`트윗 ${fresh.length}개`);
      }
      if (result.handle && !form.username.value.trim()) {
        form.username.value = result.handle;
        filled.push(`아이디 @${result.handle}`);
      }
      return filled;
    };

    const read = async (fileList) => {
      const images = [...fileList].filter((f) => f.type.startsWith('image/'));
      if (!images.length || form.dataset.reading) return;
      const files = images.slice(0, MAX_FILES);
      const skipped = images.length - files.length;

      showError('');
      setBusy(true);
      setStatus('글자 인식 엔진 불러오는 중', { progress: 0 });
      try {
        // 처음 누를 때만 엔진(약 8MB)을 받는다. 이후엔 브라우저 캐시.
        const { readScreenshots } = await import('/assets/ocr.js');
        const result = await readScreenshots(files, ({ label, progress }) =>
          setStatus(progress > 0 ? `${label} ${Math.round(progress * 100)}%` : label, { progress }),
        );

        if ((result.bio + result.tweets).replace(/\s/g, '').length < 10) {
          setStatus('글자를 거의 못 읽었다. 트윗 글씨가 잘 보이게 다시 캡처하거나, 아래에 직접 붙여넣어.', {
            tone: 'error',
          });
          return;
        }

        const filled = fill(result);
        if (manual) manual.open = true;
        const summary = filled.length ? filled.join(', ') : '새로 넣을 내용 없음 (이미 다 들어가 있음)';
        const extra = skipped > 0 ? ` 사진은 ${MAX_FILES}장까지라 ${skipped}장은 건너뜀.` : '';
        setStatus(`✔ ${files.length}장 읽음: ${summary}.${extra} 오타는 아래에서 고치고 분석하기 눌러.`, {
          tone: 'ok',
        });
      } catch (err) {
        console.error(err);
        setStatus('스크린샷을 못 읽었다. 새로고침하고 다시 해보거나, 아래에 직접 붙여넣어.', { tone: 'error' });
      } finally {
        setBusy(false);
        input.value = ''; // 같은 사진을 다시 골라도 change 가 일어나게
      }
    };

    button.addEventListener('click', () => input.click());
    input.addEventListener('change', () => read(input.files));

    // PC: 캡처를 끌어다 놓거나, 복사해서 붙여넣기(Ctrl+V)
    shot.addEventListener('dragover', (event) => {
      event.preventDefault();
      shot.classList.add('shot--drag');
    });
    shot.addEventListener('dragleave', () => shot.classList.remove('shot--drag'));
    shot.addEventListener('drop', (event) => {
      event.preventDefault();
      shot.classList.remove('shot--drag');
      read(event.dataTransfer.files);
    });
    document.addEventListener('paste', (event) => {
      const files = [...(event.clipboardData?.files || [])];
      if (!files.some((f) => f.type.startsWith('image/'))) return; // 글자 붙여넣기는 평소대로
      event.preventDefault();
      read(files);
    });
    return true;
  }

  // ── 결과: 링크 복사 ─────────────────────────────────────────
  document.querySelectorAll('[data-copy-url]').forEach((button) => {
    const original = button.textContent;
    button.addEventListener('click', async () => {
      const url = button.getAttribute('data-copy-url');
      try {
        await navigator.clipboard.writeText(url);
        button.textContent = '복사 완료! 이제 뿌려';
        setTimeout(() => (button.textContent = original), 1800);
      } catch {
        window.prompt('아래 링크를 복사해줘', url);
      }
    });
  });

  // ── 결과: 기기 기본 공유 (모바일 카톡/인스타 등) ──────────────
  if (typeof navigator.share === 'function') {
    document.querySelectorAll('[data-native-share]').forEach((button) => {
      button.hidden = false;
      button.addEventListener('click', () => {
        navigator
          .share({
            title: button.dataset.shareTitle,
            text: button.dataset.shareText,
            url: button.dataset.shareUrl,
          })
          .catch(() => {
            /* 사용자가 공유 창을 닫은 경우 — 무시 */
          });
      });
    });
  }
})();
