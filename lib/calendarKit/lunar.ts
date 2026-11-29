// ─── 음력 표시 (달력 칸의 작은 글씨) ───────────────────────────────────────────────
// 교대알람(src/utils lunarShortText)과 같은 방식. korean-lunar-calendar는 인터넷 없이 계산한다(1000~2050년).
import KoreanLunarCalendar from 'korean-lunar-calendar';
import type { Lang } from '../i18n/lang';

// 생성자가 매번 오늘 날짜 계산과 캐시를 새로 만든다 — 저사양 기기(32)에서 칸마다 만들면 스크롤이 끊긴다.
// 인스턴스 하나를 같이 쓰고, 결과는 날짜별로 기억한다.
let shared: KoreanLunarCalendar | null = null;
const memo = new Map<string, string>();

/** 칸에 넣을 짧은 음력 "9.8" / 윤달 "윤6.4". 범위 밖이면 '' */
export function lunarShortText(d: Date): string {
  const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hit = memo.get(key);
  if (hit != null) return hit;
  shared ??= new KoreanLunarCalendar();
  let out = '';
  if (shared.setSolarDate(d.getFullYear(), d.getMonth() + 1, d.getDate())) {
    const { month, day, intercalation } = shared.getLunarCalendar();
    out = `${intercalation ? '윤' : ''}${month}.${day}`;
  }
  if (memo.size > 5000) memo.clear();
  memo.set(key, out);
  return out;
}

/** 달력 칸용 더 짧은 음력: 음력 초하루만 "10.1"(윤달 "윤6.1"), 나머지 날은 일만 "15".
 *  칸이 좁아 "10.10"이 "10…."로 잘렸다(노트에서도). 몇 월인지는 초하루 칸과 날짜 시트에서 알 수 있다. */
export function lunarCellText(d: Date): string {
  const full = lunarShortText(d);
  if (!full) return '';
  const dot = full.indexOf('.');
  const day = full.slice(dot + 1);
  return day === '1' ? full : day;
}

/** 음력을 보이는 언어 — 한국어·중국어(간체·번체)만(2026-11-29 사용자, 기획 8번). 달력 [음력] 단추·칸·날짜 시트·위젯이 모두 이것을 본다 */
export function showsLunarFor(l: Lang): boolean {
  return l === 'ko' || l === 'zh-Hans' || l === 'zh-Hant';
}

/** 윤달 표시를 그 언어로: ko "윤6.4" → zh-Hans "闰6.4" · zh-Hant "閏6.4" */
export function localizeLeap(text: string, l: Lang): string {
  if (!text.startsWith('윤')) return text;
  if (l === 'zh-Hans') return '闰' + text.slice(1);
  if (l === 'zh-Hant') return '閏' + text.slice(1);
  return text;
}
