// 1.2.8 마이크 멈춤 안내: 최종 빌드의 시간 값은 사진첩과 같은 8000ms, 9개 언어 문구는 사진첩 원문 그대로
import { MIC_DICTS, MIC_STUCK, OPEN_SETTINGS } from '../i18n/mic';

// 노드 타입 없이 파일을 본다(i18nParity.test.ts와 같은 방식)
const { readFileSync } = require('fs');
const { resolve } = require('path');

test('시간 값은 8000ms(사진첩 STUCK_MS와 같다)', () => {
  const src = readFileSync(resolve('components/MicStuck.tsx'), 'utf8');
  expect(src).toMatch(/export const STUCK_MS = 8000;/);
});
test('한국어 원문은 사진첩 micStuck과 같다', () => {
  expect(MIC_STUCK).toBe('마이크가 열리지 않아요. [취소]를 누르고 다시 해 보세요. 계속 안 되면 설정에서 마이크를 켜 주세요.');
  expect(OPEN_SETTINGS).toBe('설정 열기');
});
test.each(Object.keys(MIC_DICTS))('%s: 안내와 버튼 문구가 있다', (lang) => {
  const d = (MIC_DICTS as Record<string, Record<string, string>>)[lang];
  expect(d[MIC_STUCK]).toBeTruthy();
  expect(d[OPEN_SETTINGS]).toBeTruthy();
});
test('녹음 창·편집기·자세히 화면 세 곳 모두 안내를 건다', () => {
  for (const f of ['App.tsx', 'components/ScheduleEditor.tsx', 'components/DetailSheets.tsx']) {
    expect(readFileSync(resolve(f), 'utf8')).toMatch(/useMicStuck\(/);
  }
});
