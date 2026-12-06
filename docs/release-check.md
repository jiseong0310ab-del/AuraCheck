# Mobile release checks

Run `npm ci` and `npm run build`. Use `npm run dev` (or a Pages preview for the same commit) so the analysis and result routes run alongside the static pages. Use synthetic posts and screenshots for checking; do not use an actual user's private posts.

Run the browser regression checks against the running local preview:

```sh
npx playwright install chromium webkit
npm run test:browser
AURA_BROWSER=webkit npm run test:browser
```

The default URL is `http://localhost:8788`; set `AURA_PREVIEW_ORIGIN` for a different test server. The smoke suite uses synthetic data and checks mobile flow, PNG export, real English OCR, and a simulated slow scan for cancellation. It is separate from the deploy build; the browser binaries are not required on Cloudflare.

1. Open Korean, English and Japanese homes at phone widths including 320 and 390 CSS px. Check labels, no sideways scrolling, and readable lines. Try sample posts, then try your own text; an example cannot replace existing text or get mixed in when a real screenshot is read. Cancel language navigation with unsubmitted text, and check that browser Back reopens any restored input after analyzing.
2. Upload a single synthetic screenshot for each supported language, including one sentence with a number. Confirm the language selection corresponds to the screenshot, OCR is downloaded only after choosing a screenshot, only the needed language files are requested, and recognized text can be edited. Try a mixed batch of good/bad images and try six images. Cancel once while the language data loads, then immediately retry; previous text must not change and no canceled result should arrive later.
3. Open the result. Change language without losing the type. Verify that sharing or copying uses the short public result URL, not the page URL with evidence tags. Compare the result as a new visitor using that public URL. Try Firefox/Safari clipboard fallback when unavailable.
4. Open the image card. Confirm the preview and saved PNG are 1080 × 1350, legible on a phone, and contain only the public type and verdict. Check Save PNG and, where enabled, Share image through an actual iPhone Safari session before marking real-device coverage complete.
5. Draw from a nickname, check that it is clearly differentiated from post analysis, and check the path from draw to actual analysis. Try a private browser session with no cached data.
6. Verify the real Cloudflare Pages hostname is running the intended repository and commit before promoting it. Do not deploy to a hostname merely because it is mentioned in an older README.

If public deployment or a real iPhone is unavailable, distinguish the verified browser preview from those checks; do not claim local tests cover either.
