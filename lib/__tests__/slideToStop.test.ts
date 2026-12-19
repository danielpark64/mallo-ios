// 1.2.9 고친버그 89: 울림 화면 [끄기]는 밀어서만 — 누르기 한 번으로 끄는 길이 되살아나지 않게(iOS 카드·Android 네이티브)
const { readFileSync } = require('fs');
const { join, resolve } = require('path');

import { SLIDE_STOP_RATIO, slideStopDone, slideStopProgress } from '../ringCard';

const root = resolve('.');
const read = (p: string): string => readFileSync(join(root, p), 'utf8');

describe('slideStopDone (교대알람 ring-card ④와 같은 판정)', () => {
  it('80% 이상 오른쪽으로 밀어야 끈다', () => {
    expect(SLIDE_STOP_RATIO).toBe(0.8);
    expect(slideStopDone(160, 0, 200)).toBe(true);
    expect(slideStopDone(159, 0, 200)).toBe(false);
    expect(slideStopDone(400, 0, 200)).toBe(true);
  });
  it('닿기만(0)·왼쪽·세로 쓸기·폭 모름은 끄지 않는다', () => {
    expect(slideStopDone(0, 0, 200)).toBe(false);
    expect(slideStopDone(-180, 0, 200)).toBe(false);
    expect(slideStopDone(170, 200, 200)).toBe(false);
    expect(slideStopDone(170, 0, 0)).toBe(false);
  });
  it('밀린 정도는 0~1', () => {
    expect(slideStopProgress(-10, 200)).toBe(0);
    expect(slideStopProgress(100, 200)).toBe(0.5);
    expect(slideStopProgress(999, 200)).toBe(1);
    expect(slideStopProgress(10, 0)).toBe(0);
  });
});

describe('정적: 누르기 한 번 끄기가 없다', () => {
  it('iOS 카드: 끄기는 SlideToStop 하나, 끄기 원(akRingStop) 없음', () => {
    const card = read('components/AlarmKitRingCard.tsx');
    expect(card).toMatch(/<SlideToStop onStop=\{press\(onStop\)\}/);
    expect(card).not.toMatch(/akRingStop/);
    expect(card).not.toMatch(/onPress=\{press\(onStop\)\}/);
    const slide = read('components/SlideToStop.tsx');
    expect(slide).not.toMatch(/onPress/);
    expect(slide).toMatch(/slideStopDone\(g\.dx, g\.dy, travelRef\.current\)/);
  });
  it('Android 울림 화면: 끄기는 밀기 뷰(SlideToStopView)만, 클릭은 접근성 동작만(포커스 안 받음)', () => {
    const kt = read('modules/mallo-alarm/android/src/main/java/com/danielpark/mallo/alarm/AlarmRingActivity.kt');
    expect(kt).toMatch(/class SlideToStopView/);
    expect(kt).toMatch(/SLIDE_STOP_RATIO = 0\.8f/);
    // ACTION_STOP을 부르는 setOnClickListener가 없다(5분 후 다시만 클릭)
    const clicks = kt.match(/setOnClickListener \{[^}]*\}/g) ?? [];
    expect(clicks.some((c: string) => c.includes('ACTION_STOP'))).toBe(false);
    expect(kt).toMatch(/performClick[\s\S]*isTouchExplorationEnabled|isTouchExplorationEnabled[\s\S]*performClick/);
    expect(kt).toMatch(/isFocusable = false/);
    // 화면이 닫히며 취소된 애니메이션은 끄지 않는다 / 끄기·스누즈 한 번만 / 밀던 손가락만 판정
    expect(kt).not.toMatch(/onAnimationCancel/);
    expect(kt).toMatch(/removeAllListeners\(\)/);
    expect(kt).toMatch(/if \(acted \|\| isFinishing\) return/);
    expect(kt).toMatch(/findPointerIndex\(pointerId\)/);
  });
  it('라벨 키 slide가 JS·네이티브 둘 다에', () => {
    expect(read('modules/mallo-alarm/android/src/main/java/com/danielpark/mallo/alarm/AlarmLabels.kt')).toMatch(/"slide"/);
    expect(read('modules/mallo-alarm/android/src/main/java/com/danielpark/mallo/alarm/AlarmLabels.kt')).toMatch(/"Slide to stop"/);
    expect(read('lib/ringCard.ts')).toMatch(/slide: t\('밀어서 끄기'\)/);
  });
});
