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
  // 워치용 알림(7003, 1.2.8): 조용한 슬롯에 **새로** 올리면 One UI가 맨 위로 올려 7002를 민다(1.2.7·1.2.8 첫 시도).
  // 시리즈 첫 슬롯에만 7002보다 먼저 올리고, 조용한 슬롯에는 떠 있는 7003을 제자리에서 다시 알리게 갱신만 한다.
  const watchIdx = svc.indexOf('val watchPrev = activeWatch(nm, recordId)');
  const alertIdx = svc.indexOf('nm.notify(ALERT_ID, buildAlertNotification(');
  expect(watchIdx).toBeGreaterThan(0);
  expect(watchIdx).toBeLessThan(alertIdx); // 7003을 7002보다 먼저
  expect(svc).toMatch(/if \(watchPrev == null && prev == null\) \{/); // 새로 올리는 것은 시리즈 첫 슬롯뿐
  expect(svc).toMatch(/\} else if \(watchPrev != null\) \{\s*(\/\/[^\n]*\n\s*)*try \{ nm\.notify\(WATCH_ID, buildWatchPing\([^\n]*watchPrev\.`when`,/); // 조용한 슬롯은 같은 when으로 갱신
  const ping = svc.slice(svc.indexOf('private fun buildWatchPing('), svc.indexOf('private fun buildAlertNotification('));
  expect(ping).not.toMatch(/setDeleteIntent/); // 7003을 닫아도 끄기가 아니다(7002가 남아 있음)
  expect(svc).toMatch(/cancel\(WATCH_ID\)/); // 끄기·시리즈 끝에 정리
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

// 1.2.8 워치용 7003 점검 지적 반영(12-09): 첫 슬롯은 폰에만·무진동, 글 바꾸기, 묶음 기준 정리, 누르면 앱
// (setSilent는 쓰지 않는다 — 32·노트에서 7003이 7002 바로 옆으로 올라와 7002가 접혔다)
test('워치용 7003: 첫 슬롯은 무진동 채널·폰에만, 조용한 슬롯에서 워치로 보내며 다시 알리고, 없으면 새로 안 올린다', () => {
  const ring = svc.slice(svc.indexOf('val watchPrev = activeWatch(nm, recordId)'), svc.indexOf('if (!sameAlert) {'));
  expect(ring).toMatch(/if \(watchPrev == null && prev == null\) \{\s*try \{ nm\.notify\(WATCH_ID, buildWatchPing\([^)]*now - 1, CHANNEL_WATCH, localOnly = true, alert = true\)\)/);
  const quiet = ring.slice(ring.indexOf('} else if (watchPrev != null) {'));
  expect(quiet).toMatch(/watchPrev\.`when`, CHANNEL_WATCH, localOnly = false, alert = true\)/);
  expect(ring.match(/nm\.notify\(WATCH_ID/g)?.length).toBe(4);
  expect(ring.match(/now - 1/g)?.length).toBe(1);
  expect(svc).not.toMatch(/\.setSilent\(/);
});

test('워치용 7003: 미리 알림 → 본 알람이면 글·일정 id만 바꾸고 다시 알리지 않는다', () => {
  const ring = svc.slice(svc.indexOf('val watchPrev = activeWatch(nm, recordId)'), svc.indexOf('if (!sameAlert) {'));
  expect(ring).toMatch(/\} else if \(watchPrev != null && !sameWatch\(watchPrev, recordId, title, body\)\) \{/);
  expect(ring).toMatch(/!sameWatch\(watchPrev, recordId, title, body\)\) \{\s*(\/\/[^\n]*\n\s*)*try \{ nm\.notify\(WATCH_ID, buildWatchPing\([^\n]*watchPrev\.`when`, CHANNEL_WATCH, localOnly = true, alert = false\)/);
  const same = svc.slice(svc.indexOf('private fun sameWatch('), svc.indexOf('private fun nextInGroup('));
  expect(same).toMatch(/EXTRA_RECORD_ID\) == recordId/);
  expect(same).toMatch(/EXTRA_TITLE\)\?\.toString\(\) == title/);
  expect(same).toMatch(/EXTRA_TEXT\)\?\.toString\(\) == body/);
});

test('워치용 7003: 누르면 7002와 같은 앱 열기, 알람 분류, 폰에만·다시 알림 인자', () => {
  const ping = svc.slice(svc.indexOf('private fun buildWatchPing('), svc.indexOf('private fun buildAlertNotification('));
  expect(ping).toMatch(/channel: String, localOnly: Boolean, alert: Boolean/);
  expect(ping).toMatch(/\.setLocalOnly\(localOnly\)/);
  expect(ping).toMatch(/\.setOnlyAlertOnce\(!alert\)/);
  expect(ping).toMatch(/openAppPi\(recordId\)\?\.let \{ setContentIntent\(it\) \}/);
  // 방해 금지 '알람만 허용'에서도 막히지 않게(12-09 32: 분류 없으면 mIntercept=true)
  expect(ping).toMatch(/\.setCategory\(NotificationCompat\.CATEGORY_ALARM\)/);
  const alert = svc.slice(svc.indexOf('private fun buildAlertNotification('), svc.indexOf('private fun hasMultipleDisplays('));
  expect(alert).toMatch(/val openPi = openAppPi\(recordId\)/);
});

test('워치용 7003 정리: 끄기·시리즈 끝·붙잡기 끝, 앱에서 끄면 묶음 기준(울리는 슬롯 것은 남김)', () => {
  const stopFn = svc.slice(svc.indexOf('private fun stopEverything('), svc.indexOf('private fun scheduleSnooze('));
  expect(stopFn).toMatch(/cancel\(WATCH_ID\)/);
  const auto = svc.slice(svc.indexOf('autoStop = Runnable {'), svc.indexOf('}.also { handler.postDelayed(it, RING_MAX_MS) }'));
  expect(auto).toMatch(/if \(next == null\) try \{[^\n]*cancel\(WATCH_ID\)/);
  const gap = auto.slice(auto.indexOf('gapEnd = Runnable {'));
  expect(gap).toMatch(/cancel\(WATCH_ID\)/);
  const clear = svc.slice(svc.indexOf('fun clearStaleAlert('), svc.indexOf('fun stop(context: Context'));
  expect(clear).toMatch(/watchRid != null && watchRid != ringing && AlarmScheduling\.clearsNotif\(recordId, watchRid\)\) nm\.cancel\(WATCH_ID\)/);
});

// 1.2.8 커밋 전 점검 반영(12-09)
// C: 앱에서 끄기 — 일정 전체(id)면 7002·7003 모두 묶음 기준(반복 회차 id@날짜 포함), 미리 알림(id#preN)이면 정확히 그 id만
test('점검 C: clearStaleAlert는 7002도 묶음 기준으로 지우고, 미리 알림 id면 정확히 같은 것만 지운다', () => {
  const fn = sched.slice(sched.indexOf('fun clearsNotif('));
  expect(fn).toMatch(/if \(cancelId\.contains\('#'\)\) notifRid == cancelId else coversRecord\(cancelId, baseRecordId\(notifRid\)\)/);
  const clear = svc.slice(svc.indexOf('fun clearStaleAlert('), svc.indexOf('fun stop(context: Context'));
  // 7002: 정확히 같은 id(예전과 같음) 또는 울리는 슬롯이 아닌 묶음
  expect(clear).toMatch(/alertRid == recordId \|\| \(alertRid != ringing && AlarmScheduling\.clearsNotif\(recordId, alertRid\)\)\)\) nm\.cancel\(ALERT_ID\)/);
  expect(clear).not.toMatch(/AlarmScheduling\.coversRecord\(/); // 미리 알림 id로 본 알람 알림을 지우던 경로가 되살아나지 않게
});

// D: 폰 사용 중 조용한 슬롯의 7003은 무진동 채널 — 진동 채널은 "방금 방해한 알림"으로 맨 위에 올라 7002를 민다(노트 Android 12)
test('점검 D: 7003은 어느 슬롯에서도 진동 채널을 쓰지 않는다', () => {
  const ring = svc.slice(svc.indexOf('val watchPrev = activeWatch(nm, recordId)'), svc.indexOf('if (!sameAlert) {'));
  expect(ring).not.toMatch(/CHANNEL_WATCH_VIB/);
  expect(ring).not.toMatch(/watchPrev\.channelId/);
});

// E: 폰 사용 중 슬롯에서 워치로 보낸 7003이 남은 채 다음 슬롯이 화면 꺼짐·잠금(7002가 새로 알림)이면 7003을 워치에서 거둔다
test('점검 E: 7002가 새로 알리는 슬롯에서 워치로 간 7003은 지우고 폰에만 같은 자리로 다시 둔다(7002보다 먼저)', () => {
  const ring = svc.slice(svc.indexOf('val watchPrev = activeWatch(nm, recordId)'), svc.indexOf('if (!sameAlert) {'));
  const fresh = ring.slice(0, ring.indexOf('} else if (watchPrev != null) {'));
  expect(fresh).toMatch(/\} else if \(watchPrev != null && \(watchPrev\.flags and Notification\.FLAG_LOCAL_ONLY\) == 0\) \{\s*(\/\/[^\n]*\n\s*)*try \{ nm\.cancel\(WATCH_ID\) \}[^\n]*\n\s*try \{ nm\.notify\(WATCH_ID, buildWatchPing\([^\n]*watchPrev\.`when`, CHANNEL_WATCH, localOnly = true, alert = false\)/);
  // 워치로 보내는(localOnly = false) 것은 폰 사용 중 조용한 슬롯 하나뿐
  expect(ring.match(/localOnly = false/g)?.length).toBe(1);
});
