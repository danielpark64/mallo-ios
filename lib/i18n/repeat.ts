// ─── 반복 일정(매년·매월·매주) 문구 (키 = 한국어 원문) — 2026-11-29 1단계: 한국어만 ──────────────
// en.ts와 dicts.ts가 언어별로 합친다. 지금은 8개 언어 모두 한국어 원문 그대로(i18nParity 시험 통과용 임시).
// TODO 번역(3단계): 영어·일본어·중국어(간체·번체)·스페인어·프랑스어·독일어·포르투갈어로 옮길 것.
//   음력 문구("매년 음력 …", "(양력 …)")는 한국어·중국어에서만 보인다(기획 8번) — 나머지 언어는 번역만 두고 화면에서 숨긴다.
import type { Lang } from './lang';

const KO_KEYS = [
  '반복',
  '매년',
  '매월',
  '매주',
  '안 함',
  '아니요',
  '↻ 반복',
  '반복할까요?',
  '매년 {m}월 {d}일',
  '매년 음력 {m}월 {d}일',
  '(양력 {m}월 {d}일)',
  '매월 {d}일',
  '매주 {dow}',
  '다음 {m}/{d}',
  '다음: {date}',
  '아직 반복 일정이 없어요',
  '“매년 3월 5일 엄마 생일”처럼 말해 보세요',
  '반복 일정이에요',
  '{date}만 건너뛰기',
  '{date} 알람은 쉬어요.',
  '{date} 알람은 쉬어요. 다음은 {next}이에요',
  '반복 전부 지우기',
  '알람 시간이 없어요. 9시로 넣을까요?',
  '네',
  '시간 고르기',
  '⏰ 알람 시간 없음',
] as const;

// TODO 번역(3단계) — 지금은 한국어 원문 그대로
const ko = (): Record<string, string> => Object.fromEntries(KO_KEYS.map((k) => [k, k]));

export const REPEAT_DICTS: Record<Exclude<Lang, 'ko'>, Record<string, string>> = {
  en: ko(), // TODO 번역(3단계)
  ja: ko(), // TODO 번역(3단계)
  'zh-Hans': ko(), // TODO 번역(3단계)
  'zh-Hant': ko(), // TODO 번역(3단계)
  es: ko(), // TODO 번역(3단계)
  fr: ko(), // TODO 번역(3단계)
  de: ko(), // TODO 번역(3단계)
  pt: ko(), // TODO 번역(3단계)
};
