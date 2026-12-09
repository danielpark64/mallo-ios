// 녹음마다 새 임시 파일을 쓰게 되면서(1.2.8 점검 A) 남는 임시 녹음(recording-<UUID>.m4a)을 시작 때 정리한다 — 일정이 가리키는 것·10분 안 된 것은 남긴다
import { staleRecordingTemps, type ScheduleRecord } from '../storage';

const rec = (id: string, uri: string, extra: Partial<ScheduleRecord> = {}): ScheduleRecord => ({
  id, uri, durationSec: 6, transcript: 't', content: 't', scheduleAt: 1, scheduleDisplay: '',
  hasDate: true, hasTime: true, createdAt: 1, ...extra,
});
const NOW = 10_000_000;
const OLD = NOW - 11 * 60_000;
const f = (name: string, mtime: number | null = OLD) => ({ name, uri: `file:///c/ExpoAudio/${name}`, mtime });

test('어느 일정도 가리키지 않는 10분 지난 임시 녹음만 지운다', () => {
  const files = [
    f('recording-AAA-1.m4a'),                 // 지움
    f('recording-BBB-2.m4a', NOW - 60_000),   // 방금 녹음(편집 중일 수 있음) — 남김
    f('recording-CCC-3.m4a'),                 // 저장 실패로 일정이 임시 경로를 가리킴 — 남김
    f('recording-DDD-4.m4a'),                 // 덧붙인 녹음이 가리킴 — 남김
    f('rec_123.m4a'),                         // 임시 녹음 이름이 아님 — 남김
    f('recording-EEE-5.m4a', null),           // 시각 모름 — 남김
  ];
  const records = [
    rec('1', 'file:///c/ExpoAudio/recording-CCC-3.m4a', {
      appends: [{ id: 'a', uri: 'file:///c/ExpoAudio/recording-DDD-4.m4a', durationSec: 1, transcript: '', content: '', createdAt: 1 }],
    }),
  ];
  expect(staleRecordingTemps(files, records, NOW)).toEqual(['file:///c/ExpoAudio/recording-AAA-1.m4a']);
});
