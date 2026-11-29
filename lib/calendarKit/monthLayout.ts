// ─── 한 달 보기 칸 배치 계산 (순수 함수) ─────────────────────────────────────────
// 새 달력(위아래 연속 스크롤, 칸에 일정 이름, 기간 막대)의 배치를 계산한다. 화면 코드와 분리해 테스트한다.
// 두 앱이 함께 쓸 달력 부품(lib/calendarKit)이라 세이람 일정 형식(ScheduleRecord)에 의존하지 않고 CalEvent만 받는다.
import { ymdKey } from './holidays';

/** 달력에 그릴 일정 하나 — 시작·끝은 그날 0시, 하루짜리면 start=end. time은 그날 분(시간 없으면 없음) */
export type CalEvent = { id: string; title: string; start: Date; end: Date; time?: number };

/** 주 단위로 나눈 한 달(일요일 시작). 그 달이 아닌 칸은 null */
export function monthWeeks(year: number, month: number): (Date | null)[][] {
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array(first.getDay()).fill(null);
  for (let i = 1; i <= days; i++) cells.push(new Date(year, month, i));
  while (cells.length % 7) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export type WeekBar = { id: string; title: string; startCol: number; endCol: number; lane: number; fromPrev: boolean; toNext: boolean };

const dayMs = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** 그 주에 걸치는 기간 일정 막대 — 겹치면 다른 줄(lane). 그 달이 아닌 칸(null)에는 그리지 않는다 */
export function weekBars(events: CalEvent[], week: (Date | null)[]): WeekBar[] {
  const cols = week.map((x) => (x ? dayMs(x) : null));
  const firstCol = cols.findIndex((x) => x != null);
  const lastCol = cols.length - 1 - [...cols].reverse().findIndex((x) => x != null);
  if (firstCol < 0) return [];
  const ws = cols[firstCol]!;
  const we = cols[lastCol]!;
  const multi = events
    .filter((e) => dayMs(e.end) > dayMs(e.start) && dayMs(e.start) <= we && dayMs(e.end) >= ws)
    .sort((a, b) => dayMs(a.start) - dayMs(b.start) || dayMs(b.end) - dayMs(a.end));
  const laneEnd: number[] = []; // 줄마다 마지막으로 차지한 칸
  const out: WeekBar[] = [];
  for (const e of multi) {
    const s = Math.max(dayMs(e.start), ws);
    const en = Math.min(dayMs(e.end), we);
    const startCol = cols.indexOf(s);
    const endCol = cols.indexOf(en);
    let lane = laneEnd.findIndex((end) => end < startCol);
    if (lane < 0) { lane = laneEnd.length; laneEnd.push(endCol); } else laneEnd[lane] = endCol;
    out.push({ id: e.id, title: e.title, startCol, endCol, lane, fromPrev: dayMs(e.start) < ws, toNext: dayMs(e.end) > we });
  }
  return out;
}

/** 하루짜리 일정을 날짜('YYYY-MM-DD')별로, 시간순(시간 없는 일정은 앞) */
export function singleDayIndex(events: CalEvent[]): Map<string, CalEvent[]> {
  const m = new Map<string, CalEvent[]>();
  for (const e of events) {
    if (dayMs(e.end) > dayMs(e.start)) continue;
    const k = ymdKey(e.start);
    if (!m.has(k)) m.set(k, []);
    m.get(k)!.push(e);
  }
  for (const list of m.values()) list.sort((a, b) => (a.time ?? -1) - (b.time ?? -1));
  return m;
}

// ─── 확대·축소 단계 (iOS 캘린더처럼 두 손가락으로) ──────────────────────────────────
/** 0 = 작게(점만, 몇 달을 한눈에), 1 = 보통(일정 이름 서너 줄), 2 = 크게(이름 일고여덟 줄) */
export type CalDensity = 0 | 1 | 2;

/** 두 손가락 사이 거리가 25% 넘게 바뀌면 한 단계 */
export function densityAfterPinch(cur: CalDensity, startDist: number, endDist: number): CalDensity {
  if (startDist <= 0) return cur;
  const r = endDist / startDist;
  if (r > 1.25) return Math.min(2, cur + 1) as CalDensity;
  if (r < 0.8) return Math.max(0, cur - 1) as CalDensity;
  return cur;
}

/** 달 제목·요일 줄 두 번 탭: 한 단계 크게, 가장 크면 보통으로 */
export function densityAfterDoubleTap(cur: CalDensity): CalDensity {
  return cur < 2 ? ((cur + 1) as CalDensity) : 1;
}

export type CellMetrics = {
  titleH: number; cellH: number; numH: number;
  /** 음력을 켰을 때 모든 주에 들어가는 음력 줄 높이(끄면 0). cellH에 포함된다 */
  lunarH: number;
  /** 날짜 줄 아래 보조 줄(음력·공휴일 이름) 한 줄 높이 — 음력을 꺼도 근무와 공휴일이 겹친 주에는 이 줄이 생긴다 */
  subH: number;
  laneH: number; showNames: boolean;
};

/** 단계·글자 배율에 따른 칸 크기.
 *  음력을 켜면 날짜 줄 아래에 음력 한 줄(lunarH)을 더한다 — 글자가 크면 날짜·근무 옆에 음력 자리가 없어 "1…"로 잘렸다 */
export function cellMetrics(d: CalDensity, scale: number, lunar = false): CellMetrics {
  const numH = Math.round(22 * scale);
  const subH = Math.round(12 * scale);
  const lunarH = lunar ? subH : 0;
  const laneH = Math.round(15 * scale);
  // 지금 보는 달은 고정 머리에 크게 나오니, 달 사이에는 경계를 알리는 작은 표시만 둔다
  const titleH = Math.round(18 * scale);
  if (d === 0) return { titleH, numH, lunarH, subH, laneH: Math.round(5 * scale), cellH: numH + lunarH + Math.round(12 * scale), showNames: false };
  const lines = d === 1 ? 4 : 8;
  return { titleH, numH, lunarH, subH, laneH, cellH: numH + lunarH + laneH * lines + 6, showNames: true };
}

/** 그 주의 보조 줄 높이. 음력을 켰으면 모든 주에 lunarH.
 *  끄면 needsSub(그날 근무와 공휴일이 겹쳐 공휴일 이름을 날짜 줄에 둘 자리가 없는 날)가 하나라도 있는 주에만 subH, 아니면 0 */
export function weekSubH(m: CellMetrics, week: (Date | null)[], needsSub: (d: Date) => boolean): number {
  if (m.lunarH > 0) return m.lunarH;
  return week.some((d) => d != null && needsSub(d)) ? m.subH : 0;
}

/** 주 한 줄의 높이 — 보조 줄이 더해진 만큼만 길어지고 일정 줄 수는 그대로 */
export function weekHeight(m: CellMetrics, subH: number): number {
  return m.cellH - m.lunarH + subH;
}

/** 한 달 블록 높이(달 사이 작은 제목 + 주마다의 높이) */
export function monthHeight(m: CellMetrics, weeks: (Date | null)[][], needsSub: (d: Date) => boolean): number {
  return weeks.reduce((h, w) => h + weekHeight(m, weekSubH(m, w, needsSub)), m.titleH);
}

/** 누적 위치표(offsets, 오름차순)에서 y 위치가 속한 달의 번호 */
export function monthIndexAt(offsets: number[], y: number): number {
  let lo = 0;
  let hi = offsets.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (offsets[mid] <= y) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/**
 * 달력 목록에서 (y, m) 달의 칸 번호. base 달이 before번 칸이고 앞뒤로 모두 count칸.
 * 범위 밖이면 null — 맨 앞(0번)으로 튀지 않게 부르는 쪽이 보던 달에 그대로 둔다.
 */
export function monthListIndex(base: Date, y: number, m: number, before: number, count: number): number | null {
  const i = (y - base.getFullYear()) * 12 + (m - base.getMonth()) + before;
  return i >= 0 && i < count ? i : null;
}
