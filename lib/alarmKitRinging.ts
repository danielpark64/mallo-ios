// ─── iOS 26+ AlarmKit 울리는 중 앱을 열 때 — 순수 판정 (1.2.9, 고친버그-공통 87 ②) ─────────────────────────
// 울리는 중 앱을 열면 시스템 울림 화면(배너·전체 화면)이 사라지고, 세이람 안에는 AlarmKit 울림을 끄는 곳이 없었다.
// 교대알람 1.6.6(116a5a2·d9a142c snoozeCheck.ts alarmKitAlerting·alarmKitRingState·alarmKitActionIncomplete·alarmKitSettled)을
// 세이람 구조(일정 records, AlarmKit 원장의 recordId)에 맞게 옮겼다.
// React Native·네이티브 import 금지 — jest(lib/__tests__/alarmKitRinging.test.ts)가 그대로 돈다.
// 훅은 lib/useAlarmKitRinging.ts, 네이티브 호출은 lib/notifications.ts(진입점)만 거친다.
import { recordIdOfAlarm } from './repeat';
import { parsePreRecordId } from './reminders';
import { silencedByOutcome } from './snoozeKeep';

/** AlarmKit 목록 한 줄(lib/alarmkit.ts listAlarmKit). state: scheduled·alerting·countdown·paused. when: 울릴 시각(ms) */
export type AlarmKitEntry = { id: string; key?: string; recordId?: string; state: string; when?: number | null; snz?: boolean };

/** 울림 판정에 쓰는 일정 필드만 */
export type RingRecord = { id: string; content?: string; transcript?: string; outcome?: { kind: string } };

/** 지금 울리는 AlarmKit 알람 — 화면(울림 카드)이 받는 값 */
export type AlarmKitRinging = {
  /** 끌 AlarmKit 예약 UUID 전부(겹쳐 울리면 한 번에 끈다) */
  ids: string[];
  /** 그 예약들의 알람 recordId("id", "id#pre30", "id@20270305") — 끈 뒤 남은 슬롯 정리용 */
  alarmRecordIds: string[];
  /** 첫 알람의 알람 recordId("id#pre30" 등) — 원장에 없으면 null */
  alarmRecordId: string | null;
  /** 첫 알람의 원래 일정 id(상세 열기 등) — 원장에 없으면 null */
  recordId: string | null;
  /** 이름(겹치면 " · "로 묶음). 일정을 못 찾으면 빈 글자 — 화면이 '세이람' 등으로 채운다 */
  title: string;
  /** 첫 알람이 울린 시각(ms). 모르면 null */
  at: number | null;
  /** 첫 알람이 미리 알림이면 몇 분 전인지, 정각이면 null */
  preMinutes: number | null;
  /** 첫 알람이 [5분 후 다시] 뒤 다시 울리는 것인지(카드의 '다시 알림' 띠) */
  again: boolean;
};

/** 지금 울리는 중(alerting)인 예약 */
export function alarmKitAlerting(entries: AlarmKitEntry[]): AlarmKitEntry[] {
  return entries.filter((e) => e.state === 'alerting' && !!e.id);
}

/** 울림이 모두 끝났는지 — 울리는 중·다시 울림 대기(countdown)·일시정지가 하나도 없으면 true */
export function alarmKitSettled(entries: AlarmKitEntry[]): boolean {
  return entries.every((e) => e.state === 'scheduled');
}

/** 앱 안 [끄기]·[5분 후 다시]가 요청보다 적게 처리됐는지(실패·일부 실패·개수를 못 받음) — 그러면 목록을 다시 읽어 아직 울리면 다시 알린다 */
export function alarmKitActionIncomplete(requested: number, done: number | null | undefined): boolean {
  if (requested <= 0) return false;
  return typeof done !== 'number' || done < requested;
}

/** 방금 앱에서 끈·미룬 예약은 잠깐(ms) 빼고 본다 — 버튼을 누르는 순간 이미 읽던 목록이 울림을 되살리지 않게 */
export function withoutRecentlyHandled(
  alerting: AlarmKitEntry[],
  handled: { ids: ReadonlySet<string> | string[]; at: number },
  now: number,
  ms: number
): AlarmKitEntry[] {
  if (now - handled.at >= ms) return alerting;
  const ids = handled.ids instanceof Set ? handled.ids : new Set(handled.ids as string[]);
  return alerting.filter((e) => !ids.has(e.id));
}

/** 울리는 예약 → 화면에 넘길 값. 울리는 것이 없으면 null. 지운 일정(원장에 없거나 목록에 없음)도 ids에는 넣는다(울리면 끌 수 있어야 한다) */
/** againIds: 다시 울림 대기(countdown)였던 것을 본 예약 — 훅이 기억한다. JS 스누즈 슬롯(snz)도 다시 알림으로 본다 */
export function alarmKitRingInfo(alerting: AlarmKitEntry[], records: RingRecord[], againIds: ReadonlySet<string> = new Set()): AlarmKitRinging | null {
  if (!alerting.length) return null;
  const byId = new Map(records.map((r) => [r.id, r] as const));
  const nameOf = (e: AlarmKitEntry): string => {
    if (!e.recordId) return '';
    const r = byId.get(recordIdOfAlarm(e.recordId));
    return (r?.content || r?.transcript || '').trim();
  };
  const names = Array.from(new Set(alerting.map(nameOf).filter(Boolean)));
  // 첫 알람: 일정을 찾은 것 먼저(이름·상세 열기가 맞게), 없으면 목록 첫 줄
  const first = alerting.find((e) => !!nameOf(e)) ?? alerting[0];
  const pre = first.recordId ? parsePreRecordId(first.recordId) : null;
  return {
    ids: alerting.map((e) => e.id),
    alarmRecordIds: Array.from(new Set(alerting.map((e) => e.recordId).filter((x): x is string => !!x))),
    alarmRecordId: first.recordId || null,
    recordId: first.recordId ? recordIdOfAlarm(first.recordId) : null,
    title: names.join(' · '),
    at: typeof first.when === 'number' && first.when > 0 ? first.when : null,
    preMinutes: pre ? pre.minutes : null,
    again: !!first.snz || againIds.has(first.id),
  };
}

/**
 * [5분 후 다시]를 눌렀을 때 예약마다 다시 울릴지(snooze) 그냥 끌지(stop) 나눈다 — 알림의 "5분 후 다시"(App.tsx handleResponse)와 같은 기준:
 * 지운 일정·결과를 표시한 일정(못 했어요·덜 했어요·바뀌었어요·미룸)은 다시 울리지 않는다(1.2.4 버그 30). 원장에 recordId가 없으면 일정을 몰라 다시 울린다.
 */
export function splitAlarmKitSnooze(
  ringing: Pick<AlarmKitRinging, 'ids'>,
  entries: AlarmKitEntry[],
  records: RingRecord[]
): { snooze: string[]; stop: string[]; stopRecordIds: string[] } {
  const byUuid = new Map(entries.map((e) => [e.id, e] as const));
  const byId = new Map(records.map((r) => [r.id, r] as const));
  const snooze: string[] = [];
  const stop: string[] = [];
  const stopRecordIds = new Set<string>();
  for (const id of ringing.ids) {
    const rid = byUuid.get(id)?.recordId;
    if (!rid) { snooze.push(id); continue; }
    const r = byId.get(recordIdOfAlarm(rid));
    if (!r || silencedByOutcome(r)) { stop.push(id); stopRecordIds.add(rid); }
    else snooze.push(id);
  }
  return { snooze, stop, stopRecordIds: Array.from(stopRecordIds) };
}

/** 다시 울림 대기(countdown)인 예약 id — 훅이 기억해 두었다가 다시 울릴 때 '다시 알림' 띠를 붙인다 */
export function alarmKitCountdownIds(entries: AlarmKitEntry[]): string[] {
  return entries.filter((e) => e.state === 'countdown' && !!e.id).map((e) => e.id);
}
