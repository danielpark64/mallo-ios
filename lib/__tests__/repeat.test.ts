// 반복 일정 계산 함정 시험 — 2월 29일·31일·연말 넘김·음력(윤달·없는 날·범위)·건너뛰기·알람 펼치기
import {
  addSkip,
  alarmOrder,
  eventAtOfAlarm,
  expandForAlarms,
  lunarToSolarDatesInYear,
  lunarToSolarInYear,
  nextOccurrences,
  nextSolarOfLunar,
  occurrenceDayOfAlarm,
  occurrenceId,
  occurrencesBetween,
  occursOn,
  recordIdOfAlarm,
  repeatArmKey,
  repeatCopiesOn,
  repeatLabel,
  withNextOccurrence,
  ymd,
  type Repeat,
  type RepeatBase,
} from '../repeat';

const at = (y: number, m: number, d: number, h = 9, mi = 0) => new Date(y, m - 1, d, h, mi).getTime();
const rec = (scheduleAt: number, repeat: Repeat, extra: Partial<RepeatBase> = {}): RepeatBase => ({ id: 'r', scheduleAt, repeat, ...extra });
const days = (list: Date[]) => list.map(ymd);
const tt = (k: string, p?: Record<string, string | number>) => k.replace(/\{(\w+)\}/g, (_, n) => String(p?.[n] ?? ''));

describe('매년(양력) — 교대알람 yearly 판정과 같다', () => {
  test('다음 회차: 올해 지났으면 내년, 시각은 기준 시각 그대로', () => {
    const r = rec(at(2026, 3, 5, 9, 30), { kind: 'yearly' });
    const n = nextOccurrences(r, at(2026, 4, 1), 2);
    expect(days(n)).toEqual(['2027-03-05', '2028-03-05']);
    expect(n[0].getHours()).toBe(9);
    expect(n[0].getMinutes()).toBe(30);
  });
  test('2월 29일 → 평년엔 2월 28일, 윤년엔 29일', () => {
    const r = rec(at(2028, 2, 29), { kind: 'yearly' });
    expect(days(nextOccurrences(r, at(2028, 1, 1), 5))).toEqual(['2028-02-29', '2029-02-28', '2030-02-28', '2031-02-28', '2032-02-29']);
  });
  test('연말 넘김: 12월 31일 다음은 이듬해 12월 31일', () => {
    const r = rec(at(2026, 12, 31, 23, 0), { kind: 'yearly' });
    expect(days(nextOccurrences(r, at(2027, 1, 1), 1))).toEqual(['2027-12-31']);
  });
  test('기준 날짜 전은 없다', () => {
    const r = rec(at(2027, 3, 5), { kind: 'yearly' });
    expect(days(nextOccurrences(r, at(2026, 1, 1), 1))).toEqual(['2027-03-05']);
  });
});

describe('매월', () => {
  test('31일 → 짧은 달은 마지막 날(30일·2월 28일), 긴 달은 31일', () => {
    const r = rec(at(2026, 1, 31), { kind: 'monthly' });
    expect(days(nextOccurrences(r, at(2026, 1, 1), 5))).toEqual(['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30', '2026-05-31']);
  });
  test('윤년 2월은 29일', () => {
    const r = rec(at(2028, 1, 30), { kind: 'monthly' });
    expect(days(nextOccurrences(r, at(2028, 2, 1), 2))).toEqual(['2028-02-29', '2028-03-30']);
  });
  test('연말 넘김: 12월 25일 다음은 1월 25일', () => {
    const r = rec(at(2026, 3, 25), { kind: 'monthly' });
    expect(days(nextOccurrences(r, at(2026, 12, 26), 2))).toEqual(['2027-01-25', '2027-02-25']);
  });
  test('오늘 회차는 시각이 지났으면 다음 달(알람 기준)', () => {
    const r = rec(at(2026, 3, 25, 10), { kind: 'monthly' });
    expect(days(nextOccurrences(r, at(2026, 5, 25, 11), 1))).toEqual(['2026-06-25']);
  });
});

describe('매주', () => {
  test('그 요일마다', () => {
    const r = rec(at(2026, 12, 2, 16), { kind: 'weekly' }); // 수요일
    const n = nextOccurrences(r, at(2026, 12, 20), 3);
    expect(days(n)).toEqual(['2026-12-23', '2026-12-30', '2027-01-06']);
    expect(n.every((d) => d.getDay() === 3)).toBe(true);
  });
  test('서머타임이 있는 해에도 요일·시각이 밀리지 않는다(날짜 칸으로 더함)', () => {
    const r = rec(at(2026, 1, 5, 9), { kind: 'weekly' });
    const n = occurrencesBetween(r, at(2026, 1, 1, 0), at(2026, 12, 31, 0));
    expect(n.length).toBe(52);
    expect(n.every((d) => d.getDay() === 1 && d.getHours() === 9)).toBe(true);
  });
});

describe('음력 매년 — 교대알람 lunarToSolarInYear 그대로', () => {
  test('음력 2월 6일: 2026-03-24 → 2027-03-13 → 2028-03-01', () => {
    const r = rec(at(2026, 3, 24), { kind: 'yearly', lunar: true });
    expect(days(nextOccurrences(r, at(2026, 1, 1), 3))).toEqual(['2026-03-24', '2027-03-13', '2028-03-01']);
  });
  test('그해에 없는 날(음력 1월 30일)은 그해를 건너뛴다(교대알람과 같음)', () => {
    expect(lunarToSolarInYear(2027, 1, 30)).toBeNull();
    const r = rec(at(2026, 3, 18), { kind: 'yearly', lunar: true }); // 음력 2026-01-30
    const n = days(nextOccurrences(r, at(2026, 1, 1), 2));
    expect(n[0]).toBe('2026-03-18');
    expect(n).not.toContain('2027-01-30');
    expect(n[1] >= '2028-01-01').toBe(true);
  });
  test('윤달에 정한 일정은 평달 기준으로 따른다(윤6월 1일 → 이듬해 6월 1일)', () => {
    const r = rec(at(2025, 7, 25), { kind: 'yearly', lunar: true }); // 음력 윤6월 1일
    const next = nextOccurrences(r, at(2025, 8, 1), 1)[0];
    expect(ymd(next)).toBe(lunarToSolarInYear(2026, 6, 1));
  });
  test('지원 범위(~2050년) 밖은 회차가 없다', () => {
    const r = rec(at(2049, 4, 2), { kind: 'yearly', lunar: true }); // 음력 3월 1일
    expect(days(nextOccurrences(r, at(2049, 1, 1), 5))).toEqual(['2049-04-02', '2050-03-23']);
  });
  test('말로 한 "음력 2월 6일" → 다음 양력 날짜', () => {
    expect(ymd(nextSolarOfLunar(2, 6, new Date(2026, 3, 1))!)).toBe('2027-03-13');
    expect(ymd(nextSolarOfLunar(2, 6, new Date(2026, 2, 24))!)).toBe('2026-03-24');
  });
  test('표기: 매년 음력 2월 6일 (양력 …) — 올해 것이 지났으면 내년', () => {
    const r = rec(at(2026, 3, 24), { kind: 'yearly', lunar: true });
    expect(repeatLabel(r, tt)).toBe('매년 음력 2월 6일');
    expect(repeatLabel(r, tt, { withSolar: true, now: new Date(2026, 3, 1) })).toBe('매년 음력 2월 6일 (양력 3월 13일)');
  });
});

describe('건너뛰기', () => {
  test('건너뛴 회차는 빠지고 그다음이 채워진다', () => {
    const r = rec(at(2026, 1, 25), { kind: 'monthly' }, { repeatSkips: ['2026-02-25'] });
    expect(days(nextOccurrences(r, at(2026, 2, 1), 2))).toEqual(['2026-03-25', '2026-04-25']);
    expect(occursOn(r, new Date(2026, 1, 25))).toBe(false);
    expect(occursOn(r, new Date(2026, 2, 25))).toBe(true);
  });
  test('addSkip: 지난 날짜는 정리하고 겹치지 않게', () => {
    expect(addSkip(['2025-01-01', '2026-05-01'], '2026-04-01', new Date(2026, 2, 1))).toEqual(['2026-04-01', '2026-05-01']);
    expect(addSkip(['2026-04-01'], '2026-04-01', new Date(2026, 2, 1))).toEqual(['2026-04-01']);
  });
});

describe('표기', () => {
  test('매년·매월·매주', () => {
    expect(repeatLabel(rec(at(2026, 3, 5), { kind: 'yearly' }), tt)).toBe('매년 3월 5일');
    expect(repeatLabel(rec(at(2026, 3, 25), { kind: 'monthly' }), tt)).toBe('매월 25일');
    expect(repeatLabel(rec(at(2026, 12, 2), { kind: 'weekly' }), tt)).toBe('매주 수');
  });
});

describe('알람 회차 id', () => {
  test('회차 id ↔ 일정 id·날짜', () => {
    const id = occurrenceId('1700', new Date(2027, 2, 5, 9));
    expect(id).toBe('1700@20270305');
    expect(recordIdOfAlarm(id)).toBe('1700');
    expect(recordIdOfAlarm(`${id}#pre30`)).toBe('1700');
    expect(recordIdOfAlarm('1700#pre30')).toBe('1700');
    expect(recordIdOfAlarm('1700')).toBe('1700');
    expect(occurrenceDayOfAlarm(`${id}#pre30`)).toBe('2027-03-05');
    expect(occurrenceDayOfAlarm('1700')).toBeNull();
    expect(eventAtOfAlarm(id, { scheduleAt: at(2026, 3, 5, 9, 30) })!.getTime()).toBe(at(2027, 3, 5, 9, 30));
  });
});

describe('expandForAlarms · alarmOrder — 다음 몇 번만 미리 걸기', () => {
  const now = at(2026, 6, 10, 12);
  test('매년·매월은 2개, 매주는 3개 + 바로 앞 회차(스누즈 판정용) 하나', () => {
    const list = expandForAlarms([
      { id: 'y', scheduleAt: at(2026, 3, 5), repeat: { kind: 'yearly' } },
      { id: 'm', scheduleAt: at(2026, 1, 25), repeat: { kind: 'monthly' } },
      { id: 'w', scheduleAt: at(2026, 6, 3), repeat: { kind: 'weekly' } },
      { id: 'one', scheduleAt: at(2026, 6, 11) },
    ] as RepeatBase[], now);
    expect(list.map((x) => x.id)).toEqual([
      'y@20260305', 'y@20270305', 'y@20280305',
      'm@20260525', 'm@20260625', 'm@20260725',
      'w@20260610', 'w@20260617', 'w@20260624', 'w@20260701',
      'one',
    ]);
    // 미래 회차 수
    const future = list.filter((x) => (x.scheduleAt ?? 0) > now);
    expect(future.filter((x) => x.id.startsWith('y@')).length).toBe(2);
    expect(future.filter((x) => x.id.startsWith('m@')).length).toBe(2);
    expect(future.filter((x) => x.id.startsWith('w@')).length).toBe(3);
    expect(list.find((x) => x.id === 'w@20260610')).toBeTruthy(); // 오늘 9시(지남) = 바로 앞 회차
    expect(list.every((x) => !(x as RepeatBase).repeat)).toBe(true);
  });
  test('건너뛴 회차는 알람으로 펼치지 않는다', () => {
    const list = expandForAlarms([{ id: 'm', scheduleAt: at(2026, 1, 25), repeat: { kind: 'monthly' }, repeatSkips: ['2026-06-25'] }] as RepeatBase[], now);
    expect(list.map((x) => x.id)).not.toContain('m@20260625');
    expect(list.filter((x) => (x.scheduleAt ?? 0) > now).map((x) => x.id)).toEqual(['m@20260725', 'm@20260825']);
  });
  test('순서: 한 번짜리와 반복의 바로 다음 회차가 먼저, 나머지 회차는 뒤', () => {
    const list = expandForAlarms([
      { id: 'w', scheduleAt: at(2026, 6, 3), repeat: { kind: 'weekly' } },
      { id: 'far', scheduleAt: at(2026, 12, 1) },
    ] as RepeatBase[], now);
    const ordered = alarmOrder(list.filter((x) => (x.scheduleAt ?? 0) > now)).map((x) => x.id);
    expect(ordered).toEqual(['w@20260617', 'far', 'w@20260624', 'w@20260701']);
  });
  test('날짜 미정 일정은 반복으로 펼치지 않는다', () => {
    const list = expandForAlarms([{ id: 'n', scheduleAt: at(2026, 6, 3), repeat: { kind: 'weekly' }, needsDate: true }] as RepeatBase[], now);
    expect(list.map((x) => x.id)).toEqual(['n']);
  });
});

describe('repeatArmKey — 앱이 앞으로 올 때 다시 채울지', () => {
  test('회차가 지나고 5분이 넘으면 바뀐다', () => {
    const rs = [{ id: 'w', scheduleAt: at(2026, 6, 3, 9), repeat: { kind: 'weekly' } }] as RepeatBase[];
    const before = repeatArmKey(rs, at(2026, 6, 10, 8));
    expect(repeatArmKey(rs, at(2026, 6, 10, 9, 3))).toBe(before); // 막 울린 직후(재알림 중)는 그대로
    expect(repeatArmKey(rs, at(2026, 6, 10, 9, 10))).not.toBe(before);
    expect(repeatArmKey([{ id: 'one', scheduleAt: at(2026, 6, 3) }], at(2026, 6, 10))).toBe('');
  });
});

describe('목록·달력 사본', () => {
  test('withNextOccurrence: 반복은 오늘 이후 가장 가까운 회차로, 오늘 회차는 시각이 지나도 오늘', () => {
    const rs = [
      { id: 'm', scheduleAt: at(2026, 1, 10, 9), repeat: { kind: 'monthly' } },
      { id: 'one', scheduleAt: at(2026, 1, 1) },
    ] as RepeatBase[];
    const out = withNextOccurrence(rs, new Date(at(2026, 6, 10, 15)));
    expect(ymd(new Date(out[0].scheduleAt!))).toBe('2026-06-10');
    expect(out[1]).toBe(rs[1]);
  });
  test('repeatCopiesOn: 그날 회차만', () => {
    const rs = [{ id: 'w', scheduleAt: at(2026, 6, 3, 16), repeat: { kind: 'weekly' } }] as RepeatBase[];
    expect(repeatCopiesOn(rs, new Date(2026, 5, 17)).map((x) => ymd(new Date(x.scheduleAt!)))).toEqual(['2026-06-17']);
    expect(repeatCopiesOn(rs, new Date(2026, 5, 18))).toEqual([]);
    expect(repeatCopiesOn(rs, new Date(2026, 4, 27))).toEqual([]); // 기준 날짜 전
  });
});

// 고친버그 46 — 교대알람 e94ed17 scripts/logic-tests/lunar-yearly.test.js와 같은 기대값
describe('음력 12월 초가 한 양력 해에 두 번(1월·12월) — 1월분도 울린다', () => {
  test('lunarToSolarDatesInYear: 2024 두 번 · 2025 없음 · 2026 1월 한 번 · 평범한 날 한 번', () => {
    expect(lunarToSolarDatesInYear(2024, 12, 1)).toEqual(['2024-01-11', '2024-12-31']);
    expect(lunarToSolarDatesInYear(2025, 12, 1)).toEqual([]);
    expect(lunarToSolarDatesInYear(2026, 12, 1)).toEqual(['2026-01-19']);
    expect(lunarToSolarDatesInYear(2026, 8, 15)).toHaveLength(1);
  });
  test('다음 회차: 2024-01-01 기준 1월분, 1월분 지난 뒤 12월분, 그다음은 2026-01-19', () => {
    const r = rec(at(2024, 1, 11), { kind: 'yearly', lunar: true }); // 음력 2023-12-01
    expect(days(nextOccurrences(r, at(2024, 1, 1, 8), 3))).toEqual(['2024-01-11', '2024-12-31', '2026-01-19']);
    expect(days(nextOccurrences(r, at(2024, 1, 12, 8), 1))).toEqual(['2024-12-31']);
  });
  test('달력 판정·알람 펼치기도 두 날 모두', () => {
    const r2 = rec(at(2024, 1, 11), { kind: 'yearly', lunar: true });
    expect(occursOn(r2, new Date(2024, 0, 11))).toBe(true);
    expect(occursOn(r2, new Date(2024, 11, 31))).toBe(true);
    expect(days(occurrencesBetween(r2, at(2024, 1, 1, 0), at(2025, 12, 31, 23)))).toEqual(['2024-01-11', '2024-12-31']);
  });
  test('표기 "다음 양력": 올해+내년 합쳐 오늘 이후 첫 날', () => {
    const r = rec(at(2024, 1, 11), { kind: 'yearly', lunar: true });
    expect(repeatLabel(r, tt, { withSolar: true, now: new Date(2024, 0, 12) })).toBe('매년 음력 12월 1일 (양력 12월 31일)');
    expect(repeatLabel(r, tt, { withSolar: true, now: new Date(2025, 0, 1) })).toBe('매년 음력 12월 1일 (양력 1월 19일)');
  });
});

describe('점검 반영(2026-11-29)', () => {
  const { repeatFromKind, withNextOccurrence: wno, expandForAlarms: efa } = require('../repeat');
  test('음력 매년 → 매월 → 매년이면 음력으로 되돌아온다. 버튼으로 새로 고른 매년은 양력', () => {
    const m = repeatFromKind('monthly', { kind: 'yearly', lunar: true });
    expect(m).toEqual({ kind: 'monthly', wasLunar: true });
    expect(repeatFromKind('yearly', m)).toEqual({ kind: 'yearly', lunar: true });
    expect(repeatFromKind('yearly', { kind: 'monthly' })).toEqual({ kind: 'yearly' });
    expect(repeatFromKind('yearly', undefined)).toEqual({ kind: 'yearly' });
    expect(repeatFromKind(null, { kind: 'yearly', lunar: true })).toBeUndefined();
  });
  test('회차에는 결과 표시(outcome)를 넘기지 않는다', () => {
    const now = new Date(2026, 5, 10, 12).getTime();
    const list = efa([{ id: 'w', scheduleAt: new Date(2026, 5, 3, 9).getTime(), repeat: { kind: 'weekly' }, outcome: { kind: 'moved' } }], now);
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((x: any) => x.outcome === undefined)).toBe(true);
  });
  test('위젯(byTime): 시간 있는 반복은 오늘 회차 시각이 지나면 바로 다음 회차', () => {
    const rs = [
      { id: 'w', scheduleAt: new Date(2026, 5, 3, 9).getTime(), repeat: { kind: 'weekly' }, hasTime: true },
      { id: 'd', scheduleAt: new Date(2026, 5, 3).getTime(), repeat: { kind: 'weekly' }, hasTime: false },
    ];
    const now = new Date(2026, 5, 10, 15);
    const out = wno(rs, now, { byTime: true });
    expect(ymd(new Date(out[0].scheduleAt))).toBe('2026-06-17');
    expect(ymd(new Date(out[1].scheduleAt))).toBe('2026-06-10'); // 날짜만 있는 일정은 오늘 하루 동안 오늘
    expect(ymd(new Date(wno(rs, now)[0].scheduleAt))).toBe('2026-06-10'); // 목록(기본)은 오늘 회차 그대로
  });
});

describe('시간이 없는 반복 일정: 결과 카드 "9시로 넣을까요?" [네]', () => {
  const { needsRepeatTime, withNineAm, expandForAlarms: efa, nextOccurrence: nocc } = require('../repeat');
  const lunarBirthday = { id: 'b', scheduleAt: new Date(2027, 3, 27).getTime(), hasTime: false, repeat: { kind: 'yearly', lunar: true } };
  test('시간 없는 반복만 묻는다(한 번짜리·시간 있는 반복은 묻지 않음)', () => {
    expect(needsRepeatTime(lunarBirthday)).toBe(true);
    expect(needsRepeatTime({ ...lunarBirthday, hasTime: true })).toBe(false);
    expect(needsRepeatTime({ ...lunarBirthday, repeat: undefined })).toBe(false);
  });
  test('[네]: 기준 날짜 그대로 오전 9:00, hasTime true — 회차도 9:00으로 알람 대상이 된다', () => {
    const r = withNineAm(lunarBirthday);
    expect(r.hasTime).toBe(true);
    expect(ymd(new Date(r.scheduleAt))).toBe('2027-04-27');
    expect(new Date(r.scheduleAt).getHours()).toBe(9);
    const list = efa([r], new Date(2027, 0, 1).getTime());
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((x: any) => x.hasTime && new Date(x.scheduleAt).getHours() === 9)).toBe(true);
    expect(withNineAm(r)).toBe(r); // 이미 시각이 있으면 그대로
  });
  test('[네] 뒤 반복을 [안 함]으로 풀어도 9시는 남는다(다음 회차 9:00이 한 번짜리 날짜)', () => {
    const r = withNineAm({ id: 'm', scheduleAt: new Date(2026, 0, 25).getTime(), hasTime: false, repeat: { kind: 'monthly' } });
    const next = nocc(r, new Date(2026, 5, 1).getTime());
    expect(ymd(next)).toBe('2026-06-25');
    expect(next.getHours()).toBe(9);
  });
});

describe('건너뛰기: 날짜를 보여 주고 되돌릴 수 있게', () => {
  const { skipTarget, removeSkip, skipDayLabel, skipNotice, addSkip: add, nextOccurrence: nocc } = require('../repeat');
  const w = { id: 'w', scheduleAt: new Date(2026, 5, 3, 16).getTime(), repeat: { kind: 'weekly' }, hasTime: true }; // 수 16:00
  test('건너뛸 회차: 고른 회차가 아직 안 왔으면 그 회차', () => {
    const now = new Date(2026, 5, 10, 12).getTime();
    expect(ymd(skipTarget(w, new Date(2026, 5, 24, 16).getTime(), now))).toBe('2026-06-24');
  });
  test('오늘 회차가 이미 지난 저녁이면 지금 이후 첫 회차(오늘 아님)', () => {
    const evening = new Date(2026, 5, 10, 20).getTime();
    expect(ymd(skipTarget(w, new Date(2026, 5, 10, 16).getTime(), evening))).toBe('2026-06-17');
    expect(ymd(skipTarget(w, w.scheduleAt, evening))).toBe('2026-06-17'); // 상세(기준 일정)에서 누름
    expect(skipTarget({ ...w, repeat: undefined }, null, evening)).toBeNull();
  });
  test('날짜 글: 올해면 "M월 D일", 아니면 "YYYY년 M월 D일"', () => {
    const now = new Date(2026, 5, 10);
    expect(skipDayLabel(new Date(2026, 5, 17), tt, now)).toBe('6월 17일');
    expect(skipDayLabel(new Date(2027, 2, 5), tt, now)).toBe('2027년 3월 5일');
  });
  test('안내 띠: 건너뛴 날과 다음 회차, 다음이 없으면 앞 문장만', () => {
    const now = new Date(2026, 5, 10, 12);
    const after = { ...w, repeatSkips: add(undefined, '2026-06-10', now) };
    expect(skipNotice(after, new Date(2026, 5, 10, 16), tt, now)).toBe('6월 10일 알람은 쉬어요. 다음은 6월 17일이에요');
    const lunarEnd = { id: 'l', scheduleAt: new Date(2050, 2, 23).getTime(), repeat: { kind: 'yearly', lunar: true }, repeatSkips: ['2050-03-23'] };
    expect(skipNotice(lunarEnd, new Date(2050, 2, 23), tt, new Date(2050, 0, 1))).toBe('3월 23일 알람은 쉬어요.');
  });
  test('안내 띠: 다음 회차가 내년이면 연도를 붙인다', () => {
    const y = { id: 'y', scheduleAt: new Date(2026, 11, 20, 9).getTime(), repeat: { kind: 'yearly' }, hasTime: true };
    const now = new Date(2026, 11, 1);
    const after = { ...y, repeatSkips: add(undefined, '2026-12-20', now) };
    expect(skipNotice(after, new Date(2026, 11, 20, 9), tt, now)).toBe('12월 20일 알람은 쉬어요. 다음은 2027년 12월 20일이에요');
  });
  test('날짜만 있는 일정: 오늘 회차는 밤에도 건너뛸 수 있다(상세 다음:과 같은 기준)', () => {
    const d = { id: 'd', scheduleAt: new Date(2026, 5, 3).getTime(), repeat: { kind: 'weekly' } }; // 수, 시간 없음
    const night = new Date(2026, 5, 10, 22).getTime();
    expect(ymd(skipTarget(d, d.scheduleAt, night))).toBe('2026-06-10');
    expect(ymd(skipTarget(d, new Date(2026, 5, 10).getTime(), night))).toBe('2026-06-10');
    const after = { ...d, repeatSkips: add(undefined, '2026-06-10', new Date(night)) };
    expect(skipNotice(after, new Date(2026, 5, 10), tt, new Date(night))).toBe('6월 10일 알람은 쉬어요. 다음은 6월 17일이에요');
  });
  test('되돌리기: repeatSkips에서 그 날짜가 빠지고 그 회차가 다시 다음 회차가 된다', () => {
    const now = new Date(2026, 5, 10, 12).getTime();
    const skipped = { ...w, repeatSkips: add(undefined, '2026-06-10', new Date(now)) };
    expect(ymd(nocc(skipped, now))).toBe('2026-06-17');
    const undone = { ...skipped, repeatSkips: removeSkip(skipped.repeatSkips, '2026-06-10') };
    expect(undone.repeatSkips).toBeUndefined();
    expect(ymd(nocc(undone, now))).toBe('2026-06-10');
    expect(removeSkip(['2026-06-10', '2026-07-01'], '2026-06-10')).toEqual(['2026-07-01']);
  });
});

// 관리 결정(11-29): 매월 29·30·31일은 짧은 달에 그 달 마지막 날 — 세이람 방식으로 두 앱 통일(교대알람이 맞춰 옴)
describe('매월 29·30·31일 → 2월은 마지막 날', () => {
  test.each([29, 30, 31])('%i일: 평년 2월 28일, 윤년 2월 29일', (d) => {
    const r = rec(at(2027, 1, d), { kind: 'monthly' });
    expect(days(nextOccurrences(r, at(2027, 2, 1, 0), 1))).toEqual(['2027-02-28']);
    const r2 = rec(at(2028, 1, d), { kind: 'monthly' });
    expect(days(nextOccurrences(r2, at(2028, 2, 1, 0), 1))).toEqual(['2028-02-29']);
  });
});

describe('반복 탭 "다음" — 헤더·상세와 같은 기준(미니 시험 r2t)', () => {
  const { nextShownOccurrence } = require('../repeat');
  const sun = { id: 's', scheduleAt: new Date(2026, 10, 1, 9, 55).getTime(), repeat: { kind: 'weekly' }, hasTime: true }; // 일 9:55
  test('시간 있는 일정: 오늘 회차가 울린 뒤엔 다음 주, 건너뛴 날은 뺀다', () => {
    expect(ymd(nextShownOccurrence(sun, new Date(2026, 10, 29, 9, 0)))).toBe('2026-11-29');
    expect(ymd(nextShownOccurrence(sun, new Date(2026, 10, 29, 10, 0)))).toBe('2026-12-06');
    expect(ymd(nextShownOccurrence({ ...sun, repeatSkips: ['2026-12-06'] }, new Date(2026, 10, 29, 10, 0)))).toBe('2026-12-13');
  });
  test('날짜만 있는 일정은 오늘 하루 동안 오늘', () => {
    expect(ymd(nextShownOccurrence({ ...sun, hasTime: false, scheduleAt: new Date(2026, 10, 1).getTime() }, new Date(2026, 10, 29, 22)))).toBe('2026-11-29');
  });
});

describe('저장 뒤 달력 날짜·다음 기준 통일(최종 점검)', () => {
  const { calendarDayAfterSave, nextShownOccurrence: nso, occurrencesBetween: ob } = require('../repeat');
  const now = new Date(2026, 10, 29, 10); // 2026-11-29 10:00
  test('작년이 첫 회차인 매년 일정을 고쳐 저장하면 다음 회차(내년) 날로', () => {
    const r = { id: 'b', scheduleAt: new Date(2025, 2, 5, 9).getTime(), repeat: { kind: 'yearly' }, hasTime: true };
    expect(ymd(calendarDayAfterSave(r, now))).toBe('2027-03-05');
    expect(calendarDayAfterSave(r, now).getHours()).toBe(0);
  });
  test('반복이 아니면 일정 날짜 그대로, 날짜가 없으면 null', () => {
    expect(ymd(calendarDayAfterSave({ id: 'o', scheduleAt: new Date(2025, 0, 1, 9).getTime() }, now))).toBe('2025-01-01');
    expect(calendarDayAfterSave({ id: 'n', scheduleAt: null }, now)).toBeNull();
  });
  test('시간 없는 반복은 오늘 회차가 다음(밤에도)', () => {
    const d = { id: 'd', scheduleAt: new Date(2026, 10, 1).getTime(), repeat: { kind: 'weekly' } }; // 일요일
    expect(ymd(calendarDayAfterSave(d, new Date(2026, 10, 29, 23)))).toBe('2026-11-29');
    expect(ymd(nso(d, new Date(2026, 10, 29, 23)))).toBe('2026-11-29');
  });
  test('작은 달력 점: 원본에서 펼치면 매월 31일·매년 2/29가 바르게(사본 기준이면 30일·28일로 굳음)', () => {
    const m31 = { id: 'm', scheduleAt: new Date(2026, 0, 31, 9).getTime(), repeat: { kind: 'monthly' }, hasTime: true };
    const days = ob(m31, new Date(2026, 11, 1).getTime(), new Date(2027, 2, 1).getTime()).map(ymd);
    expect(days).toEqual(['2026-12-31', '2027-01-31', '2027-02-28']);
    const leap = { id: 'l', scheduleAt: new Date(2024, 1, 29, 9).getTime(), repeat: { kind: 'yearly' }, hasTime: true };
    expect(ob(leap, new Date(2028, 0, 1).getTime(), new Date(2028, 11, 31).getTime()).map(ymd)).toEqual(['2028-02-29']);
  });
});
