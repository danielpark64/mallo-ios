// ─── 일정 영구 저장 (expo-file-system JSON) ──────────────────────────────────
import { Directory, File, Paths } from 'expo-file-system';
import { CLIP_FILE_RE, clipRefsInUse, orphanClipNames } from './attachments';
import type { Repeat } from './repeat';

export type TranscriptSegment = {
  segment: string;          // 세그먼트(단어/구절) 텍스트
  startTimeMillis: number;  // 녹음 시작 기준 시작 시각(ms)
  endTimeMillis: number;    // 녹음 시작 기준 끝 시각(ms)
};

/**
 * "추가" 항목 — 카드의 "＋ 추가"로 붙는 독립된 엔트리.
 * 메인 메모의 부속 메모가 아니라 자기 녹음·전사·구간재생을 가진 별개 엔트리이며,
 * 메인과 한 일정 아래 함께 표시·내보내기 된다.
 */
export type AppendEntry = {
  id: string;
  uri: string;            // 녹음 파일 경로 (텍스트로만 추가한 경우 빈 문자열)
  durationSec: number;
  transcript: string;     // STT 원문
  content: string;        // 추가 내용
  segments?: TranscriptSegment[]; // 단어별 타임스탬프 (구간재생용, 미지원 기기는 undefined)
  createdAt: number;
};

export type ScheduleRecord = {
  id: string;
  uri: string;            // 녹음 파일 경로
  durationSec: number;
  transcript: string;     // STT 원문
  content: string;        // 날짜·시간 제거한 할 일 내용
  scheduleAt: number | null; // 일정 시각(epoch ms). 시간 미정이면 날짜 0시
  scheduleDisplay: string;   // "6월 7일 (토) 오후 3:00"
  endAt?: number;           // 기간 일정의 끝나는 날(그날 0시, epoch ms). 하루짜리는 없음 — 알람은 시작(scheduleAt)에만
  hasDate: boolean;
  hasTime: boolean;
  notifIds?: string[];    // expo-notifications 식별자 배열 (main + +1분 + +2분 슬롯)
  alarmMode?: 'both' | 'sound' | 'vibe'; // 알람 방식
  remindBefore?: number[];  // 미리 알림(분): 10·30·60·1440(하루 전). 저장 시점에 확정(기본값은 설정에서)
  exactAlarm?: boolean;     // 정각 알람(+1·+2분 재알림) 여부. undefined = 켬
  alarmSound?: string;      // 이 일정만 따로 고른 알람 소리(lib/alarmSounds.ts SoundId). 없으면 설정의 기본 소리를 따른다
  segments?: TranscriptSegment[]; // 단어별 타임스탬프 (구간재생용, 미지원 기기는 undefined)
  appends?: AppendEntry[]; // "＋ 추가"로 붙은 독립 엔트리들
  // [VOICE_ALARM] 보류된 기능 (lib/voiceAlarm.ts 스위치로 꺼짐)
  voiceAlarm?: boolean;   // 알람 소리를 이 일정만 따로 정함: true=내 목소리, false=기본 알람음, 없음=설정을 따름 (lib/voiceAlarm.ts)
  needsDate?: boolean;    // 날짜·시간 없이 녹음돼 오늘(시간 미정)로 임시 저장됨 → 사용자가 정하면 해제
  outcome?: ScheduleOutcome; // 지난 일정의 결과. 없으면 한 것으로 본다 (lib/outcome.ts)
  carriedFrom?: string;   // 바뀌었어요·덜 했어요로 다시 잡은 일정이면 원래 일정 id
  attachments?: Attachment[]; // 붙인 사진·파일 — 원본은 복사하지 않고 위치만 (lib/attachments.ts)
  received?: ReceivedInfo; // 다른 사람이 "일정 보내기"로 보낸 일정이면 보낸 사람 표시 (lib/sendSchedule.ts)
  repeat?: Repeat;        // 반복(매년·매월·매주). 기준 날짜·시간은 scheduleAt(첫 회차). 없으면 한 번짜리 (lib/repeat.ts)
  repeatSkips?: string[]; // 반복 일정에서 "이번만 건너뛰기"한 회차(YYYY-MM-DD)
  createdAt: number;      // 생성 시각(epoch ms)
};

/** 받은 일정 표시 — 같은 일정을 다시 받았을 때(같은 id) 더 새 것(t)인지 본다 */
export type ReceivedInfo = {
  /** 보낸 쪽 일정 id */
  id: string;
  /** 보낸 쪽이 링크를 만든 시각(ms) */
  t: number;
  /** 보낸 사람 이름(적었을 때만) */
  from?: string;
  /** 받은 시각(ms) */
  at: number;
};

/**
 * 일정에 붙인 사진·파일·메모·링크 하나.
 * 사진·파일은 원본이 사진 앱·파일 앱에 그대로 있고 여기에는 위치만 둔다(저장 공간을 쓰지 않는다).
 * 붙여넣은 이미지는 원본이 없어(클립보드는 곧 사라진다) 줄인 JPEG 한 장만 mallo 폴더에 둔다("app:<파일 이름>").
 * 메모(text)·링크(link)는 글 자체를 text에 담는다. 옛 데이터에는 text가 없고 kind는 photo·file뿐 — 그대로 읽힌다.
 */
export type Attachment = {
  /** Android content:// · iOS "ph:<사진 id>" / "bm:<북마크>" · 붙여넣은 이미지 "app:clip_….jpg" · 메모·링크 "txt:<id>" */
  ref: string;
  kind: 'photo' | 'file' | 'text' | 'link';
  name: string;
  /** 메모의 글 / 링크 주소 (kind가 text·link일 때만) */
  text?: string;
  size?: number | null;
  mime?: string | null;
  addedAt: number;
};

/** 지난 일정의 결과: 못 했어요 / 덜 했어요 / 바뀌었어요 */
export type OutcomeKind = 'skipped' | 'partial' | 'moved';
export type ScheduleOutcome = {
  kind: OutcomeKind;
  nextId?: string;        // 다시 잡은 새 일정 id
  nextAt?: number;        // 다시 잡은 날짜(꼬리표 "→ 10월 25일"용)
  nextHasTime?: boolean;
};

const DB_DIR = new Directory(Paths.document, 'mallo');
const DB_FILE = new File(DB_DIR, 'records.json');
// 직전 정상 저장본. write() 도중 앱이 죽어 records.json이 깨지면 이걸로 복구한다.
const BAK_FILE = new File(DB_DIR, 'records.bak.json');

function ensureDir() {
  try {
    if (!DB_DIR.exists) DB_DIR.create({ intermediates: true });
  } catch {}
}

function readRecordsFile(f: File): ScheduleRecord[] | null {
  try {
    if (!f.exists) return null;
    const arr = JSON.parse(f.textSync());
    return Array.isArray(arr) ? (arr as ScheduleRecord[]) : null;
  } catch {
    return null;
  }
}

/**
 * 저장된 녹음 경로를 현재 앱 폴더 기준으로 다시 잡는다.
 * iOS는 앱 업데이트·재설치·폰 이전 때 데이터 컨테이너 경로(UUID)가 바뀌어 절대경로가 깨지므로
 * 파일 이름만 믿고 mallo 폴더에서 다시 찾는다. 백업 복원 때도 같은 규칙을 쓴다.
 */
export function resolveAudioUri(uri: string): string {
  if (!uri) return uri;
  const name = uri.split('/').pop() ?? '';
  if (!name) return uri;
  try {
    const here = new File(DB_DIR, decodeURIComponent(name));
    if (here.uri === uri) return uri;
    if (here.exists) return here.uri;
    return new File(uri).exists ? uri : here.uri;
  } catch {
    return uri;
  }
}

function normalizeRecords(records: ScheduleRecord[]): ScheduleRecord[] {
  return records.map((r) => ({
    ...r,
    uri: resolveAudioUri(r.uri),
    appends: r.appends?.map((a) => ({ ...a, uri: resolveAudioUri(a.uri) })),
  }));
}

export function loadRecords(): ScheduleRecord[] {
  const main = readRecordsFile(DB_FILE);
  if (main) return normalizeRecords(main);
  // 본 파일이 없거나(최초 실행) 깨진 경우 → 백업 시도
  const bak = readRecordsFile(BAK_FILE);
  if (bak) {
    console.warn('records.json 손상 → 백업본으로 복구');
    return normalizeRecords(bak);
  }
  return [];
}

export function saveRecords(records: ScheduleRecord[]) {
  try {
    ensureDir();
    // 덮어쓰기 전에 직전 정상본을 백업으로 남긴다 (쓰기 중 크래시 대비)
    if (DB_FILE.exists) {
      try {
        if (BAK_FILE.exists) BAK_FILE.delete();
        DB_FILE.copySync(BAK_FILE);
      } catch (e) {
        console.warn('records 백업 실패:', e);
      }
    }
    if (!DB_FILE.exists) DB_FILE.create();
    DB_FILE.write(JSON.stringify(records));
  } catch (e) {
    console.warn('records 저장 실패:', e);
  }
}

/** 녹음 임시 파일을 mallo 폴더로 복사하고 영구 경로 반환 */
export function persistAudio(srcUri: string, id: string): string {
  ensureDir();
  const dest = new File(DB_DIR, `rec_${id}.m4a`);
  if (dest.exists) dest.delete();
  new File(srcUri).copySync(dest);
  return dest.uri;
}

/** 녹음 파일 삭제 */
export function deleteAudio(uri: string) {
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {}
}

/** expo-audio가 녹음마다 새로 만드는 임시 파일 이름(recording-<UUID>.m4a) */
export const REC_TEMP_RE = /^recording-[0-9A-Fa-f-]+\.m4a$/;
const REC_TEMP_KEEP_MS = 10 * 60 * 1000;

/**
 * 지워도 되는 녹음 임시 파일 이름 — 어느 일정(본 녹음·덧붙인 녹음)도 가리키지 않고 만든 지 10분 지난 것만.
 * 녹음마다 새 파일을 쓰게 되면서(1.2.8 점검 A) 영구 폴더로 복사된 원본·취소 못 한 파일이 쌓이지 않게 한다(저장-부하 규칙)
 */
export function staleRecordingTemps(
  files: { name: string; uri: string; mtime?: number | null }[], records: ScheduleRecord[], now = Date.now(),
): string[] {
  const used = new Set<string>();
  const nameOf = (u: string) => u.split('/').pop() ?? '';
  for (const r of records) {
    if (r.uri) used.add(nameOf(r.uri));
    for (const a of r.appends ?? []) if (a.uri) used.add(nameOf(a.uri));
  }
  return files
    .filter((f) => REC_TEMP_RE.test(f.name) && !used.has(f.name) && f.mtime != null && f.mtime > 0 && now - f.mtime >= REC_TEMP_KEEP_MS)
    .map((f) => f.uri);
}

/** 남는 녹음 임시 파일 정리 — 앱 시작 때 한 번만 부른다(타이머 없음). iOS 캐시/ExpoAudio, Android 캐시/Audio */
export function cleanupRecordingTemps(records: ScheduleRecord[], now = Date.now()): number {
  let n = 0;
  for (const sub of ['ExpoAudio', 'Audio']) {
    try {
      const dir = new Directory(Paths.cache, sub);
      if (!dir.exists) continue;
      const files = dir.list()
        .filter((x): x is File => x instanceof File && REC_TEMP_RE.test(x.name))
        .map((f) => { let mtime: number | null = null; try { mtime = f.info().modificationTime ?? null; } catch {} return { name: f.name, uri: f.uri, mtime }; });
      for (const uri of staleRecordingTemps(files, records, now)) {
        try { new File(uri).delete(); n++; } catch {}
      }
    } catch {}
  }
  return n;
}

/**
 * 남는 붙여넣은 이미지(clip_*.jpg) 정리 — 앱 시작 때 한 번만 부른다(타이머 없음).
 * 어느 일정에도 없고, 미리보기에 쓰지 않고, 만든 지 10분 지난 것만 지운다. 지운 개수를 돌려준다
 */
export function cleanupOrphanClips(records: ScheduleRecord[], now = Date.now()): number {
  try {
    if (!DB_DIR.exists) return 0;
    const files = DB_DIR.list()
      .filter((x): x is File => x instanceof File && CLIP_FILE_RE.test(x.name))
      .map((f) => { let mtime: number | null = null; try { mtime = f.info().modificationTime ?? null; } catch {} return { name: f.name, mtime }; });
    const names = orphanClipNames(files, records, clipRefsInUse(), now);
    for (const n of names) {
      if (!CLIP_FILE_RE.test(n)) continue; // 한 번 더 — clip 말고는 절대 지우지 않는다
      try { new File(DB_DIR, n).delete(); } catch {}
    }
    return names.length;
  } catch { return 0; }
}
