// ─── 한국어 자연어 → 일정(날짜·시간) 파서 ──────────────────────────────────────
import { extractRemindBefore } from './reminders';
import { getLang } from './i18n';
import { parseScheduleEn } from './parseScheduleEn';
import { parseScheduleIntl, formatDisplayIntl } from './parseScheduleIntl';
import { extractSendIntent } from './parseSendIntent';
import { nextSolarOfLunar, type Repeat } from './repeat';
// STT로 받은 한국어 문장에서 날짜·시간을 추출해 실제 Date 로 변환한다.
// 예) "내일 오후 3시에 팀 회의" → { date: 2026-06-07 15:00, content: "팀 회의" }

export type ParsedSchedule = {
  /** 최종 일정 시각(날짜+시간 결합). 날짜·시간 중 하나도 없으면 null */
  date: Date | null;
  /** 날짜 정보(오늘/내일/요일/N월N일 등)가 있었나 */
  hasDate: boolean;
  /** 시간 정보(N시/오후 등)가 있었나 */
  hasTime: boolean;
  /** 날짜·시간 토큰을 제거한 할 일 내용 */
  content: string;
  /** 사람이 읽기 좋은 일정 표현 (예: "6월 7일 (토) 오후 3:00") */
  display: string;
  /** "30분 전에 알려줘"처럼 말로 정한 미리 알림(분). 말하지 않았으면 undefined → 기본값 사용 */
  remindBefore?: number[];
  /** 기간 일정의 끝나는 날(그날 0시). "20일부터 24일까지 휴가" → 24일. 하루짜리 일정은 undefined */
  endDate?: Date;
  /** "…엄마한테 보내줘"처럼 말한 받는 사람(lib/parseSendIntent.ts). 그 구절은 content에서 빠진다 */
  sendTo?: string;
  /** "매년·해마다·매달·매월·매주·음력"을 말했으면 반복(한국어만). 날짜는 첫 회차(lib/repeat.ts) */
  repeat?: Repeat;
};

// 한글 고유어 수사 → 숫자 (시(時)에 주로 쓰임: 한시~열두시)
const NATIVE_HOUR: Record<string, number> = {
  한: 1, 하나: 1, 두: 2, 둘: 2, 세: 3, 셋: 3, 네: 4, 넷: 4,
  다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10,
  열한: 11, 열두: 12,
};

// 한자어 수사 → 숫자 (분(分)에 주로 쓰임)
const SINO_NUM: Record<string, number> = {
  영: 0, 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, 십: 10,
  이십: 20, 삼십: 30, 사십: 40, 오십: 50,
};

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const WEEKDAY_MAP: Record<string, number> = {
  일요일: 0, 월요일: 1, 화요일: 2, 수요일: 3, 목요일: 4, 금요일: 5, 토요일: 6,
};

function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

/** "N월 N일"이 실제 존재하는 날짜인지 (윤년 2월 29일은 허용) */
function isValidMonthDay(month: number, date: number): boolean {
  if (month < 1 || month > 12 || date < 1) return false;
  const maxDays = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  return date <= maxDays;
}

// ─── 메인 파서 ────────────────────────────────────────────────────────────────
export function parseSchedule(input: string, base: Date = new Date()): ParsedSchedule {
  // 말 끝의 "엄마한테 보내줘"(말로 보내기)는 먼저 떼어 내고, 남은 말만 날짜·내용으로 읽는다
  const lang = getLang();
  const send = extractSendIntent(input ?? '', lang);
  const r = parseByLang(send.sendTo ? send.text : input, base, lang);
  return send.sendTo ? { ...r, sendTo: send.sendTo } : r;
}

function parseByLang(input: string, base: Date, lang: ReturnType<typeof getLang>): ParsedSchedule {
  // 영어 모드면 영어 파서로, 그 외 언어(ja·zh·es·fr·de·pt)는 표 기반 파서로 (한국어 경로는 그대로)
  if (lang === 'en') return parseScheduleEn(input, base);
  if (lang !== 'ko') return parseScheduleIntl(input, base, lang);
  const pre = extractRemindBefore((input ?? '').trim());
  const rep = extractRepeatKo(pre.text, base);
  const result0 = rep ? applyRepeatKo(rep, base) : (parseRangeKo(pre.text, base) ?? parseScheduleCore(pre.text, base));
  return pre.remindBefore ? { ...result0, remindBefore: pre.remindBefore } : result0;
}

// ─── 반복 일정 (매년·매월·매주·음력) — 한국어만 ─────────────────────────────────────
// "엄마 생일 3월 5일 매년" · "매달 25일 월세" · "매주 월요일 9시 회의" · "음력 2월 6일 아빠 생신"
// 반복 낱말을 떼어 내고 남은 말은 평소 파서로 읽는다(날짜 = 첫 회차). 음력 날짜는 다음에 오는 양력 날로 바꾼다.
// 음력을 말하면 매년(음력)으로 본다. 기간 일정("부터 …까지")과 같이 쓰면 반복은 무시한다(반복 기간은 아직 없음).
type RepeatKo = { repeat: Repeat; text: string; orig: string; lunar?: { month: number; day: number; token: string } };
// 반복 낱말은 낱말 경계에서만 — "철봉 매달리기"·"매달려"·"매달다"는 반복이 아니다.
// 앞에 한글이 붙어 있지 않고, 뒤에 한글이 바로 오지 않아야 한다(뒤에 "N요일"이 붙는 "매주수요일"은 허용).
const RB = '(?<![가-힣])';
const RA = '(?=$|[^가-힣]|[월화수목금토일]요일)';
const RE_WEEKDAY_EVERY = new RegExp(`${RB}매\\s+(?=[월화수목금토일]요일)`); // "매 월요일" = 매주 월요일(매월 아님)
const RE_YEARLY = new RegExp(`${RB}(매년|해마다|매해|매 년)${RA}`);
const RE_MONTHLY = new RegExp(`${RB}(매달|매월|다달이|매 달|매 월)(?=$|[^가-힣])`);
const RE_WEEKLY = new RegExp(`${RB}(매주|주마다|매 주)${RA}`);
function extractRepeatKo(text: string, base: Date): RepeatKo | null {
  if (/부터/.test(text) && /까지/.test(text)) return null;
  const lunarM = text.match(/음력\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
  let kind: Repeat['kind'] | null = null;
  let out = text;
  const cut = (re: RegExp) => { const m = out.match(re); if (m) { out = out.replace(m[0], ' '); return true; } return false; };
  if (cut(RE_WEEKDAY_EVERY)) kind = 'weekly';
  else if (cut(RE_YEARLY)) kind = 'yearly';
  else if (cut(RE_MONTHLY)) kind = 'monthly';
  else if (cut(RE_WEEKLY)) kind = 'weekly';
  if (lunarM) {
    const month = parseInt(lunarM[1], 10);
    const day = parseInt(lunarM[2], 10);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 30 && nextSolarOfLunar(month, day, base)) {
      out = out.replace(lunarM[0], ' ');
      return { repeat: { kind: 'yearly', lunar: true }, text: out, orig: text, lunar: { month, day, token: lunarM[0] } };
    }
  }
  if (!kind) return null;
  // "음력"만 따로 말했으면(날짜 없이) 낱말만 지운다
  out = out.replace(/음력/, ' ');
  return { repeat: { kind }, text: out, orig: text };
}

function applyRepeatKo(rep: RepeatKo, base: Date): ParsedSchedule {
  const core = parseScheduleCore(rep.text, base);
  if (rep.lunar) {
    const solar = nextSolarOfLunar(rep.lunar.month, rep.lunar.day, base)!;
    const d = new Date(solar);
    if (core.hasTime && core.date) d.setHours(core.date.getHours(), core.date.getMinutes(), 0, 0);
    return { ...core, date: d, hasDate: true, display: formatDisplay(d, true, core.hasTime), repeat: rep.repeat };
  }
  if (!core.date) {
    // "매주 회의"처럼 날짜·시간이 없으면 반복의 기준이 없다 → 반복 없이, 내용도 말한 그대로(낱말을 지우지 않는다)
    return parseRangeKo(rep.orig, base) ?? parseScheduleCore(rep.orig, base);
  }
  if (rep.repeat.kind === 'monthly') {
    // "매달 31일": 평소 파서는 짧은 달에 다음 달 1일로 넘겨 기준 날짜가 1일로 굳는다 →
    // 그 날짜가 있는 가장 가까운 달(오늘 포함)을 기준으로 잡는다(짧은 달은 반복 계산이 그 달 마지막 날로 울린다)
    const dm = /(\d{1,2})\s*월\s*\d{1,2}\s*일/.test(rep.text) ? null : rep.text.match(/(?<![월\d])(?:^|\s)(\d{1,2})\s*일(?!\s*(후|뒤|이따|있다가))/);
    const D = dm ? parseInt(dm[1], 10) : 0;
    if (D >= 29 && D <= 31) {
      const today0 = startOfDay(base).getTime();
      for (let k = 0; k <= 12; k++) {
        const y = base.getFullYear() + Math.floor((base.getMonth() + k) / 12);
        const m0 = (base.getMonth() + k) % 12;
        if (D > new Date(y, m0 + 1, 0).getDate()) continue;
        const d = new Date(y, m0, D, core.hasTime ? core.date.getHours() : 0, core.hasTime ? core.date.getMinutes() : 0, 0, 0);
        if (startOfDay(d).getTime() < today0) continue;
        if (core.hasTime && d.getTime() < base.getTime()) continue;
        return { ...core, date: d, hasDate: true, display: formatDisplay(d, true, core.hasTime), repeat: rep.repeat };
      }
    }
  }
  return { ...core, repeat: rep.repeat };
}


function parseScheduleCore(input: string, base: Date): ParsedSchedule {
  const text = (input ?? '').trim();
  let hasDate = false;
  let hasTime = false;

  // 날짜 계산용: 자정 기준 날짜
  let day = startOfDay(base);
  let hour: number | null = null;
  let minute = 0;
  let meridiemKnown = false; // 오전/오후가 명시됐는지

  // 제거할 매칭 구간(내용 추출용)
  const matched: string[] = [];
  const mark = (s?: string | null) => { if (s) matched.push(s); };

  // 1) "N분 후 / N시간 후 / N일 후" — 상대 시각 (날짜+시간 동시 설정)
  const relAfter = text.match(/(\d+)\s*(분|시간|일)\s*(후|뒤|이따|있다가)/);
  if (relAfter) {
    const n = parseInt(relAfter[1], 10);
    const unit = relAfter[2];
    // "N일 후"는 시간 정보가 없으므로 자정 기준 날짜로 (기준 시각이 scheduleAt에 남지 않도록)
    const result = unit === '일' ? startOfDay(base) : new Date(base);
    if (unit === '분') result.setMinutes(result.getMinutes() + n);
    else if (unit === '시간') result.setHours(result.getHours() + n);
    else if (unit === '일') result.setDate(result.getDate() + n);
    mark(relAfter[0]);
    const content = stripContent(text, matched);
    return {
      date: result,
      hasDate: true,
      hasTime: unit !== '일',
      content,
      display: formatDisplay(result, true, unit !== '일'),
    };
  }

  // 2) 상대 날짜 단어
  const relDayWords: Array<[RegExp, number]> = [
    [/그저께|그제/, -2],
    [/어제/, -1],
    [/오늘/, 0],
    [/내일|낼/, 1],
    [/모레/, 2],
    [/글피/, 3],
  ];
  for (const [re, offset] of relDayWords) {
    const m = text.match(re);
    if (m) {
      day = startOfDay(base);
      day.setDate(day.getDate() + offset);
      hasDate = true;
      mark(m[0]);
      break;
    }
  }

  // 3) 주(週) + 요일  /  단독 요일
  const weekScope = text.match(/(이번|다음|담|저번|지난)\s*주/);
  const weekdayM = text.match(/(일요일|월요일|화요일|수요일|목요일|금요일|토요일)/);
  if (weekdayM) {
    const targetDow = WEEKDAY_MAP[weekdayM[1]];
    let weekOffset = 0;
    if (weekScope) {
      if (/다음|담/.test(weekScope[1])) weekOffset = 1;
      else if (/저번|지난/.test(weekScope[1])) weekOffset = -1;
      mark(weekScope[0]);
    }
    const d = startOfDay(base);
    const curDow = d.getDay();
    let diff = targetDow - curDow;
    if (weekOffset === 0 && diff < 0) diff += 7; // 이번 주 안에서 지난 요일이면 다음 것으로
    d.setDate(d.getDate() + diff + weekOffset * 7);
    day = d;
    hasDate = true;
    mark(weekdayM[0]);
  } else if (weekScope) {
    // 요일 없이 "다음 주"만 → 그 주 같은 요일
    const d = startOfDay(base);
    const off = /다음|담/.test(weekScope[1]) ? 7 : /저번|지난/.test(weekScope[1]) ? -7 : 0;
    d.setDate(d.getDate() + off);
    day = d;
    hasDate = true;
    mark(weekScope[0]);
  }

  // 4) "N월 N일" (절대 날짜) — 상대 날짜보다 우선
  const md = text.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
  const mdValid = md ? isValidMonthDay(parseInt(md[1], 10), parseInt(md[2], 10)) : false;
  if (md && mdValid) {
    const month = parseInt(md[1], 10) - 1;
    const date = parseInt(md[2], 10);
    // 이미 지난 날짜면 다음 해로. 2월 29일은 평년에 3월 1일로 넘어가므로
    // 실제 그 날짜가 존재하는(getMonth가 일치하는) 가장 가까운 해를 고른다 (최대 4년 탐색)
    const todayMs = startOfDay(base).getTime();
    let d = new Date(base.getFullYear(), month, date);
    for (let y = base.getFullYear(); y <= base.getFullYear() + 4; y++) {
      const cand = new Date(y, month, date);
      if (cand.getMonth() === month && cand.getTime() >= todayMs) { d = cand; break; }
    }
    day = d;
    hasDate = true;
    mark(md[0]);
  } else if (!md) {
    // "N일" 단독 (이번 달 그 날짜) — 문장 첫머리("15일에 회의")도 인식
    const dayOnly = text.match(/(?<![월\d])(?:^|\s)(\d{1,2})\s*일(?!\s*(후|뒤|이따|있다가))/);
    if (dayOnly) {
      const date = parseInt(dayOnly[1], 10);
      if (date >= 1 && date <= 31) {
        const d = startOfDay(base);
        d.setDate(date);
        if (d.getTime() < startOfDay(base).getTime()) d.setMonth(d.getMonth() + 1);
        day = d;
        hasDate = true;
        mark(dayOnly[0]);
      }
    }
  }

  // 5) 오전/오후/시간대 키워드
  let meridiem: 'am' | 'pm' | null = null;
  let merWord: string | null = null;
  let merIndex = -1;
  const mer = text.match(/오전|오후|새벽|아침|점심|낮|저녁|밤|정오|자정/);
  if (mer) {
    const w = mer[0];
    merWord = w;
    merIndex = mer.index ?? -1;
    if (/오전|새벽|아침/.test(w)) meridiem = 'am';
    else if (/오후|점심|낮|저녁|밤/.test(w)) meridiem = 'pm';
    if (w === '정오') { hour = 12; minute = 0; hasTime = true; meridiemKnown = true; mark(w); }
    if (w === '자정') { hour = 0; minute = 0; hasTime = true; meridiemKnown = true; mark(w); }
    if (meridiem) meridiemKnown = true;
  }

  // 6) 시각: "N시 (N분)" — 숫자/한글 둘 다
  let hourIndex = -1;
  if (hour === null) {
    // 숫자 시 (0~24시만 인정 — "25시" 같은 오인식은 무시)
    const hm = text.match(/(\d{1,2})\s*시\s*(?:(\d{1,2})\s*분|(반))?/);
    if (hm && parseInt(hm[1], 10) <= 24) {
      hour = parseInt(hm[1], 10);
      if (hm[2]) minute = Math.min(59, parseInt(hm[2], 10));
      else if (hm[3]) minute = 30; // "반"
      hasTime = true;
      hourIndex = hm.index ?? -1;
      mark(hm[0]);
    } else {
      // 한글 고유어 시 ("세시", "열두시")
      const nativeKeys = Object.keys(NATIVE_HOUR).sort((a, b) => b.length - a.length);
      for (const k of nativeKeys) {
        const re = new RegExp(`${k}\\s*시\\s*(?:(\\d{1,2}|반)\\s*분?)?`);
        const nm = text.match(re);
        if (nm) {
          hour = NATIVE_HOUR[k];
          if (nm[1] === '반') minute = 30;
          else if (nm[1]) minute = Math.min(59, parseInt(nm[1], 10));
          hasTime = true;
          hourIndex = nm.index ?? -1;
          mark(nm[0]);
          break;
        }
      }
    }
  }

  // 오전/오후 단어를 내용에서 제거할지 결정
  // - "오전/오후"는 시각이 있을 때 항상 제거
  // - "아침/점심/저녁/밤/새벽/낮"은 시각 **앞**에 올 때만 시간 수식어로 보고 제거
  //   ("저녁 7시 운동" → "운동", "19시 저녁 식사" → "저녁 식사", "열두시 점심" → "점심")
  // - 시각이 아예 없으면 내용으로 남긴다 ("금요일 저녁에 영화" → "저녁에 영화")
  if (merWord && merWord !== '정오' && merWord !== '자정' && hour !== null) {
    const isPlain = /오전|오후/.test(merWord);
    if (isPlain || (hourIndex >= 0 && merIndex < hourIndex)) mark(merWord);
  }

  // 7) 오전/오후 보정
  if (hour !== null) {
    if (meridiem === 'pm' && hour < 12) hour += 12;
    else if (meridiem === 'am' && hour === 12) hour = 0;
    // "밤 12시" = 자정(다음 날 0시). setHours(24)로 날짜가 자연스럽게 넘어간다
    else if (merWord === '밤' && hour === 12) hour = 24;
    // 오전/오후 미명시 + 1~7시 → 보통 오후를 의미 ("3시에 회의" = 15시)
    else if (!meridiemKnown && hour >= 1 && hour <= 7) hour += 12;
  }

  // ─── 결합 ──────────────────────────────────────────────────────────────────
  if (!hasDate && !hasTime) {
    return { date: null, hasDate: false, hasTime: false, content: text, display: '' };
  }

  const result = new Date(day);
  if (hasTime && hour !== null) {
    result.setHours(hour, minute, 0, 0);
  } else {
    // 날짜만 있으면 시각은 0시로 두되 표시에서 "시간 미정" 처리
    result.setHours(0, 0, 0, 0);
  }

  // 날짜 없이 시간만 말한 경우 → 오늘(이미 지난 시각이면 다음 날로)
  if (!hasDate && hasTime) {
    const today = startOfDay(base);
    result.setFullYear(today.getFullYear(), today.getMonth(), today.getDate());
    if (result.getTime() < base.getTime()) result.setDate(result.getDate() + 1);
    hasDate = true;
  }

  const content = stripContent(text, matched);
  return {
    date: result,
    hasDate,
    hasTime,
    content,
    display: formatDisplay(result, hasDate, hasTime),
  };
}

// ─── 기간 일정 (휴가·출장·여행) ──────────────────────────────────────────────────
// "20일부터 24일까지 휴가" / "다음 주 월요일부터 금요일까지 교육" / "11월 3일부터 3박 4일 제주 여행" / "20일부터 5일간 연수"
// 시작일(과 시간)은 평소 파서로, 끝나는 날은 시작일을 기준으로 다시 읽는다("24일"·"금요일"이 시작일 뒤로 가게).
// 하루 안의 시간 범위("2시부터 4시까지 회의")는 기간이 아니므로 null → 평소 파서가 처리한다.
function parseRangeKo(text: string, base: Date): ParsedSchedule | null {
  const withEnd = (start: ParsedSchedule, end: Date): ParsedSchedule | null => {
    if (!start.date || !start.hasDate) return null;
    const endDay = startOfDay(end);
    if (endDay.getTime() <= startOfDay(start.date).getTime()) return null;
    return {
      ...start,
      endDate: endDay,
      display: `${formatDisplay(start.date, true, start.hasTime)} ~ ${formatDisplay(endDay, true, false)}`,
    };
  };
  const addDays = (d: Date, n: number) => { const c = startOfDay(d); c.setDate(c.getDate() + n); return c; };

  // N박 N일 / N일간·N일 동안 — 길이로 말한 기간 (토큰을 먼저 지워야 "4일"을 날짜로 읽지 않는다)
  // "부터"가 있을 때만 — "내일 3박 4일 여행 준비물 사기"·"어제 3일 동안 못 잤어" 같은 일상 문장은 기간이 아니다
  const nights = text.match(/(\d+)\s*박\s*(\d+)\s*일/);
  const span = nights ?? text.match(/(\d+)\s*일\s*(?:간|동안)/);
  if (span && /부터/.test(text)) {
    const days = parseInt(nights ? span[2] : span[1], 10);
    if (days >= 2 && days <= 366) {
      const start = parseScheduleCore(text.replace(span[0], ' ').replace(/부터/, ' '), base);
      if (start.date) return withEnd(start, addDays(start.date, days - 1));
    }
  }

  // A부터 B까지
  const m = text.match(/^(.*?)부터\s*(.+?)\s*까지(.*)$/);
  if (m) {
    const start = parseScheduleCore(`${m[1]} ${m[3]}`, base);
    if (!start.date || !start.hasDate) return null;
    const end = parseScheduleCore(m[2], startOfDay(start.date));
    // 끝에 날짜가 없으면(시간만) 하루 안의 범위
    if (!end.date || !/(일|요일|내일|모레|글피|주)/.test(m[2])) return null;
    return withEnd(start, end.date);
  }
  return null;
}

// ─── 내용 추출: 매칭된 날짜·시간 토큰과 조사 제거 ────────────────────────────────
function stripContent(text: string, matched: string[]): string {
  let out = text;
  // 긴 매칭부터 제거(부분 겹침 방지)
  for (const m of [...matched].sort((a, b) => b.length - a.length)) {
    // 같은 토큰이 되풀이되면("7시에 7시에" — 말을 더듬어 인식이 겹친 경우) 전부 지운다
    out = out.split(m).join(' ');
  }
  out = out
    .replace(/정각/g, ' ')
    // 토큰 제거 후 홀로 남은 조사 제거 (앞뒤가 공백/문장경계인 경우만)
    .replace(/(^|\s)(에서|에는|에|엔|까지|부터|쯤|경|마다|동안|날|쯤에)(?=\s|$)/g, ' ')
    .replace(/^[\s,./-]+|[\s,./-]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    // 시각을 떼고 맨 앞에 남은 "전에·전까지"("3시 30분 전에 미용실 예약" → "미용실 예약") — 가운데의 "회의 전에"는 그대로
    .replace(/^(전에|이전에|전까지)\s+/, '');
  return out;
}

// ─── 사람이 읽기 좋은 표현 ─────────────────────────────────────────────────────
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 언어별 표기 — ko: "6월 7일 (일) 오후 3:00" / en: "Sun, Jun 7 · 3:00 PM" (시간 미정이면 "Sun, Jun 7") / 그 외는 formatDisplayIntl */
export function formatDisplay(d: Date, hasDate: boolean, hasTime: boolean): string {
  const lang = getLang();
  if (lang === 'en') return formatDisplayEn(d, hasDate, hasTime);
  if (lang !== 'ko') return formatDisplayIntl(d, hasDate, hasTime, lang);
  const month = d.getMonth() + 1;
  const date = d.getDate();
  const dow = WEEKDAYS[d.getDay()];
  let s = '';
  if (hasDate) s += `${month}월 ${date}일 (${dow})`;
  if (hasTime) {
    const h = d.getHours();
    const m = d.getMinutes();
    const mer = h < 12 ? '오전' : '오후';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    s += `${hasDate ? ' ' : ''}${mer} ${h12}:${m.toString().padStart(2, '0')}`;
  }
  return s.trim();
}

function formatDisplayEn(d: Date, hasDate: boolean, hasTime: boolean): string {
  const parts: string[] = [];
  if (hasDate) parts.push(`${WEEKDAYS_EN[d.getDay()]}, ${MONTHS_EN[d.getMonth()]} ${d.getDate()}`);
  if (hasTime) {
    const h = d.getHours();
    const h12 = h % 12 === 0 ? 12 : h % 12;
    parts.push(`${h12}:${d.getMinutes().toString().padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`);
  }
  return parts.join(' · ');
}

// 날짜·시간 포함 여부만 빠르게 (UI 배지용) — parseSchedule 이 언어별로 위임하므로 영어도 지원
export function hasDateTime(text: string): boolean {
  const p = parseSchedule(text);
  return p.hasDate || p.hasTime;
}
