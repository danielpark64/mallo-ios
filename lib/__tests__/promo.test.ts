// 홍보 배너(광고 칸) 슬라이드 — 홍보-배너.md "2026-12-02 정리" 세이람 줄(1.2.8):
//  9개 언어 모두 말하는 사진첩·수수뮤직·수수여행, 교대알람 소개 없음,
//  계좌 후원은 한국어 + Android만(iOS는 심사 지침 3.1.1, 해외는 한국 계좌라 못 씀).
import { ALBUMMORY_APPSTORE_URL, ALBUMMORY_PLAY_URL, promoSlides, SUPPORT_ACCOUNT } from '../promo';
import { DICTS } from '../i18n/dicts';
import { EN } from '../i18n/en';

const LANGS = ['ko', 'en', 'ja', 'zh-Hans', 'zh-Hant', 'es', 'fr', 'de', 'pt'] as const;
const FOREIGN = LANGS.filter((l) => l !== 'ko');

test('한국어 Android: 말하는 사진첩·수수뮤직·수수여행·개발자 응원 4장', () => {
  expect(promoSlides('ko', 'android').map((s) => s.key)).toEqual(['albummory', 'susu', 'travel', 'coffee']);
});
test('한국어 iOS: 후원 없이 말하는 사진첩·수수뮤직·수수여행 3장', () => {
  expect(promoSlides('ko', 'ios').map((s) => s.key)).toEqual(['albummory', 'susu', 'travel']);
});
test.each(FOREIGN)('%s: Android·iOS 모두 말하는 사진첩·수수뮤직·수수여행 3장(후원 없음)', (lang) => {
  for (const os of ['android', 'ios']) {
    expect(promoSlides(lang, os).map((s) => s.key)).toEqual(['albummory', 'susu', 'travel']);
  }
});
test('교대알람 소개는 어느 언어·플랫폼에도 없다', () => {
  for (const lang of LANGS) {
    for (const os of ['android', 'ios']) {
      const slides = promoSlides(lang, os);
      expect(slides.map((s) => s.key)).not.toContain('alarmapp');
      expect(slides.some((s) => (s.url ?? '').includes('alarmapp'))).toBe(false);
    }
  }
});
test('자기 앱(세이람)은 소개하지 않는다', () => {
  for (const lang of LANGS) {
    for (const os of ['android', 'ios']) {
      expect(promoSlides(lang, os).some((s) => (s.url ?? '').includes('sayram'))).toBe(false);
    }
  }
});
test('후원(주소 없는 슬라이드)은 한국어 Android에만 있다', () => {
  for (const lang of LANGS) {
    for (const os of ['android', 'ios']) {
      const noUrl = promoSlides(lang, os).filter((s) => !s.url).map((s) => s.key);
      expect(noUrl).toEqual(lang === 'ko' && os === 'android' ? ['coffee'] : []);
    }
  }
  expect(SUPPORT_ACCOUNT.number).toMatch(/^\d{8,}$/);
});
test('말하는 사진첩: iOS는 나라 없는 App Store 주소, Android는 Play 주소', () => {
  expect(promoSlides('ko', 'ios').find((s) => s.key === 'albummory')?.url).toBe(ALBUMMORY_APPSTORE_URL);
  expect(promoSlides('ko', 'android').find((s) => s.key === 'albummory')?.url).toBe(ALBUMMORY_PLAY_URL);
  expect(ALBUMMORY_APPSTORE_URL).toBe('https://apps.apple.com/app/id6829163878');
  expect(ALBUMMORY_PLAY_URL).toBe('https://play.google.com/store/apps/details?id=com.danielpark.albummory');
});
test('슬라이드 문구는 9개 언어 사전에 모두 있다', () => {
  for (const s of [...promoSlides('ko', 'android'), ...promoSlides('ko', 'ios')]) {
    expect(EN[s.title]).toBeTruthy();
    expect(EN[s.sub]).toBeTruthy();
    for (const lang of FOREIGN.filter((l) => l !== 'en')) {
      const dict = (DICTS as Record<string, Record<string, string>>)[lang];
      expect(dict[s.title]).toBeTruthy();
      expect(dict[s.sub]).toBeTruthy();
    }
  }
});
