/**
 * AuraCheck 클라이언트 스크립트 (빌드 없이 바로 쓰는 순수 JS)
 *
 *  - 홈: 입력 검증, 에러 메시지 표시, 제출 중 버튼 잠금, ?u= 로 아이디 미리 채우기
 *  - 결과: 링크 복사, 기기 기본 공유(Web Share API)
 *
 * 분석 자체는 서버(POST /analyze)에서 한다. 이 파일이 없어도 서비스는 동작한다.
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

    // 결과 페이지의 "텍스트 넣고 다시 맞기" 링크 (?u=아이디)
    const prefill = params.get('u');
    if (prefill) {
      form.username.value = prefill;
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
      submit.disabled = false;
      submit.textContent = submit.dataset.label || '분석하기';
    });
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
