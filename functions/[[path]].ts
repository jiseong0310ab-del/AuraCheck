/**
 * Cloudflare Pages Functions 진입점
 *
 * 파일명 [[path]].ts = 모든 경로를 받는 catch-all.
 * 단, 실제로 Functions 가 실행되는 경로는 public/_routes.json 의 include 목록뿐이다.
 * 나머지(홈, CSS, JS, 이미지)는 정적 파일로 바로 나간다 → 무료 요청 한도 절약.
 *
 * (hono/cloudflare-pages 어댑터는 deprecated 라서, 같은 일을 하는 3줄짜리 연결 코드를 직접 쓴다.)
 */
import app from '../src/app';
import type { Env } from '../src/env';

export const onRequest: PagesFunction<Env> = (context) =>
  app.fetch(context.request, context.env, {
    waitUntil: (promise: Promise<unknown>) => context.waitUntil(promise),
    passThroughOnException: () => context.passThroughOnException(),
    props: {},
  });
