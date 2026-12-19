// ─── iOS 26+ AlarmKit 울리는 중 앱을 열 때 — 울림 상태를 알려 주는 훅 (1.2.9, 고친버그-공통 87 ②) ──────────────
// 울리는 중 앱을 열면 시스템 울림 화면이 사라지고 세이람 안에는 끌 곳이 없을 수 있었다(알람-맨앞.md).
// 앱이 앞에 올 때(시작·복귀)와 앞에 있는 동안 AlarmKit 상태가 바뀔 때(네이티브 이벤트 onAlarmsUpdated) 목록을 읽어
// 지금 울리는 알람(ringing)과 stop()·snooze()를 내준다. 화면(울림 카드)은 이 값을 받아 그리기만 한다.
// 교대알람 1.6.6 useAlarmNotifications(116a5a2·d9a142c)에서 옮김. 폴링·타이머 없음(세이람 규칙 10) — 이벤트와 AppState만.
// Android·iOS 26 미만은 아무것도 하지 않는다(ringing 항상 null).
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import {
  alarmKitActionIncomplete,
  alarmKitAlerting,
  alarmKitCountdownIds,
  alarmKitRingInfo,
  alarmKitSettled,
  splitAlarmKitSnooze,
  withoutRecentlyHandled,
  type AlarmKitEntry,
  type AlarmKitRinging,
} from './alarmKitRinging';
import {
  listAlarmKitOrNull,
  onAlarmKitUpdated,
  resyncAlarmsIfRepeatDue,
  snoozeAlarmKitRinging,
  stopAlarmKitRinging,
} from './notifications';

type Records = Parameters<typeof resyncAlarmsIfRepeatDue>[0];

/** 방금 앱에서 끈·미룬 예약을 다시 띄우지 않는 시간 */
const HANDLED_MS = 3000;

export type { AlarmKitRinging } from './alarmKitRinging';

/**
 * getRecords: 지금 일정 목록(App의 recordsRef.current — 이름 찾기·결과 표시 확인·반복 회차 채우기에 쓴다).
 * 반환: ringing — 지금 울리는 AlarmKit 알람(없으면 null), stop — 끄기, snooze — 5분 후 다시.
 */
export function useAlarmKitRinging(getRecords: () => Records): {
  ringing: AlarmKitRinging | null;
  stop: () => Promise<void>;
  snooze: () => Promise<void>;
} {
  const [ringing, setRinging] = useState<AlarmKitRinging | null>(null);
  const ringingRef = useRef<AlarmKitRinging | null>(null);
  const getRecordsRef = useRef(getRecords);
  getRecordsRef.current = getRecords;
  const handledRef = useRef<{ ids: Set<string>; at: number }>({ ids: new Set(), at: 0 });
  // 울림을 본 뒤 아직 '끝난 뒤 한 번' 처리를 안 했는지 — 앱이 켜진 채 밖(시스템 화면·워치)에서 끄면 복귀가 없어
  // 지난 반복 회차의 다음 회차 채우기(resyncAlarmsIfRepeatDue)가 다음 복귀까지 밀린다. 울림이 모두 끝난 이벤트에서 한 번 돌린다.
  const pendingRef = useRef(false);
  // 그 재동기화가 도는 중인지 — 재동기화도 AlarmKit 이벤트를 내므로 겹쳐 들어오지 않게(재진입 가드)
  const resyncBusyRef = useRef(false);
  const checkRef = useRef<() => Promise<void>>(async () => {});
  // 다시 울림 대기(countdown)였던 것을 본 예약 — 다시 울릴 때 '다시 알림' 띠(앱이 꺼진 채 시스템 화면에서 미룬 것은 모른다)
  const againRef = useRef<Set<string>>(new Set());

  const show = (r: AlarmKitRinging | null) => { ringingRef.current = r; setRinging(r); };

  const runPendingResync = async (entries: AlarmKitEntry[]) => {
    if (resyncBusyRef.current || !pendingRef.current) return;
    if (!alarmKitSettled(entries)) return; // 아직 울리는 중·다시 울림 대기 — 표시는 남겨 둔다
    pendingRef.current = false; // 재동기화보다 먼저 지운다 — 재동기화가 낸 이벤트로 다시 돌지 않게
    resyncBusyRef.current = true;
    try { await resyncAlarmsIfRepeatDue(getRecordsRef.current()); } catch {} finally { resyncBusyRef.current = false; }
  };

  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    let alive = true;
    const check = async () => {
      if (AppState.currentState === 'background') return; // 뒤에 있으면 다음 복귀 때 본다(시작 직후 'unknown'은 본다)
      const list = await listAlarmKitOrNull();
      if (!alive || list === null) return; // 못 읽었으면 지금 상태 그대로
      for (const id of alarmKitCountdownIds(list)) againRef.current.add(id);
      const live = new Set(list.map((x) => x.id));
      for (const id of Array.from(againRef.current)) if (!live.has(id)) againRef.current.delete(id); // 끝난 예약은 잊는다
      if (!alarmKitSettled(list)) pendingRef.current = true;
      else await runPendingResync(list);
      if (!alive) return;
      const alerting = withoutRecentlyHandled(alarmKitAlerting(list), handledRef.current, Date.now(), HANDLED_MS);
      show(alarmKitRingInfo(alerting, getRecordsRef.current(), againRef.current));
    };
    checkRef.current = check;
    check().catch(() => {});
    const off = onAlarmKitUpdated(() => { check().catch(() => {}); });
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') check().catch(() => {}); });
    return () => { alive = false; off(); sub.remove(); checkRef.current = async () => {}; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 요청보다 적게 처리됐으면(실패·일부 실패) 방금 누른 예약을 가리지 않고 목록을 한 번 다시 읽는다 — 아직 울리면 ringing이 다시 선다.
  // 자동으로 다시 끄지 않는다(무한 반복 없음) — 다시 뜬 화면에서 사용자가 다시 누른다.
  const recheckIfIncomplete = async (requested: number, done: number) => {
    if (!alarmKitActionIncomplete(requested, done)) return;
    handledRef.current = { ids: new Set(), at: 0 };
    await checkRef.current().catch(() => {});
  };

  const stop = useCallback(async () => {
    const r = ringingRef.current;
    if (!r) return;
    handledRef.current = { ids: new Set(r.ids), at: Date.now() };
    show(null);
    const done = await stopAlarmKitRinging(r.ids, r.alarmRecordIds);
    await recheckIfIncomplete(r.ids.length, done);
    // 끈 뒤 울림이 모두 끝났으면 반복 회차 채우기를 한 번(이벤트가 먼저 왔으면 이미 끝나 표시가 없다)
    const list = await listAlarmKitOrNull();
    if (list) await runPendingResync(list);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const snooze = useCallback(async () => {
    const r = ringingRef.current;
    if (!r) return;
    handledRef.current = { ids: new Set(r.ids), at: Date.now() };
    show(null);
    const list = (await listAlarmKitOrNull()) ?? [];
    const split = splitAlarmKitSnooze(r, list, getRecordsRef.current());
    for (const id of split.snooze) againRef.current.add(id);
    const done = await snoozeAlarmKitRinging(split);
    await recheckIfIncomplete(r.ids.length, done);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ringing, stop, snooze };
}
