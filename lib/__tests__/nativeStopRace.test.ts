// 1.2.7 고친버그 47: 울리는 중 알림 [알람 끄기]를 +1분 재알림 순간에 누르면 다시 울리던 문제가 되살아나지 않게 네이티브 코드를 정적으로 본다.
//  ① 끈 일정·시각을 기억하고(markStopped) 끈 뒤 늦게 온 울림(슬롯 시각 ≤ 끈 시각)은 버린다(isStaleRing) — 발화 인텐트에 슬롯 시각이 실려야 한다
//  ② 슬롯 사이(50초~60초)에 서비스 알림(7001)을 내렸다 다시 올리면 7001이 알람 알림(7002) 위로 끼어들어 [알람 끄기] 자리가 밀린다 → 붙잡아 둔다(gapEnd)
//  ③ 폰을 쓰는 중(화면 켜짐·잠금 풀림)이면 같은 시리즈의 다음 슬롯은 7002를 같은 시각(when)·setOnlyAlertOnce로 제자리에서 조용히 고친다
//     — 다시 알리거나 워치용 알림을 따로 올리면 One UI가 다시 그리거나 맨 위로 올려 버튼이 밀림(11-30 32 녹화).
//     화면이 꺼졌거나 잠겨 있으면 예전처럼 다시 알린다(워치가 슬롯마다 다시 진동)
//  ④ 미리 알림(id#preN) 뒤 곧 오는 본 알람도 같은 묶음으로 붙잡는다, 슬롯 사이에 일정을 지우면 붙잡은 것을 바로 내린다
const { readFileSync } = require('fs');
const { join, resolve } = require('path');
const DIR = join(resolve('.'), 'modules/mallo-alarm/android/src/main/java/com/danielpark/mallo/alarm');
const svc: string = readFileSync(join(DIR, 'AlarmService.kt'), 'utf8');
const sched: string = readFileSync(join(DIR, 'AlarmScheduling.kt'), 'utf8');
const mod: string = readFileSync(join(DIR, 'MalloAlarmModule.kt'), 'utf8');

test('발화 인텐트에 슬롯 시각이 실린다', () => {
  expect(sched).toMatch(/putExtra\(EXTRA_TRIGGER_AT, e\.triggerAtMs\)/);
});

test('끄기·5분 후는 끈 시각을 남기고, 울림은 끈 뒤 늦게 온 것을 버린다', () => {
  const stopFn = svc.slice(svc.indexOf('private fun stopEverything('));
  expect(stopFn.slice(0, 200)).toMatch(/markStopped\(recordId\)/);
  const ring = svc.slice(svc.indexOf('// ACTION_RING (기본)'), svc.indexOf('startRinging(soundOn, vibOn, recordId, tone)'));
  expect(ring).toMatch(/isStaleRing\(recordId, triggerAt,/);
  // 버리는 경로도 startForeground를 부른다(안 부르면 앱이 죽는다)
  const stale = ring.slice(ring.indexOf('isStaleRing('), ring.indexOf('return START_NOT_STICKY'));
  expect(stale).toMatch(/startForegroundCompat\(/);
});

test('슬롯 사이에 서비스 알림을 붙잡아 두고, 다음 슬롯은 7001·7002를 같은 시각으로 고친다', () => {
  const auto = svc.slice(svc.indexOf('autoStop = Runnable {'), svc.indexOf('}.also { handler.postDelayed(it, RING_MAX_MS) }'));
  expect(auto).toMatch(/gapEnd = Runnable/);
  expect(svc).toMatch(/buildServiceNotification\(recordId, title, body, soundOn, vibOn, tone, whenMs\)/);
});

test('폰을 쓰는 중에만 7002를 조용히 고치고, 화면 꺼짐·잠금이면 다시 알린다(워치 재진동)', () => {
  const alert = svc.slice(svc.indexOf('private fun buildAlertNotification('), svc.indexOf('private fun hasMultipleDisplays('));
  expect(alert).toMatch(/\.setOnlyAlertOnce\(quiet\)/);
  expect(alert).toMatch(/\.setWhen\(whenMs\)/);
  expect(svc).toMatch(/val keepWhen = prevWhen != null && canDrawOverlays\(\) && !locked && isScreenOn\(\)/);
  // 워치용 알림을 따로 올리면 One UI가 맨 위로 올려 7002를 민다 — 다시 넣지 않는다
  expect(svc).not.toMatch(/WATCH_NUDGE|7003/);
  // 같은 일정·같은 글이면 7002를 다시 올리지 않는다(조용한 갱신도 그 순간의 누르기를 버림 — 노트 로그)
  expect(svc).toMatch(/if \(!sameAlert\) \{\s*try \{\s*nm\.notify\(ALERT_ID/);
});

test('미리 알림 뒤 본 알람도 같은 묶음으로 붙잡고, 지우면 바로 내린다', () => {
  const auto = svc.slice(svc.indexOf('autoStop = Runnable {'), svc.indexOf('}.also { handler.postDelayed(it, RING_MAX_MS) }'));
  expect(auto).toMatch(/nextInGroup\(recordId, t\)/);
  const group = svc.slice(svc.indexOf('private fun nextInGroup('), svc.indexOf('private fun recheckGap('));
  expect(group).toMatch(/baseRecordId\(it\.recordId\) == base/);
  const active = svc.slice(svc.indexOf('private fun activeAlert('), svc.indexOf('private fun nextInGroup('));
  expect(active).toMatch(/baseRecordId/);
  const cancel = mod.slice(mod.indexOf('Function("cancelByRecordId")'), mod.indexOf('Function("cancelAll")'));
  expect(cancel.indexOf('AlarmScheduling.cancelByRecordId')).toBeGreaterThan(-1);
  expect(cancel.indexOf('releaseGapIfGone(recordId)')).toBeGreaterThan(cancel.indexOf('AlarmScheduling.cancelByRecordId'));
});
