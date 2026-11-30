// 번역 누락 방지: 영어 사전에 있는 문구는 나머지 7개 언어에도 있어야 하고(없으면 그 언어 화면에 영어가 섞여 보인다),
// 설명서 문단은 영어 사전에 모두 있어야 한다.
import { EN } from '../i18n/en';
import { DICTS } from '../i18n/dicts';
import { HELP_SECTIONS } from '../helpContent';

const OTHERS = ['ja', 'zh-Hans', 'zh-Hant', 'es', 'fr', 'de', 'pt'] as const;

test.each(OTHERS)('%s 사전에 영어 사전의 모든 문구가 있다', (lang) => {
  const dict = (DICTS as Record<string, Record<string, string>>)[lang];
  const missing = Object.keys(EN).filter((k) => !(k in dict));
  expect(missing).toEqual([]);
});

test('설명서의 모든 제목·문단이 영어 사전에 있다', () => {
  const missing = HELP_SECTIONS.flatMap((s) => [s.title, ...s.body]).filter((k) => !(k in EN));
  expect(missing).toEqual([]);
});

// 1.2.7: 화면 글은 t()를 거쳐도 accessibilityLabel 등 속성에 한국어를 그대로 쓰면 다른 언어에서 읽어 주기(TalkBack·VoiceOver)가 한국어로 나온다.
// 속성값에 한국어 글자를 그대로 넣은 곳이 없어야 한다(t('…')로). 보류 기능 [LONGREC]은 켤 때 번역부터 하므로 뺀다.
test('화면 속성(accessibilityLabel 등)에 번역 안 거친 한국어가 없다', () => {
  // 노드 타입 없이 파일을 본다(jest는 저장소 폴더에서 돈다 — ringCard.test.ts와 같은 방식)
  const { readFileSync, readdirSync } = require('fs');
  const { join, resolve } = require('path');
  const root: string = resolve('.');
  const files: string[] = ['App.tsx', ...(readdirSync(join(root, 'components')) as string[]).filter((f) => f.endsWith('.tsx')).map((f) => `components/${f}`)]
    .filter((f) => !f.includes('LongRecSheet'));
  const attr = /(accessibilityLabel|accessibilityHint|placeholder)=(["'])[^"']*[가-힣]/;
  const bad: string[] = [];
  for (const f of files) {
    (readFileSync(join(root, f), 'utf8') as string).split('\n').forEach((line, i) => {
      if (attr.test(line) && !line.includes('긴 녹음 (시험판)')) bad.push(`${f}:${i + 1}`);
    });
  }
  expect(bad).toEqual([]);
});
