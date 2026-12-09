// ─── 홍보 배너(광고 칸) 내용 ──────────────────────────────────────────────────
// 일정 목록 맨 아래에 붙는 자체 홍보 배너(components/PromoBanner.tsx)의 슬라이드 목록.
// 교대알람과 같은 방식: 외부 광고 SDK가 아니라 링크·후원 안내만 보여 준다 → 인터넷 권한이 필요 없고
// (링크는 폰의 브라우저/유튜브 앱/스토어 앱이 연다) 개인정보를 수집하지 않는다.
// 슬라이드를 바꾸거나 더하려면 이 파일만 고치면 된다. 슬라이드가 2개 이상이면 5초마다 넘어간다.
//
// 규칙(본부/규칙/홍보-배너.md "2026-12-02 정리" 세이람 줄, 1.2.8):
//  - 9개 언어 모두: 말하는 사진첩 · 수수뮤직 · 수수여행
//  - 교대알람 소개는 넣지 않는다(2026-11-30 사용자 답 "1")
//  - 자기 앱(세이람)은 당연히 넣지 않는다. 깔려 있어도 다른 앱은 숨기지 않는다(12-06)
//  - 개발자 후원(계좌)은 한국어 + Android만. iOS는 심사 지침 3.1.1 때문에 어느 언어에서도 없음
import { Platform } from 'react-native';
import type { Lang } from './i18n/lang';

export type PromoSlide = {
  key: string;
  icon: string;
  /** 번역 키(한국어 원문) */
  title: string;
  sub: string;
  /** 색조: 보라 / 노랑 / 파랑 */
  tone: 'purple' | 'amber' | 'blue';
  /** 누르면 열 주소. 없으면 후원 화면을 연다 */
  url?: string;
};

/** 후원 계좌 — 교대알람과 같은 계좌 */
export const SUPPORT_ACCOUNT = { bank: '카카오뱅크', number: '3333166925857', holder: '장미향' };

export const SUSU_MUSIC_URL = 'https://www.youtube.com/@music_susu';
export const SUSU_TRAVEL_URL = 'https://www.youtube.com/@susu_travel';

/** 말하는 사진첩(Albummory) — 같은 개발자의 사진첩 앱.
 *  iOS는 나라 없는 App Store 주소(어느 나라 스토어든 그 나라 페이지로 열림),
 *  Android는 Play 주소(1.3.3 정식 공개 확인, 2026-12-08). */
export const ALBUMMORY_APPSTORE_URL = 'https://apps.apple.com/app/id6829163878';
export const ALBUMMORY_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.danielpark.albummory';

/** 언어·플랫폼에 맞는 슬라이드. 앱 소개·채널은 9개 언어 모두 같고, 계좌 후원만 한국어 Android에 붙는다. */
export function promoSlides(lang: Lang, os: string = Platform.OS): PromoSlide[] {
  const slides: PromoSlide[] = [];
  // 말하는 사진첩은 스토어 주소가 있는 플랫폼(iOS·Android)에서만
  const albummoryUrl = os === 'ios' ? ALBUMMORY_APPSTORE_URL : os === 'android' ? ALBUMMORY_PLAY_URL : undefined;
  if (albummoryUrl) slides.push({ key: 'albummory', icon: '🖼️', title: '말하는 사진첩', sub: '폰 사진이 저절로 사진첩으로', tone: 'amber', url: albummoryUrl });
  slides.push({ key: 'susu', icon: '🎵', title: '수수뮤직과 기분좋은 하루', sub: '채널 바로가기', tone: 'purple', url: SUSU_MUSIC_URL });
  slides.push({ key: 'travel', icon: '✈️', title: '수수여행, 그냥 떠나면 돼요', sub: '채널 바로가기', tone: 'blue', url: SUSU_TRAVEL_URL });
  // 계좌 후원: 한국어 + Android만(해외 화면·iOS 어디에도 없음)
  if (lang === 'ko' && os === 'android') {
    slides.push({ key: 'coffee', icon: '☕', title: '개발자 응원하기', sub: '작은 후원으로 응원해주세요', tone: 'amber' });
  }
  return slides;
}
