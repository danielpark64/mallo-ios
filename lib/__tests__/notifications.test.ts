// 알람 예약/취소/Android 채널 — expo-notifications를 목으로 대체
import { Platform } from 'react-native';

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => null),
  setNotificationCategoryAsync: jest.fn(async () => null),
  scheduleNotificationAsync: jest.fn(async ({ identifier }: { identifier: string }) => identifier),
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
  getPresentedNotificationsAsync: jest.fn(async () => []),
  dismissNotificationAsync: jest.fn(async () => {}),
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  SchedulableTriggerInputTypes: { DATE: 'date' },
  AndroidImportance: { MAX: 7 },
  AndroidNotificationVisibility: { PUBLIC: 1 },
  AndroidAudioUsage: { ALARM: 4 },
}));

import * as Notifications from 'expo-notifications';
import {
  cancelAlarmByRecordId,
  registerAndroidChannels,
  registerNotificationCategories,
  resyncAlarms,
  scheduleAlarm,
} from '../notifications';

const mocked = Notifications as jest.Mocked<typeof Notifications>;
const future = (min: number) => new Date(Date.now() + min * 60_000);

beforeEach(() => jest.clearAllMocks());

describe('registerNotificationCategories — 알림 버튼(1.2.5 A안)', () => {
  const opts = () => {
    const actions = (mocked.setNotificationCategoryAsync.mock.calls[0] as any)[1] as any[];
    return Object.fromEntries(actions.map((a) => [a.identifier, a.options.opensAppToForeground]));
  };
  test('iOS: [알람 끄기]는 백그라운드(잠금 해제 없이), [5분 후 다시]는 앱을 연다, 닫기 이벤트 유지', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    await registerNotificationCategories();
    expect(opts()).toEqual({ stop: false, snooze: true });
    expect((mocked.setNotificationCategoryAsync.mock.calls[0] as any)[2]).toEqual({ customDismissAction: true });
  });
  test('Android: 두 버튼 모두 앱을 연다(보조 경로)', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await registerNotificationCategories();
    expect(opts()).toEqual({ stop: true, snooze: true });
  });
});

describe('registerAndroidChannels', () => {
  test('iOS에서는 채널을 만들지 않는다', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    await registerAndroidChannels();
    expect(mocked.setNotificationChannelAsync).not.toHaveBeenCalled();
  });

  test('Android에서는 모드별 채널 3개: 소리+진동 / 소리 / 진동', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await registerAndroidChannels();
    const calls = mocked.setNotificationChannelAsync.mock.calls;
    expect(calls.map((c) => c[0])).toEqual(['alarm_both', 'alarm_sound', 'alarm_vibe']);
    const byId = Object.fromEntries(calls.map((c) => [c[0], c[1]]));
    expect(byId.alarm_both).toMatchObject({ sound: 'alarm_long.wav', enableVibrate: true, importance: 7 });
    expect(byId.alarm_sound).toMatchObject({ sound: 'alarm_long.wav', enableVibrate: false });
    expect(byId.alarm_vibe).toMatchObject({ sound: null, enableVibrate: true });
  });
});

describe('scheduleAlarm', () => {
  test('이미 지난 시각이면 예약하지 않고 빈 배열', async () => {
    const ids = await scheduleAlarm('r1', '회의', new Date(Date.now() - 1000));
    expect(ids).toEqual([]);
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  test('메인 + 1분 + 2분 슬롯 3개를 결정적 식별자로 예약한다', async () => {
    const at = future(10);
    const ids = await scheduleAlarm('r1', '회의', at, 'both');
    expect(ids).toEqual(['mallo_r1_0', 'mallo_r1_1', 'mallo_r1_2']);
    const dates = mocked.scheduleNotificationAsync.mock.calls.map(
      (c) => (c[0].trigger as any).date.getTime() - at.getTime()
    );
    expect(dates).toEqual([0, 60_000, 120_000]);
  });

  test('모드에 따라 소리 유무와 Android 채널이 달라진다', async () => {
    await scheduleAlarm('r1', '회의', future(10), 'vibe');
    const vibe = mocked.scheduleNotificationAsync.mock.calls[0][0];
    expect(vibe.content.sound).toBeUndefined();
    expect((vibe.trigger as any).channelId).toBe('alarm_vibe');

    jest.clearAllMocks();
    await scheduleAlarm('r1', '회의', future(10), 'sound');
    const sound = mocked.scheduleNotificationAsync.mock.calls[0][0];
    expect(sound.content.sound).toBe('alarm_long.wav');
    expect((sound.trigger as any).channelId).toBe('alarm_sound');
  });
});

describe('cancelAlarmByRecordId', () => {
  test('해당 recordId의 예약만 취소한다', async () => {
    mocked.getAllScheduledNotificationsAsync.mockResolvedValueOnce([
      { identifier: 'mallo_a_0', content: { data: { recordId: 'a' } } },
      { identifier: 'mallo_a_1', content: { data: { recordId: 'a' } } },
      { identifier: 'mallo_b_0', content: { data: { recordId: 'b' } } },
    ] as any);
    await cancelAlarmByRecordId('a');
    const cancelled = mocked.cancelScheduledNotificationAsync.mock.calls.map((c) => c[0]);
    expect(cancelled.sort()).toEqual(['mallo_a_0', 'mallo_a_1']);
  });

  test('끈 일정의 이미 뜬 알림도 알림 줄에서 지운다(다른 일정 알림은 그대로)', async () => {
    mocked.getPresentedNotificationsAsync.mockResolvedValueOnce([
      { request: { identifier: 'mallo_a_0', content: { data: { recordId: 'a' } } } },
      { request: { identifier: 'mallo_b_0', content: { data: { recordId: 'b' } } } },
      { request: { identifier: 'other', content: { data: {} } } },
    ] as any);
    await cancelAlarmByRecordId('a');
    expect(mocked.dismissNotificationAsync.mock.calls.map((c) => c[0])).toEqual(['mallo_a_0']);
  });
});

describe('resyncAlarms', () => {
  const base = { transcript: '', hasTime: true as const };
  test('전부 취소 후, 시간 있는 미래 일정만 가까운 순으로 재등록', async () => {
    const now = Date.now();
    await resyncAlarms([
      { id: 'late', content: 'c', scheduleAt: now + 3_600_000, ...base },
      { id: 'past', content: 'c', scheduleAt: now - 1000, ...base },
      { id: 'nodate', content: 'c', scheduleAt: null, ...base },
      { id: 'notime', content: 'c', scheduleAt: now + 60_000, transcript: '', hasTime: false },
      { id: 'soon', content: 'c', scheduleAt: now + 600_000, ...base },
    ]);
    expect(mocked.cancelAllScheduledNotificationsAsync).not.toHaveBeenCalled(); // 읽은 목록만 하나씩 지운다(1.2.4)
    const ids = mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0].identifier);
    expect(ids).toEqual(['mallo_soon_0', 'mallo_soon_1', 'mallo_soon_2', 'mallo_late_0', 'mallo_late_1', 'mallo_late_2']);
  });

  test('iOS 64개 제한: 예산 60개 → 최대 20건까지만 등록', async () => {
    const now = Date.now();
    const many = Array.from({ length: 30 }, (_, i) => ({
      id: `r${i}`, content: 'c', scheduleAt: now + (i + 1) * 60_000, ...base,
    }));
    await resyncAlarms(many);
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledTimes(60);
  });
});

describe('resyncAlarms — 반복 일정(다음 몇 번만 미리 걸기)', () => {
  const base = { transcript: '', hasTime: true as const };
  const day = 86_400_000;
  test('매주 반복은 다음 회차 3개를 회차 id로 건다(기준 일정 id로는 걸지 않는다)', async () => {
    const now = Date.now();
    await resyncAlarms([{ id: 'w', content: '학원', scheduleAt: now + 60 * 60_000, repeat: { kind: 'weekly' }, ...base }]);
    const ids = mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0].identifier as string);
    const mains = ids.filter((i) => i.endsWith('_0'));
    expect(mains.length).toBe(3);
    expect(mains.every((i) => /^mallo_w@\d{8}_0$/.test(i))).toBe(true);
    expect(ids).not.toContain('mallo_w_0');
    const data = mocked.scheduleNotificationAsync.mock.calls.map((c) => (c[0].content.data as any).recordId);
    expect(new Set(data).size).toBe(3); // 회차마다 다른 recordId
  });
  test('건너뛴 회차는 걸지 않는다', async () => {
    const now = Date.now();
    const first = new Date(now + 60 * 60_000);
    const skip = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}-${String(first.getDate()).padStart(2, '0')}`;
    await resyncAlarms([{ id: 'w', content: '학원', scheduleAt: first.getTime(), repeat: { kind: 'weekly' }, repeatSkips: [skip], ...base }]);
    const ids = mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0].identifier as string);
    expect(ids.some((i) => i.includes(`@${skip.replace(/-/g, '')}_`))).toBe(false);
    expect(ids.filter((i) => i.endsWith('_0')).length).toBe(3);
  });
  test('지운 반복(목록에 없음)의 예약된 회차 알림은 지운다', async () => {
    mocked.getAllScheduledNotificationsAsync.mockResolvedValueOnce([
      { identifier: 'mallo_w@20991231_0', content: { data: { recordId: 'w@20991231', slotOffset: 0 } } } as any,
    ]);
    await resyncAlarms([]);
    expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledWith('mallo_w@20991231_0');
  });
  test('방금 울린 회차의 [5분 후 다시]는 남기고, 건너뛴 회차의 스누즈는 지운다', async () => {
    const now = Date.now();
    const rang = new Date(now - 10 * 60_000);
    const key = `${rang.getFullYear()}${String(rang.getMonth() + 1).padStart(2, '0')}${String(rang.getDate()).padStart(2, '0')}`;
    const dash = `${key.slice(0, 4)}-${key.slice(4, 6)}-${key.slice(6)}`;
    const snz = { identifier: `mallo_w@${key}_0`, content: { data: { recordId: `w@${key}`, slotOffset: 0, snooze: true } } } as any;
    mocked.getAllScheduledNotificationsAsync.mockResolvedValueOnce([snz]);
    await resyncAlarms([{ id: 'w', content: '학원', scheduleAt: rang.getTime(), repeat: { kind: 'weekly' }, ...base }]);
    expect(mocked.cancelScheduledNotificationAsync).not.toHaveBeenCalledWith(snz.identifier);
    jest.clearAllMocks();
    mocked.getAllScheduledNotificationsAsync.mockResolvedValueOnce([snz]);
    await resyncAlarms([{ id: 'w', content: '학원', scheduleAt: rang.getTime(), repeat: { kind: 'weekly' }, repeatSkips: [dash], ...base }]);
    expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledWith(snz.identifier);
  });
  test('[네]로 9시를 넣은 반복(hasTime true)은 기존 경로 그대로 회차 알람이 걸리고, 시간 없는 반복은 걸리지 않는다', async () => {
    const d = new Date(Date.now() + 2 * 86_400_000);
    const nine = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9).getTime();
    await resyncAlarms([{ id: 'b', content: '생일', transcript: '', scheduleAt: nine, hasTime: true, repeat: { kind: 'monthly' } }]);
    const mains = mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0].identifier as string).filter((i) => i.endsWith('_0'));
    expect(mains.length).toBe(2);
    jest.clearAllMocks();
    await resyncAlarms([{ id: 'b', content: '생일', transcript: '', scheduleAt: new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), hasTime: false, repeat: { kind: 'monthly' } }]);
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
  });
  test('iOS 64개 예산: 한 번짜리 일정이 반복의 미리 걸어 둔 회차에 밀려나지 않는다', async () => {
    const now = Date.now();
    // 매주 반복 10개(가까움) + 한 번짜리 10개(조금 먼 날) — 다음 회차만 해도 10×3, 한 번짜리 10×3 = 60
    const weekly = Array.from({ length: 10 }, (_, i) => ({ id: `w${i}`, content: 'c', scheduleAt: now + (i + 1) * 60_000, repeat: { kind: 'weekly' as const }, ...base }));
    const ones = Array.from({ length: 10 }, (_, i) => ({ id: `o${i}`, content: 'c', scheduleAt: now + 2 * day + i * 60_000, ...base }));
    await resyncAlarms([...weekly, ...ones]);
    const ids = mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0].identifier as string);
    expect(ids.length).toBe(60);
    for (let i = 0; i < 10; i++) expect(ids).toContain(`mallo_o${i}_0`);
    // 반복은 바로 다음 회차만 들어가고, 미리 걸어 둘 그다음 회차(7일 뒤)는 예산이 없어 빠진다
    expect(ids.filter((i) => i.startsWith('mallo_w') && i.endsWith('_0')).length).toBe(10);
  });
  test('예산이 남으면 반복의 그다음 회차까지 채운다', async () => {
    const now = Date.now();
    await resyncAlarms([
      { id: 'm', content: '월세', scheduleAt: now + 60_000, repeat: { kind: 'monthly' }, ...base },
      { id: 'o', content: 'c', scheduleAt: now + 120_000, ...base },
    ]);
    const mains = mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0].identifier as string).filter((i) => i.endsWith('_0'));
    expect(mains.length).toBe(3); // 월세 2회차 + 한 번짜리
    expect(mains[1]).toBe('mallo_o_0'); // 순서: 월세 다음 회차 → 한 번짜리 → 월세 그다음 회차
  });
});

describe('scheduleAlarm — 미리 알림', () => {
  test('30분 전·1시간 전은 각각 한 번, 정각 3슬롯과 별도 식별자(recordId#preN)로 예약된다', async () => {
    const at = future(120);
    const ids = await scheduleAlarm('r1', '치과', at, 'both', { remindBefore: [30, 60] });
    expect(ids).toEqual(['mallo_r1_pre30', 'mallo_r1_pre60', 'mallo_r1_0', 'mallo_r1_1', 'mallo_r1_2']);
    const calls = mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0]);
    expect((calls[0].trigger as any).date.getTime()).toBe(at.getTime() - 30 * 60_000);
    expect(calls[0].content.body).toBe('30분 뒤 · 치과');
    expect(calls[0].content.data).toEqual({ recordId: 'r1#pre30', baseRecordId: 'r1', pre: 30 });
    expect(calls[1].content.body).toBe('1시간 뒤 · 치과');
    expect(calls[2].content.data).toEqual({ recordId: 'r1', slotOffset: 0 });
  });
  test('이미 지난 미리 알림은 건너뛰고, 정각 알림을 끄면 미리 알림만 건다', async () => {
    const ids = await scheduleAlarm('r1', '치과', future(20), 'both', { remindBefore: [10, 30], exactAlarm: false });
    expect(ids).toEqual(['mallo_r1_pre10']);
  });
  test('single: 정각 슬롯 1개만(스누즈용)', async () => {
    const ids = await scheduleAlarm('r1#pre30', '30분 뒤 · 치과', future(5), 'both', { single: true });
    expect(ids).toEqual(['mallo_r1#pre30_0']);
  });
  test('resyncAlarms는 일정의 미리 알림·정각 설정을 그대로 다시 건다', async () => {
    await resyncAlarms([{ id: 'a', content: '치과', transcript: '', scheduleAt: future(120).getTime(), hasTime: true, remindBefore: [30], exactAlarm: false }]);
    const ids = mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0].identifier);
    expect(ids).toEqual(['mallo_a_pre30']);
  });
});
