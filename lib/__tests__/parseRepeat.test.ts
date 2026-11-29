// 한국어 반복 말(매년·해마다·매달·매월·매주·음력) 파서 시험. 기준 시각 2026-06-06(토) 17:00
import { parseSchedule } from '../parseSchedule';

const base = new Date(2026, 5, 6, 17, 0, 0);
const fmt = (d: Date | null) =>
  d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : null;

test.each([
  ['엄마 생일 3월 5일 아침 9시 매년', '2027-03-05 09:00', { kind: 'yearly' }, '엄마 생일'],
  ['해마다 6월 20일 결혼기념일', '2026-06-20 00:00', { kind: 'yearly' }, '결혼기념일'],
  ['매달 25일 월세', '2026-06-25 00:00', { kind: 'monthly' }, '월세'],
  ['매월 1일 오전 10시 관리비', '2026-07-01 10:00', { kind: 'monthly' }, '관리비'],
  ['매주 월요일 9시 회의', '2026-06-08 09:00', { kind: 'weekly' }, '회의'],
  ['매주 수요일 오후 4시 수학 학원', '2026-06-10 16:00', { kind: 'weekly' }, '수학 학원'],
  ['음력 2월 6일 아빠 생신 매년', '2027-03-13 00:00', { kind: 'yearly', lunar: true }, '아빠 생신'],
  ['음력 8월 15일 추석 성묘', '2026-09-25 00:00', { kind: 'yearly', lunar: true }, '추석 성묘'],
] as const)('%s', (text, at, repeat, content) => {
  const p = parseSchedule(text, base);
  expect(fmt(p.date)).toBe(at);
  expect(p.repeat).toEqual(repeat);
  expect(p.content).toBe(content);
});

test('반복 말이 없으면 repeat 없음(기존 그대로)', () => {
  expect(parseSchedule('내일 오후 3시에 팀 회의', base).repeat).toBeUndefined();
  expect(parseSchedule('6월 20일 엄마 생신', base).repeat).toBeUndefined();
});

test('날짜·시간 없이 "매주"만 말하면 반복하지 않고 내용도 말한 그대로', () => {
  const p = parseSchedule('매주 회의', base);
  expect(p.date).toBeNull();
  expect(p.repeat).toBeUndefined();
  expect(p.content).toBe('매주 회의');
});

test('낱말 안의 "매달"(매달리기·매달려·매달다)은 반복이 아니다', () => {
  const p = parseSchedule('철봉 매달리기 내일 3시', base);
  expect(p.repeat).toBeUndefined();
  expect(p.content).toBe('철봉 매달리기');
  expect(parseSchedule('내일 4시 현수막 매달다', base).repeat).toBeUndefined();
  expect(parseSchedule('내일 4시 매달려 있기', base).repeat).toBeUndefined();
});

test('"매 월요일"은 매주(매월 아님), "매주수요일"처럼 붙여 써도 매주', () => {
  const p = parseSchedule('매 월요일 9시 회의', base);
  expect(p.repeat).toEqual({ kind: 'weekly' });
  expect(fmt(p.date)).toBe('2026-06-08 09:00');
  expect(p.content).toBe('회의');
  expect(parseSchedule('매주수요일 4시 학원', base).repeat).toEqual({ kind: 'weekly' });
});

test('"매달 31일": 31일이 있는 가장 가까운 달을 기준으로(6월은 30일까지 → 7월 31일)', () => {
  const p = parseSchedule('매달 31일 카드값', base);
  expect(fmt(p.date)).toBe('2026-07-31 00:00');
  expect(p.repeat).toEqual({ kind: 'monthly' });
  expect(fmt(parseSchedule('매달 30일 오전 9시 관리비', base).date)).toBe('2026-06-30 09:00');
});

test('기간 일정과 같이 말하면 반복은 무시하고 기간으로', () => {
  const p = parseSchedule('매년 20일부터 24일까지 휴가', base);
  expect(p.repeat).toBeUndefined();
  expect(p.endDate).toBeTruthy();
});


test('시각 없이 말한 반복은 시각을 넣지 않는다(결과 카드에서 묻는다)', () => {
  const p = parseSchedule('음력 3월 21일 엄마 생일', base);
  expect(p.repeat).toEqual({ kind: 'yearly', lunar: true });
  expect(p.hasTime).toBe(false);
});
