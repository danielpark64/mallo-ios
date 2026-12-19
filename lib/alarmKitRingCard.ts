// ─── iOS AlarmKit 울림 카드에 보일 글 (1.2.9, 시안 docs/mockup-1.2.9-ios-ring-card.html — 12-12 사용자 승낙) ──────────────
// 글 규칙은 Android 울림 화면(modules/mallo-alarm AlarmRingActivity·AlarmLabels)과 같다:
//  띠 = 정각 "지금 · 일정 시간"(주황) / 미리 알림 "30분 전 알림"(파랑) / 다시 울림 "다시 알림"(파랑) — lib/ringCard.ts ringBandLabel
//  시각 = 일정 시각, 기기의 12/24시간 설정, 오전/오후는 따로(작게)
//  날짜 = 오늘·내일이면 "오늘 · 12월 12일 금요일", 그 밖엔 날짜만(앱 언어)
// React Native import 금지 — jest가 그대로 돈다.
import type { AlarmKitRinging, RingRecord } from './alarmKitRinging';
import { DICTS } from './i18n/dicts';
import { EN } from './i18n/en';
import type { Lang } from './i18n/lang';
import { eventAtOfAlarm, recordIdOfAlarm } from './repeat';
import { ringBandLabel } from './ringCard';
import { formatTimeFor } from './dateUtils';

export type RingCardModel = {
  app: string;
  band: { text: string; now: boolean } | null;
  /** 오전/오후 표시(따로 작게). 24시간이면 null */
  period: string | null;
  /** 오전/오후가 시각 앞인지(ko·ja·zh) 뒤인지(en 등) */
  periodFirst: boolean;
  time: string;
  date: string;
  body: string;
  /** [끄기] 원 안 짧은 글·[5분 후 다시] 알약 글(Android 울림 화면과 같은 키) */
  stop: string;
  snooze: string;
  /** 1.2.9 고친버그 89: 밀어서 끄기 길 글자(= 화면 읽기 이름) */
  slide: string;
};

/** 기기가 24시간 표기인지 — 기기 지역 기본 형식에서 읽는다(Intl이 없으면 앱 언어 규칙) */
export function deviceUses24h(): boolean | null {
  try {
    const o = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions() as Intl.ResolvedDateTimeFormatOptions & { hourCycle?: string };
    if (o.hourCycle) return o.hourCycle === 'h23' || o.hourCycle === 'h24';
    if (typeof o.hour12 === 'boolean') return !o.hour12;
  } catch {}
  return null;
}

/** 시각 → { period, time, periodFirst }. Intl을 못 쓰면 앱의 formatTimeFor로 */
export function ringTimeParts(d: Date, lang: Lang, is24: boolean | null): { period: string | null; time: string; periodFirst: boolean } {
  try {
    if (is24 == null) throw new Error('no-device-format');
    const parts = new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit', hour12: !is24 }).formatToParts(d);
    const pi = parts.findIndex((p) => p.type === 'dayPeriod');
    if (pi < 0) return { period: null, time: parts.map((p) => p.value).join('').trim(), periodFirst: true };
    const hi = parts.findIndex((p) => p.type === 'hour');
    // 오전/오후를 빼고 이어 붙인 뒤 남는 띄어쓰기(좁은 띄어쓰기 U+202F 포함)를 정리한다
    const time = parts.filter((_, i) => i !== pi).map((p) => p.value).join('').replace(/[\s\u202f\u00a0]+/g, ' ').trim();
    return { period: parts[pi].value.trim(), time, periodFirst: pi < hi };
  } catch {
    const s = formatTimeFor(d, lang);
    const m = /^(오전|오후) (.+)$/.exec(s) ?? null;
    if (m) return { period: m[1], time: m[2], periodFirst: true };
    const e = /^(.+) (AM|PM)$/.exec(s);
    if (e) return { period: e[2], time: e[1], periodFirst: false };
    return { period: null, time: s, periodFirst: true };
  }
}

// i18n/index → prefs 순환을 피하려고 사전을 직접 읽는다(lib/ringCard.ts와 같은 방식)
function translate(lang: Lang, key: string): string {
  return lang === 'ko' ? key : (DICTS[lang]?.[key] ?? EN[key] ?? key);
}

const startOfDay = (ms: number) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };

/** "오늘 · 12월 12일 금요일" / "내일 · …" / 그 밖엔 날짜만 */
export function ringDateText(at: number, now: number, lang: Lang): string {
  let date: string;
  try {
    date = new Date(at).toLocaleDateString(lang, { month: 'long', day: 'numeric', weekday: 'long' });
  } catch {
    date = new Date(at).toDateString();
  }
  const diff = Math.round((startOfDay(at) - startOfDay(now)) / 86_400_000);
  const prefix = diff === 0 ? translate(lang, '오늘') : diff === 1 ? translate(lang, '내일') : null;
  return prefix ? `${prefix} · ${date}` : date;
}

/** 울림 카드 글 묶음. records: 일정 목록(일정 시각·이름), now: 지금, is24: 기기 24시간 표기(deviceUses24h) */
export function ringCardModel(r: AlarmKitRinging, records: (RingRecord & { scheduleAt?: number | null })[], now: number, lang: Lang, is24: boolean | null): RingCardModel {
  const rec = r.alarmRecordId ? records.find((x) => x.id === recordIdOfAlarm(r.alarmRecordId!)) : undefined;
  // 일정 시각: 회차·미리 알림이면 원래 일정 시각, 모르면 울린 시각
  const eventAt = (r.alarmRecordId && rec ? eventAtOfAlarm(r.alarmRecordId, { scheduleAt: rec.scheduleAt ?? null })?.getTime() : null)
    ?? (r.at != null ? r.at + (r.preMinutes ?? 0) * 60_000 : null);
  const band = r.again
    ? { text: translate(lang, '다시 알림'), now: false }
    : r.preMinutes != null
      ? (() => { const s = ringBandLabel(r.preMinutes); return s ? { text: s, now: false } : null; })()
      : { text: ringBandLabel(0) as string, now: true };
  const tp = eventAt != null ? ringTimeParts(new Date(eventAt), lang, is24) : { period: null, time: '', periodFirst: true };
  return {
    app: translate(lang, '세이람'),
    band,
    period: tp.period,
    periodFirst: tp.periodFirst,
    time: tp.time,
    date: eventAt != null ? ringDateText(eventAt, now, lang) : '',
    body: r.title,
    stop: translate(lang, '끄기'),
    snooze: translate(lang, '5분 후 다시'),
    slide: translate(lang, '밀어서 끄기'),
  };
}
