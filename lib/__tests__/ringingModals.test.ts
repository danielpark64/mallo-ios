// 1.2.9 울리는 중 다른 RN 모달이 열려 있으면 iOS가 AlarmKit 울림 카드(Modal)를 조용히 못 띄운다 —
// 열린 모달을 전부 닫고(쓰던 내용은 취소) 닫히는 시간을 기다린 뒤 카드를 띄운다(교대알람 ringing-modals.test.js에서 옮김)
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require('fs');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require('path');
import {
  _resetForTest, closeModalsForRinging, openModalCount, registerRingingCloser, ringCardDelay, RING_CARD_MAX_RETRY, RING_CARD_SHOW_TIMEOUT_MS,
} from '../ringingModals';

beforeEach(() => _resetForTest());

test('열린 것만 닫고 닫은 개수를 돌려준다, 해제된 것은 안 닫는다', () => {
  let a = true, b = false, ca = 0, cb = 0;
  const offA = registerRingingCloser(() => a, () => { ca++; a = false; });
  const offB = registerRingingCloser(() => b, () => { cb++; b = false; });
  expect(openModalCount()).toBe(1);
  expect(closeModalsForRinging()).toBe(1);
  expect([ca, cb]).toEqual([1, 0]);
  expect(closeModalsForRinging()).toBe(0);
  b = true; offB();
  expect(closeModalsForRinging()).toBe(0);
  expect(cb).toBe(0);
  offA();
});

test('닫기 하나가 오류를 내도 나머지는 닫는다(알람 우선)', () => {
  let d = true, cd = 0;
  registerRingingCloser(() => true, () => { throw new Error('x'); });
  registerRingingCloser(() => d, () => { cd++; d = false; });
  expect(closeModalsForRinging()).toBe(2);
  expect(cd).toBe(1);
});

test('닫은 게 있으면 닫히는 시간을 기다리고, 안 뜨면 다시 띄울 시간·횟수가 있다', () => {
  expect(ringCardDelay(0, false)).toBe(0);
  expect(ringCardDelay(2, false)).toBeGreaterThanOrEqual(300);
  expect(ringCardDelay(0, true)).toBeGreaterThanOrEqual(300);
  expect(RING_CARD_SHOW_TIMEOUT_MS).toBeGreaterThanOrEqual(800);
  expect(RING_CARD_MAX_RETRY).toBeGreaterThanOrEqual(2);
});

test('<Modal>을 가진 파일은 모달 수만큼 useCloseOnRinging으로 등록한다(울림 카드 자신만 예외)', () => {
  const root = path.join(process.cwd());
  const files = ['App.tsx', ...fs.readdirSync(path.join(root, 'components')).filter((f: string) => f.endsWith('.tsx')).map((f: string) => `components/${f}`)];
  const missing: string[] = [];
  for (const f of files) {
    if (f === 'components/AlarmKitRingCard.tsx') continue;
    const src = fs.readFileSync(path.join(root, f), 'utf8');
    const modals = (src.match(/<Modal\b/g) ?? []).length;
    const closers = (src.match(/useCloseOnRinging\(/g) ?? []).length;
    if (modals > closers) missing.push(`${f} (모달 ${modals}, 등록 ${closers})`);
  }
  expect(missing).toEqual([]);
});
