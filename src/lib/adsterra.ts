import type { Env } from '../env';

// Cloudflare serves HTTPS on 8443 as well. The different port prevents ad scripts
// from reading the main page or its origin storage while permitting frame cookies.
export const AD_PARENT_ORIGIN = 'https://auracheck.dark-smoke-6a9b.workers.dev';
export const AD_FRAME_ORIGIN = AD_PARENT_ORIGIN + ':8443';

export function adFramePolicy(origin: string) {
  const isolated = origin === AD_FRAME_ORIGIN;
  const sandbox = isolated ? 'allow-scripts allow-popups allow-same-origin' : 'allow-scripts allow-popups';
  const parent = isolated ? AD_PARENT_ORIGIN : "'self'";
  return `sandbox ${sandbox}; frame-ancestors ${parent}; base-uri 'none'; object-src 'none'`;
}


/** Adsterra zone identifiers are public and rendered in the browser. */
function zoneUrl(value: string | undefined, host: string, format: string) {
  const url = value?.trim();
  return url && new RegExp('^https://' + host.replace('.', '\\.') + '/' + format + '/[a-f0-9]{32}$').test(url)
    ? url
    : '';
}

export function adsterraUnits(env: Env | undefined) {
  const bannerKey = env?.ADSTERRA_BANNER_KEY?.trim() ?? '';
  return {
    bannerKey: /^[a-f0-9]{32}$/.test(bannerKey) ? bannerKey : '',
    bannerHtml: env?.ADSTERRA_BANNER_HTML?.trim() ?? '',
    popunder: zoneUrl(env?.ADSTERRA_POPUNDER_URL, 'afders.org', '1'),
    socialBar: zoneUrl(env?.ADSTERRA_SOCIAL_BAR_URL, 'bicea.org', '14'),
  };
}

export function adDocument(content: string, style = '') {
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<style>html,body{margin:0;overflow:hidden}' + style + '</style></head><body>' + content + '</body></html>';
}

/** The vendor injects its widget asynchronously. Leave the fixed frame non-interactive until it contains a visible creative. */
export const socialBarObserver = `<script>
const reportSize = () => {
  const visible = Array.from(document.body.children).some(node => {
    if (['SCRIPT', 'STYLE', 'LINK', 'NOSCRIPT'].includes(node.tagName)) return false;
    const box = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return box.width >= 24 && box.height >= 24 && style.visibility !== 'hidden' && Number(style.opacity) > 0;
  });
  parent.postMessage({ type: 'auracheck-social-ad', visible }, '*');
};
new MutationObserver(() => requestAnimationFrame(reportSize)).observe(document.body, {
  attributes: true, childList: true, subtree: true,
});
window.addEventListener('load', reportSize);
</script>`;
