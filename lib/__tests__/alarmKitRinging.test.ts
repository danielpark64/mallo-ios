// 1.2.9 고친버그-공통 87 ② — iOS AlarmKit이 울리는 중 앱을 열면 끌 곳이 없던 문제. 앱 안 울림 판정(교대알람 alarmkit-ringing.test.js에서 옮김)
import {
  alarmKitActionIncomplete,
  alarmKitAlerting,
  alarmKitCountdownIds,
  alarmKitRingInfo,
  alarmKitSettled,
  splitAlarmKitSnooze,
  withoutRecentlyHandled,
  type AlarmKitEntry,
} from '../alarmKitRinging';

const AT = new Date(2026, 11, 12, 9, 0).getTime();
const e = (id: string, state: string, recordId?: string, when: number | null = AT): AlarmKitEntry => ({ id, state, recordId, when, key: '' });

describe('alarmKitAlerting / alarmKitSettled', () => {
  const list = [e('A', 'alerting', 'r1'), e('B', 'scheduled', 'r2'), e('C', 'countdown', 'r3'), e('', 'alerting', 'r4')];
  it('울리는 중(alerting)만 고른다 — 다시 울림 대기·예약됨·id 없는 줄은 뺀다', () => {
    expect(alarmKitAlerting(list).map((x) => x.id)).toEqual(['A']);
  });
  it('예약됨만 남았을 때만 울림이 끝난 것', () => {
    expect(alarmKitSettled(list)).toBe(false);
    expect(alarmKitSettled([e('B', 'scheduled')])).toBe(true);
    expect(alarmKitSettled([e('C', 'countdown')])).toBe(false); // [5분 후 다시] 대기도 아직 안 끝남
    expect(alarmKitSettled([e('P', 'paused')])).toBe(false);
    expect(alarmKitSettled([])).toBe(true);
  });
});

describe('alarmKitActionIncomplete (끄기 실패 시 다시 읽기)', () => {
  it('요청보다 적게 처리했거나 개수를 못 받으면 다시 읽는다', () => {
    expect(alarmKitActionIncomplete(2, 2)).toBe(false);
    expect(alarmKitActionIncomplete(2, 1)).toBe(true);
    expect(alarmKitActionIncomplete(1, 0)).toBe(true);
    expect(alarmKitActionIncomplete(1, undefined)).toBe(true);
    expect(alarmKitActionIncomplete(1, null)).toBe(true);
    expect(alarmKitActionIncomplete(0, 0)).toBe(false); // 요청이 없으면 할 일 없음
  });
});

describe('withoutRecentlyHandled', () => {
  const al = [e('A', 'alerting'), e('B', 'alerting')];
  it('방금(3초 안) 끈 예약은 빼고, 지나면 다시 본다', () => {
    const h = { ids: new Set(['A']), at: 1000 };
    expect(withoutRecentlyHandled(al, h, 2000, 3000).map((x) => x.id)).toEqual(['B']);
    expect(withoutRecentlyHandled(al, h, 4000, 3000).map((x) => x.id)).toEqual(['A', 'B']);
  });
  it('배열로 줘도 같다', () => {
    expect(withoutRecentlyHandled(al, { ids: ['B'], at: 0 }, 10, 3000).map((x) => x.id)).toEqual(['A']);
  });
});

describe('alarmKitRingInfo (화면에 넘길 값)', () => {
  const records = [
    { id: 'r1', content: '치과 예약' },
    { id: 'r2', content: '', transcript: '약 먹기' },
    { id: 'rep', content: '운동' },
  ];
  it('울리는 것이 없으면 null', () => {
    expect(alarmKitRingInfo([], records)).toBeNull();
  });
  it('정각 알람 하나 — 일정 이름·시각·recordId', () => {
    expect(alarmKitRingInfo([e('A', 'alerting', 'r1')], records)).toEqual({
      ids: ['A'], alarmRecordIds: ['r1'], alarmRecordId: 'r1', recordId: 'r1', title: '치과 예약', at: AT, preMinutes: null, again: false,
    });
  });
  it('미리 알림·반복 회차는 원래 일정을 찾고, 미리 알림 분을 준다', () => {
    const info = alarmKitRingInfo([e('A', 'alerting', 'rep@20261212#pre30')], records)!;
    expect(info.recordId).toBe('rep');
    expect(info.title).toBe('운동');
    expect(info.preMinutes).toBe(30);
    expect(info.alarmRecordIds).toEqual(['rep@20261212#pre30']);
  });
  it('content가 비면 transcript', () => {
    expect(alarmKitRingInfo([e('A', 'alerting', 'r2')], records)!.title).toBe('약 먹기');
  });
  it('겹쳐 울리면 이름을 · 로 묶고 끌 id는 전부(같은 이름은 한 번)', () => {
    const info = alarmKitRingInfo([e('A', 'alerting', 'r1'), e('B', 'alerting', 'r1#pre10'), e('C', 'alerting', 'r2')], records)!;
    expect(info.ids).toEqual(['A', 'B', 'C']);
    expect(info.title).toBe('치과 예약 · 약 먹기');
    expect(info.alarmRecordIds).toEqual(['r1', 'r1#pre10', 'r2']);
  });
  it('지운 일정·원장에 없는 예약도 끌 수 있게 ids에 넣는다(이름은 비움)', () => {
    const info = alarmKitRingInfo([e('X', 'alerting', 'gone'), e('Y', 'alerting')], records)!;
    expect(info.ids).toEqual(['X', 'Y']);
    expect(info.title).toBe('');
    expect(info.recordId).toBe('gone');
    expect(info.alarmRecordIds).toEqual(['gone']);
  });
  it('이름을 찾은 알람을 첫 알람으로', () => {
    const info = alarmKitRingInfo([e('X', 'alerting', 'gone', 1), e('A', 'alerting', 'r1')], records)!;
    expect(info.recordId).toBe('r1');
    expect(info.at).toBe(AT);
  });
  it('다시 울림 대기였던 예약·JS 스누즈 슬롯은 다시 알림', () => {
    expect(alarmKitRingInfo([e('A', 'alerting', 'r1')], records, new Set(['A']))!.again).toBe(true);
    expect(alarmKitRingInfo([{ ...e('A', 'alerting', 'r1'), snz: true }], records)!.again).toBe(true);
    expect(alarmKitCountdownIds([e('A', 'countdown'), e('B', 'alerting'), e('C', 'scheduled')])).toEqual(['A']);
  });
  it('시각을 모르면 null', () => {
    expect(alarmKitRingInfo([e('A', 'alerting', 'r1', null)], records)!.at).toBeNull();
  });
});

describe('splitAlarmKitSnooze ([5분 후 다시] — 결과 표시·지운 일정은 다시 울리지 않음, 버그 30과 같은 기준)', () => {
  const records = [
    { id: 'ok', content: 'a' },
    { id: 'done', content: 'b', outcome: { kind: 'skipped' } },
    { id: 'mv', content: 'c', outcome: { kind: 'moved' } },
  ];
  const list = [e('1', 'alerting', 'ok'), e('2', 'alerting', 'done#pre30'), e('3', 'alerting', 'mv'), e('4', 'alerting', 'gone'), e('5', 'alerting')];
  it('남아 있고 결과 없는 일정·원장에 없는 예약은 다시 울리고, 나머지는 끈다', () => {
    expect(splitAlarmKitSnooze({ ids: ['1', '2', '3', '4', '5'] }, list, records)).toEqual({
      snooze: ['1', '5'], stop: ['2', '3', '4'], stopRecordIds: ['done#pre30', 'mv', 'gone'],
    });
  });
  it('반복 회차는 원래 일정의 결과를 본다', () => {
    expect(splitAlarmKitSnooze({ ids: ['r'] }, [e('r', 'alerting', 'ok@20261212')], records).snooze).toEqual(['r']);
  });
});
