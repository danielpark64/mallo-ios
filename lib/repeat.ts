// ─── 반복 일정(매년·매월·매주) 계산 — 순수 함수 (2026-11-29) ──────────────────────────────
// 음력·매년 계산은 교대알람 src/utils/index.ts에서 가져옴(새로 짜지 않는다 — 두 앱의 음력 생일 날짜가 같아야 한다):
//   - lunarToSolarDatesInYear(그 양력 해의 날짜 전부 0~2개 — 교대알람 e94ed17, 고친버그 46: 음력 12월 초 1월분 누락 수정)
//     판정·다음 날짜는 이것만 쓴다. lunarToSolarInYear는 교대알람처럼 남기되 판정에 쓰지 않는다.
//   - 매년 판정(교대알람 getNextFireDate 301행·isAlarmOnDate 372행): 양력 2월 29일은 평년에 2월 28일, 음력은 그해 양력 환산일
//   - 표기 "매년 음력 M월 D일 (양력 M월 D일)"(교대알람 repeatLabel 114~122행) — 올해 것이 지났으면 내년 기준
//   - lunarDateText·lunarShortText(교대알람 546행~), 변환 지원 범위 1000~2050년 — 범위 밖이면 그해는 없음(null)
//   - 음력 30일처럼 그해에 없는 날: korean-lunar-calendar가 거절하면 그해는 울리지 않는다(교대알람과 같음)
// 교대알람에 없는 것만 새로 만든다: 매월(짧은 달은 마지막 날), 매주(그 요일), 건너뛴 날(repeatSkips),
// 다음 회차 N개, 알람용 회차 id("일정id@YYYYMMDD").
// 기준 날짜·시간은 일정의 scheduleAt(첫 회차). 음력이면 그 양력 날짜의 음력 월·일을 해마다 따른다.
import KoreanLunarCalendar from 'korean-lunar-calendar';

export type RepeatKind = 'yearly' | 'monthly' | 'weekly';
/** 일정의 반복. lunar는 매년 전용(교대알람 constants lunar?: boolean과 같은 뜻) */
export type Repeat = {
  kind: RepeatKind;
  lunar?: boolean;
  /** 음력 매년이던 일정을 매월·매주로 바꿨다 — 다시 [매년]을 고르면 음력으로 되돌린다 */
  wasLunar?: boolean;
};
/** 반복 계산에 필요한 일정 칸 */
export type RepeatBase = {
  id: string;
  scheduleAt: number | null;
  repeat?: Repeat;
  /** 건너뛴 회차(YYYY-MM-DD) */
  repeatSkips?: string[];
  needsDate?: boolean;
  /** 시간이 있는 일정인지 — 목록·위젯에서 오늘 회차 시각이 지났으면 다음 회차로 넘길 때 본다 */
  hasTime?: boolean;
};

export const REPEAT_KINDS: RepeatKind[] = ['yearly', 'monthly', 'weekly'];

/** 결과 카드 '알람 시간이 없어요. 9시로 넣을까요?'의 [오전 9시] 시각(2026-11-29 사용자 결정 — 자동으로 넣지는 않는다) */
export const DEFAULT_REPEAT_HOUR = 9;
/** 그날 오전 9:00(로컬)의 시각 */
export function defaultRepeatTime(scheduleAt: number): number {
  const d = new Date(scheduleAt);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), DEFAULT_REPEAT_HOUR, 0, 0, 0).getTime();
}

/** 결과 카드에서 시각 묻는 줄을 보일지: 시간이 없는 반복 일정만(한 번짜리는 묻지 않는다) */
export function needsRepeatTime(r: { repeat?: Repeat; scheduleAt: number | null; hasTime: boolean; needsDate?: boolean }): boolean {
  return isRepeating(r) && !r.hasTime;
}

/** [네]: 그 일정의 기준 날짜에 오전 9:00을 넣는다(표시 문구는 부르는 쪽이 다시 만든다). 알람은 재동기화가 회차마다 건다 */
export function withNineAm<T extends { scheduleAt: number | null; hasTime: boolean }>(r: T): T {
  if (r.scheduleAt == null || r.hasTime) return r;
  return { ...r, scheduleAt: defaultRepeatTime(r.scheduleAt), hasTime: true };
}

const pad = (n: number) => String(n).padStart(2, '0');
/** 'YYYY-MM-DD' (로컬 기준) — repeatSkips·회차 비교용 */
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// ── 교대알람 src/utils/index.ts에서 가져옴 (손대지 않는다) ─────────────────────────────

// 양력 날짜(YYYY-MM-DD) → 음력 "M월 D일" 문자열. 지원 범위(1000~2050년) 밖이면 빈 문자열.
export function lunarDateText(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const cal = new KoreanLunarCalendar();
  if (!cal.setSolarDate(y, m, d)) return '';
  const { month, day, intercalation } = cal.getLunarCalendar();
  return `음력 ${intercalation ? '윤' : ''}${month}월 ${day}일`;
}

// 달력 칸에 넣을 짧은 음력 표시 — "6.4" 형식. 지원 범위 밖이면 빈 문자열.
export function lunarShortText(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const cal = new KoreanLunarCalendar();
  if (!cal.setSolarDate(y, m, d)) return '';
  const { month, day, intercalation } = cal.getLunarCalendar();
  return `${intercalation ? '윤' : ''}${month}.${day}`;
}

// 매년 반복(음력 기준) 알람용 — solarYear 안에서 그 음력 월/일에 해당하는 양력 날짜(YYYY-MM-DD)를 전부(0~2개) 이른 순으로.
// 음력 12월 초는 한 양력 해에 두 번 올 수 있다(예: 음력 12/1 = 2024-01-11, 2024-12-31). 다음 해로 넘어가 0번인 해도 있다.
// 교대알람 e94ed17(고친버그 46)에서 그대로 가져옴. 윤달(intercalation)은 무시하고 평달 기준으로만 계산한다.
export function lunarToSolarDatesInYear(solarYear: number, lunarMonth: number, lunarDay: number): string[] {
  const cal = new KoreanLunarCalendar();
  const out: string[] = [];
  for (const lunarYear of [solarYear - 1, solarYear]) {
    if (cal.setLunarDate(lunarYear, lunarMonth, lunarDay, false)) {
      const { year, month, day } = cal.getSolarCalendar();
      if (year === solarYear) out.push(`${year}-${pad(month)}-${pad(day)}`);
    }
  }
  return out.sort();
}

// ⚠️ 판정·다음 날짜 계산에는 쓰지 말 것(1월분을 빠뜨린다) — 위 lunarToSolarDatesInYear를 쓴다. 교대알람과 맞춰 남겨 둠.
// (옛 설명) 특정 solarYear 안에서 그 음력 월/일에 해당하는 양력 날짜(YYYY-MM-DD)를 찾는다.
// 음력 12월은 다음 양력 해로 넘어갈 수 있어 lunarYear를 solarYear, solarYear-1 순으로 시도한다.
// 윤달(intercalation)은 무시하고 평달 기준으로만 계산한다.
export function lunarToSolarInYear(solarYear: number, lunarMonth: number, lunarDay: number): string | null {
  const cal = new KoreanLunarCalendar();
  for (const lunarYear of [solarYear, solarYear - 1]) {
    if (cal.setLunarDate(lunarYear, lunarMonth, lunarDay, false)) {
      const { year, month, day } = cal.getSolarCalendar();
      if (year === solarYear) return `${year}-${pad(month)}-${pad(day)}`;
    }
  }
  return null;
}

// ── 세이람: 기준 양력 날짜 → 음력 월·일 ────────────────────────────────────────────
// 교대알람은 알람의 sd 월·일을 그대로 음력으로 읽는다. 세이람 일정은 양력 시각(scheduleAt)을 갖고 있으므로
// 그 날의 음력 월·일을 구해 교대알람 lunarToSolarInYear에 넣는다(윤달이면 평달로 — 교대알람과 같은 결과).
const lunarMemo = new Map<string, { month: number; day: number; leap: boolean } | null>();
export function lunarMonthDayOf(d: Date): { month: number; day: number; leap: boolean } | null {
  const k = ymd(d);
  if (lunarMemo.has(k)) return lunarMemo.get(k)!;
  const cal = new KoreanLunarCalendar();
  let out: { month: number; day: number; leap: boolean } | null = null;
  if (cal.setSolarDate(d.getFullYear(), d.getMonth() + 1, d.getDate())) {
    const { month, day, intercalation } = cal.getLunarCalendar();
    out = { month, day, leap: !!intercalation };
  }
  if (lunarMemo.size > 2000) lunarMemo.clear();
  lunarMemo.set(k, out);
  return out;
}

/** "음력 M월 D일" → 다음에 오는 양력 날짜(오늘 포함). 범위 밖이면 null (말로 '음력 2월 6일'을 했을 때) */
export function nextSolarOfLunar(lunarMonth: number, lunarDay: number, today: Date = new Date()): Date | null {
  const todayKey = ymd(today);
  for (let y = today.getFullYear(); y <= today.getFullYear() + 2; y++) {
    for (const s of lunarToSolarDatesInYear(y, lunarMonth, lunarDay)) {
      if (s >= todayKey) { const [yy, mm, dd] = s.split('-').map(Number); return new Date(yy, mm - 1, dd); }
    }
  }
  return null;
}

const isLeapYear = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (y: number, m0: number) => new Date(y, m0 + 1, 0).getDate();

export function isRepeating(r: Pick<RepeatBase, 'repeat' | 'scheduleAt' | 'needsDate'>): boolean {
  return !!r.repeat && r.scheduleAt != null && !r.needsDate && REPEAT_KINDS.includes(r.repeat.kind);
}

/**
 * 회차 날짜(그날 0시)를 오름차순으로 낸다 — fromDay(그날 0시) 이후부터, 기준 날짜보다 앞은 없음.
 * 건너뛴 날은 여기서 거르지 않는다(호출하는 쪽에서). 끝이 없는 반복이라 limit만큼만.
 */
function occurrenceDays(base: Date, rep: Repeat, fromDay: Date, limit: number): Date[] {
  const out: Date[] = [];
  const b0 = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const from = fromDay.getTime() > b0.getTime() ? fromDay : b0;
  const push = (d: Date) => { if (d.getTime() >= from.getTime() && d.getTime() >= b0.getTime()) out.push(d); };
  if (rep.kind === 'weekly') {
    // 기준 날짜에서 7일씩(날짜 칸으로 더해 서머타임에도 요일이 밀리지 않게)
    const dayDiff = Math.max(0, Math.round((from.getTime() - b0.getTime()) / 86_400_000));
    for (let k = Math.max(0, Math.floor(dayDiff / 7) - 1); out.length < limit && k < 100_000; k++) {
      push(new Date(b0.getFullYear(), b0.getMonth(), b0.getDate() + 7 * k));
    }
    return out;
  }
  if (rep.kind === 'monthly') {
    // 그 날짜. 짧은 달은 그 달의 마지막 날(31일 → 30일·2월 28/29일) — 교대알람도 같은 규칙(69ede68 monthlyFiresOn)
    const bd = b0.getDate();
    const startK = Math.max(0, (from.getFullYear() - b0.getFullYear()) * 12 + from.getMonth() - b0.getMonth() - 1);
    for (let k = startK; out.length < limit && k < startK + 2400; k++) {
      const y = b0.getFullYear() + Math.floor((b0.getMonth() + k) / 12);
      const m0 = (b0.getMonth() + k) % 12;
      push(new Date(y, m0, Math.min(bd, daysInMonth(y, m0))));
    }
    return out;
  }
  // 매년 — 교대알람 yearly 판정과 같다
  const startY = Math.max(b0.getFullYear(), from.getFullYear() - 1);
  if (rep.lunar) {
    const lmd = lunarMonthDayOf(b0);
    if (!lmd) return out;
    for (let y = startY; out.length < limit && y <= 2051; y++) {
      // 그해 날짜 전부(0~2개) — 음력 12월 초는 1월·12월 두 번(고친버그 46). 없는 날·범위 밖이면 빈 배열
      for (const s of lunarToSolarDatesInYear(y, lmd.month, lmd.day)) {
        if (out.length >= limit) break;
        const [yy, mm, dd] = s.split('-').map(Number);
        push(new Date(yy, mm - 1, dd));
      }
    }
    return out;
  }
  const M = b0.getMonth() + 1;
  const D = b0.getDate();
  for (let y = startY; out.length < limit && y < startY + 400; y++) {
    if (M === 2 && D === 29) push(new Date(y, 1, isLeapYear(y) ? 29 : 28));
    else push(new Date(y, M - 1, D));
  }
  return out;
}

/** 회차 날짜에 기준 시각(시·분)을 붙인다 */
function atOn(day: Date, base: Date): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), base.getHours(), base.getMinutes(), 0, 0);
}

/**
 * 다음 회차 n개(시각 기준 fromMs 이상, 건너뛴 날 제외). 반복이 아니면 빈 배열.
 * 날짜만 있는 일정(시간 미정)은 그날 0시가 회차 시각이다.
 */
export function nextOccurrences(r: RepeatBase, fromMs: number, n: number): Date[] {
  if (!isRepeating(r) || n <= 0) return [];
  const base = new Date(r.scheduleAt!);
  const skips = new Set(r.repeatSkips ?? []);
  const f = new Date(fromMs);
  const out: Date[] = [];
  let fromDay = new Date(f.getFullYear(), f.getMonth(), f.getDate());
  // 건너뛴 날이 많아도 끝나도록 몇 번만 더 찾는다
  for (let round = 0; round < 6 && out.length < n; round++) {
    const days = occurrenceDays(base, r.repeat!, fromDay, n + skips.size + 2);
    if (!days.length) break;
    for (const d of days) {
      const at = atOn(d, base);
      if (at.getTime() < fromMs || skips.has(ymd(d))) continue;
      if (out.length && at.getTime() <= out[out.length - 1].getTime()) continue;
      out.push(at);
      if (out.length >= n) break;
    }
    const last = days[days.length - 1];
    fromDay = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1);
  }
  return out;
}

/** 다음 회차 하나(없으면 null) */
export function nextOccurrence(r: RepeatBase, fromMs: number): Date | null {
  return nextOccurrences(r, fromMs, 1)[0] ?? null;
}

/** 기간(startMs 이상 endMs 미만) 안의 회차(건너뛴 날 제외) — 달력 칸용 */
export function occurrencesBetween(r: RepeatBase, startMs: number, endMs: number, max = 600): Date[] {
  if (!isRepeating(r)) return [];
  const base = new Date(r.scheduleAt!);
  const skips = new Set(r.repeatSkips ?? []);
  const s = new Date(startMs);
  const days = occurrenceDays(base, r.repeat!, new Date(s.getFullYear(), s.getMonth(), s.getDate()), max);
  return days
    .filter((d) => d.getTime() < endMs && !skips.has(ymd(d)))
    .map((d) => atOn(d, base))
    .filter((at) => at.getTime() < endMs);
}

/** 바로 앞 회차(fromMs보다 앞, 건너뛴 날 제외) — 스누즈를 남길지 볼 때 */
export function previousOccurrence(r: RepeatBase, fromMs: number): Date | null {
  if (!isRepeating(r)) return null;
  const spanDays = r.repeat!.kind === 'weekly' ? 21 : r.repeat!.kind === 'monthly' ? 100 : 800;
  const list = occurrencesBetween(r, fromMs - spanDays * 86_400_000, fromMs);
  return list.length ? list[list.length - 1] : null;
}

/** 그날(로컬)이 이 반복의 회차인가 */
export function occursOn(r: RepeatBase, day: Date): boolean {
  const d0 = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  return occurrencesBetween(r, d0, d0 + 86_400_000 + 3_600_000).some((at) => ymd(at) === ymd(day));
}

// ── 알람: 다음 몇 번만 미리 걸기 ─────────────────────────────────────────────────
/** 반복 일정마다 한 번짜리로 미리 걸어 둘 회차 수 — 매년·매월은 몇 달·몇 년을 덮고, 매주는 iOS 64개 한도를 아껴 3번 */
export const ARM_COUNT: Record<RepeatKind, number> = { yearly: 2, monthly: 2, weekly: 3 };

/** 회차 알람의 recordId: "일정id@YYYYMMDD" — 회차마다 식별자(mallo_<이것>_0 등)가 달라 서로 덮이지 않는다 */
export function occurrenceId(recordId: string, at: Date): string {
  return `${recordId}@${ymd(at).replace(/-/g, '')}`;
}

/** 알림 recordId("id", "id#pre30", "id@20270305", "id@20270305#pre30") → 일정 id */
export function recordIdOfAlarm(alarmRecordId: string): string {
  const noPre = alarmRecordId.replace(/#pre\d+$/, '');
  const at = noPre.indexOf('@');
  return at < 0 ? noPre : noPre.slice(0, at);
}

/** 회차 알람이면 그 회차 날짜 'YYYY-MM-DD', 한 번짜리면 null */
export function occurrenceDayOfAlarm(alarmRecordId: string): string | null {
  const m = /@(\d{4})(\d{2})(\d{2})(?:#pre\d+)?$/.exec(alarmRecordId);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/** 회차 알람의 원래 일정 시각(스누즈 카드의 "원래 시각"용). 한 번짜리면 일정 시각 그대로 */
export function eventAtOfAlarm(alarmRecordId: string, rec: { scheduleAt: number | null } | undefined | null): Date | null {
  if (!rec?.scheduleAt) return null;
  const day = occurrenceDayOfAlarm(alarmRecordId);
  const base = new Date(rec.scheduleAt);
  if (!day) return base;
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, base.getHours(), base.getMinutes(), 0, 0);
}

export type AlarmEntry<T> = T & {
  /** 알람 우선순위: 0 = 한 번짜리 일정과 반복의 바로 다음 회차, 1~ = 반복의 그다음 회차(예산이 남을 때만) */
  armRank: number;
};

/**
 * 재동기화용 펼치기: 한 번짜리는 그대로, 반복 일정은 회차마다 한 줄(id=회차 id, scheduleAt=회차 시각, repeat 없음).
 * 앞으로 회차 ARM_COUNT개 + 바로 앞 회차 하나(스누즈를 남길지 판정용 — 지난 시각이라 다시 걸리지는 않는다).
 */
export function expandForAlarms<T extends RepeatBase>(records: T[], now: number): AlarmEntry<T>[] {
  const out: AlarmEntry<T>[] = [];
  for (const r of records) {
    if (!isRepeating(r)) { out.push({ ...r, armRank: 0 }); continue; }
    const prev = previousOccurrence(r, now + 1);
    const next = nextOccurrences(r, now + 1, ARM_COUNT[r.repeat!.kind]);
    // 결과 표시(outcome)는 회차에 넘기지 않는다 — 넘기면 '미룸'은 모든 회차의 알람을 막고, 나머지는 스누즈를 무시하게 된다(반복을 켤 때도 지운다)
    const one = (at: Date, rank: number): AlarmEntry<T> => ({ ...r, outcome: undefined, id: occurrenceId(r.id, at), scheduleAt: at.getTime(), repeat: undefined, repeatSkips: undefined, armRank: rank });
    if (prev && !next.some((d) => ymd(d) === ymd(prev))) out.push(one(prev, 0));
    next.forEach((at, i) => out.push(one(at, i)));
  }
  return out;
}

/**
 * 알람을 거는 순서: 먼저 한 번짜리 일정과 반복의 바로 다음 회차를 가까운 순으로, 그다음 반복의 나머지 회차를 가까운 순으로.
 * iOS Expo 64개 예산이 모자라면 뒤쪽(반복의 미리 걸어 둔 회차)부터 빠진다 — 한 번짜리 일정이 반복 회차에 밀려나지 않게.
 */
export function alarmOrder<T extends { scheduleAt: number | null; armRank: number }>(list: T[]): T[] {
  const byTime = (a: T, b: T) => (a.scheduleAt ?? 0) - (b.scheduleAt ?? 0);
  return [...list.filter((x) => x.armRank === 0).sort(byTime), ...list.filter((x) => x.armRank > 0).sort(byTime)];
}

/**
 * 앞으로 회차 표 — 마지막 재동기화 때와 달라졌으면(회차 하나가 지나 다음 것을 채워야 함) 다시 건다.
 * 5분 여유: 막 울린 회차의 +1·+2분 재알림이 남아 있을 동안은 다시 걸지 않는다(재동기화가 지난 회차 슬롯을 지우므로).
 */
export function repeatArmKey(records: RepeatBase[], now: number): string {
  const from = now - 5 * 60_000;
  return records
    .filter(isRepeating)
    .map((r) => `${r.id}:${nextOccurrences(r, from, ARM_COUNT[r.repeat!.kind]).map((d) => ymd(d)).join(',')}`)
    .sort()
    .join('|');
}

// ── 목록·위젯: 반복 일정은 가까운 다음 회차 한 번만 ─────────────────────────────────────
/**
 * 반복 일정을 "오늘 이후 가장 가까운 회차" 한 줄로 바꾼 사본(id 그대로 — 누르면 원래 일정이 열린다).
 * 오늘 회차는 시각이 지나도 오늘에 남는다. 회차가 더 없으면(음력 범위 밖) 원래 그대로.
 * 저장하지 않는다 — 화면에 보여 줄 때만.
 */
export function withNextOccurrence<T extends RepeatBase>(records: T[], now: Date = new Date(), opts: { byTime?: boolean } = {}): T[] {
  const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return records.map((r) => {
    if (!isRepeating(r)) return r;
    // byTime(위젯): 시간 있는 일정은 오늘 회차 시각이 지났으면 바로 다음 회차로. 날짜만 있는 일정은 오늘 하루 동안 오늘
    const from = opts.byTime && r.hasTime ? now.getTime() : today0;
    const next = nextOccurrence(r, from);
    return next ? { ...r, scheduleAt: next.getTime() } : r;
  });
}

/**
 * 화면에 보여 줄 '다음' 회차 — 헤더·상세·반복 탭 공용 기준.
 * 시간 있는 일정은 지금 이후 첫 회차(오늘 회차가 지났으면 다음 회차), 날짜만 있는 일정은 오늘 포함. 건너뛴 날은 뺀다.
 */
export function nextShownOccurrence(r: RepeatBase, now: Date = new Date()): Date | null {
  const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return nextOccurrence(r, r.hasTime ? now.getTime() : today0);
}

/**
 * 저장한 뒤 달력을 옮길 날(그날 0시). 반복 일정은 다음 회차(nextShownOccurrence) — 첫 회차가 지난 해·지난달이어도 뒤로 가지 않게.
 * 다음 회차가 없거나(범위 밖) 반복이 아니면 일정 날짜. 날짜가 없으면 null
 */
export function calendarDayAfterSave(r: RepeatBase, now: Date = new Date()): Date | null {
  const at = isRepeating(r) ? nextShownOccurrence(r, now) ?? (r.scheduleAt != null ? new Date(r.scheduleAt) : null) : r.scheduleAt != null ? new Date(r.scheduleAt) : null;
  return at ? new Date(at.getFullYear(), at.getMonth(), at.getDate()) : null;
}

/**
 * 반복 버튼을 눌렀을 때의 새 값. null(안 함/아니요)이면 undefined.
 * 같은 종류면 그대로(음력 유지). 음력 매년 → 매월·매주로 바꾸면 wasLunar를 남겨, 다시 [매년]을 누르면 음력으로 되돌린다.
 * 버튼으로 새로 고른 매년은 양력(음력은 말로만 넣는다).
 */
export function repeatFromKind(k: RepeatKind | null, cur?: Repeat): Repeat | undefined {
  if (!k) return undefined;
  if (cur?.kind === k) return cur;
  const lunarBefore = !!(cur?.lunar || cur?.wasLunar);
  if (k === 'yearly') return lunarBefore ? { kind: 'yearly', lunar: true } : { kind: 'yearly' };
  return lunarBefore ? { kind: k, wasLunar: true } : { kind: k };
}

/** 그날 회차가 있는 반복 일정들의 그날 사본(달력 날짜 시트용, id 그대로) */
export function repeatCopiesOn<T extends RepeatBase>(records: T[], day: Date): T[] {
  const out: T[] = [];
  for (const r of records) {
    if (!isRepeating(r)) continue;
    const d0 = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
    const at = occurrencesBetween(r, d0, d0 + 86_400_000 + 3_600_000).find((x) => ymd(x) === ymd(day));
    if (at) out.push({ ...r, scheduleAt: at.getTime() });
  }
  return out;
}

type TFn = (key: string, params?: Record<string, string | number>) => string;

/**
 * 건너뛸 회차: 목록·날짜 시트에서 고른 회차(pickedMs, 그 회차 사본의 scheduleAt)가 아직 안 왔으면 그 회차,
 * 아니면 지금 이후 첫 회차(상세의 '다음:'과 같은 기준). 없으면 null
 */
export function skipTarget(r: RepeatBase, pickedMs: number | null, nowMs: number): Date | null {
  if (!isRepeating(r)) return null;
  // '아직 안 왔다'의 기준은 nextShownOccurrence와 같다: 시간 있는 일정은 지금 이후, 날짜만 있는 일정은 오늘 포함
  const now = new Date(nowMs);
  const fromMs = r.hasTime ? nowMs : new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (pickedMs != null && pickedMs >= fromMs && pickedMs !== r.scheduleAt && occursOn(r, new Date(pickedMs))) return new Date(pickedMs);
  return nextShownOccurrence(r, now);
}

/** 건너뛰기 되돌리기: repeatSkips에서 그 날짜를 뺀다(비면 undefined) */
export function removeSkip(skips: string[] | undefined, day: string): string[] | undefined {
  const left = (skips ?? []).filter((s) => s !== day);
  return left.length ? left : undefined;
}

/**
 * 반복 회차 날짜 글 — 한 규칙: 올해면 연도 없이 "3월 5일", 아니면 "2027년 3월 5일".
 * 상세 화면 '다음:'·결과 카드 '다음:'·건너뛰기 버튼·건너뛴 뒤 안내 띠가 모두 이것을 쓴다(언어별 형식은 i18n의 '{m}월 {d}일'·'{y}년 {m}월 {d}일').
 */
export function occurrenceDayLabel(d: Date, t: TFn, now: Date = new Date()): string {
  return d.getFullYear() === now.getFullYear()
    ? t('{m}월 {d}일', { m: d.getMonth() + 1, d: d.getDate() })
    : t('{y}년 {m}월 {d}일', { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() });
}
/** 건너뛰기 날짜 글(occurrenceDayLabel과 같다 — 예전 이름) */
export const skipDayLabel = occurrenceDayLabel;

/** 건너뛴 뒤 안내 띠: "3월 5일 알람은 쉬어요. 다음은 2028년 3월 5일이에요"(올해면 "12월 6일") — 다음 회차가 없으면(범위 밖) 앞 문장만 */
export function skipNotice(after: RepeatBase, skipped: Date, t: TFn, now: Date = new Date()): string {
  const day = skipDayLabel(skipped, t, now);
  // 다음 회차도 '다음' 공용 기준, 날짜 글은 건너뛴 날과 같게(올해면 연도 없이)
  const next = nextShownOccurrence(after, now);
  if (!next) return t('{date} 알람은 쉬어요.', { date: day });
  return t('{date} 알람은 쉬어요. 다음은 {next}이에요', { date: day, next: skipDayLabel(next, t, now) });
}

/** "이번만 건너뛰기": 그 회차 날짜를 repeatSkips에 더한다(지난 날짜는 정리) */
export function addSkip(skips: string[] | undefined, day: string, now: Date = new Date()): string[] {
  const today = ymd(now);
  const keep = (skips ?? []).filter((s) => s >= today);
  return keep.includes(day) ? keep : [...keep, day].sort();
}

// ── 표기 ─────────────────────────────────────────────────────────────────────────
const WD_KO = ['일', '월', '화', '수', '목', '금', '토'];

/** 버튼 이름 — 교대알람 알람 폼과 같은 말(매년·매월) + 매주 */
export const REPEAT_KIND_LABEL: Record<RepeatKind, string> = { yearly: '매년', monthly: '매월', weekly: '매주' };

/**
 * "매년 3월 5일" · "매년 음력 2월 6일" · "매월 25일" · "매주 수".
 * withSolar: 음력이면 다음 양력 날짜를 붙인다 "(양력 3월 13일)" — 교대알람 repeatLabel 114~122행과 같은 규칙
 * (올해 것이 지났으면 내년, 지원 범위 밖이면 붙이지 않음)
 */
export function repeatLabel(r: Pick<RepeatBase, 'scheduleAt' | 'repeat'>, t: TFn, opts: { withSolar?: boolean; weekdays?: string[]; now?: Date } = {}): string {
  if (!r.repeat || r.scheduleAt == null) return '';
  const b = new Date(r.scheduleAt);
  const M = b.getMonth() + 1;
  const D = b.getDate();
  if (r.repeat.kind === 'monthly') return t('매월 {d}일', { d: D });
  if (r.repeat.kind === 'weekly') return t('매주 {dow}', { dow: (opts.weekdays ?? WD_KO)[b.getDay()] });
  if (!r.repeat.lunar) return t('매년 {m}월 {d}일', { m: M, d: D });
  const lmd = lunarMonthDayOf(b);
  if (!lmd) return t('매년 {m}월 {d}일', { m: M, d: D });
  const main = t('매년 음력 {m}월 {d}일', { m: lmd.month, d: lmd.day });
  if (!opts.withSolar) return main;
  const now = opts.now ?? new Date();
  const todayKey = ymd(now);
  const y = now.getFullYear();
  // 올해+내년 날짜를 합쳐 오늘 이후 첫 날(교대알람 e94ed17과 같은 방식)
  const solar = [...lunarToSolarDatesInYear(y, lmd.month, lmd.day), ...lunarToSolarDatesInYear(y + 1, lmd.month, lmd.day)]
    .find((s) => s >= todayKey);
  if (!solar) return main;
  const [, sm, sd] = solar.split('-').map(Number);
  return `${main} ${t('(양력 {m}월 {d}일)', { m: sm, d: sd })}`;
}
