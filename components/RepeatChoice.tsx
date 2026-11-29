// ─── 반복 고르기 한 줄 [매년][매월][매주][아니요/안 함] · 반복 목록(첫 화면 '반복' 탭) · 저장 뒤 결과 카드 ─────────────
// 시안 docs/mockup-repeat-alarm.html(2026-11-29 통과). 매월 = 그 날짜, 매주 = 그 요일(일정 날짜 기준).
// 버튼 이름은 교대알람 알람 폼과 같은 말(매년·매월) + 매주.
import { useMemo } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from './AppText';
import { useTheme, type Palette } from '../lib/theme';
import { useT } from '../lib/i18n';
import { REPEAT_KIND_LABEL, REPEAT_KINDS, nextShownOccurrence, occurrenceDayLabel, repeatFromKind, repeatLabel, type RepeatKind } from '../lib/repeat';
import { formatTime, repeatWeekdayNames } from '../lib/dateUtils';
import { RepeatIcon } from './TabIcons';
import type { ScheduleRecord } from '../lib/storage';

/** 반복 한 줄. value=null이면 한 번짜리. offText: 넣기 화면은 '아니요', 편집 화면은 '안 함' */
export function RepeatButtons({ value, onChange, offText, testID }: {
  value: RepeatKind | null;
  onChange: (k: RepeatKind | null) => void;
  offText: string;
  testID?: string;
}) {
  const C = useTheme();
  const s = useMemo(() => makeStyles(C), [C]);
  const { t } = useT();
  return (
    <View style={s.btns} testID={testID}>
      {REPEAT_KINDS.map((k) => (
        <TouchableOpacity
          key={k}
          style={[s.btn, value === k && s.btnOn]}
          onPress={() => onChange(k)}
          accessibilityRole="button"
          accessibilityState={{ selected: value === k }}
          testID={`repeat-${k}`}
        >
          <Text style={[s.btnText, value === k && s.btnTextOn]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t(REPEAT_KIND_LABEL[k])}</Text>
        </TouchableOpacity>
      ))}
      <TouchableOpacity
        style={[s.btn, s.btnOff, value == null && s.btnOffOn]}
        onPress={() => onChange(null)}
        accessibilityRole="button"
        accessibilityState={{ selected: value == null }}
        testID="repeat-off"
      >
        <Text style={[s.btnText, s.btnOffText]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t(offText)}</Text>
      </TouchableOpacity>
    </View>
  );
}

/** 반복 일정 한 줄 설명 "↻ 매월 25일 · 오전 10:00" — 시간 미정이면 시각 없이. withSolar: 음력이면 양력 날짜를 붙임 */
export function repeatLine(r: Pick<ScheduleRecord, 'scheduleAt' | 'repeat' | 'hasTime'>, t: (k: string, p?: Record<string, string | number>) => string, withSolar = false): string {
  if (!r.repeat || r.scheduleAt == null) return '';
  const main = repeatLabel(r, t, { withSolar, weekdays: repeatWeekdayNames() });
  return r.hasTime ? `${main} · ${formatTime(new Date(r.scheduleAt))}` : main;
}

/** 반복으로 바꿀 때의 값 — lib/repeat.ts repeatFromKind(음력 되돌리기 포함) */
export { repeatFromKind };

/** 첫 화면 '반복' 탭 — 반복 일정만 한 줄씩. 누르면 그 일정 화면 */
export function RepeatList({ records, onPress, nowTick }: { records: ScheduleRecord[]; onPress: (r: ScheduleRecord) => void; /** 시각이 지나면 '다음'을 다시 계산하게(헤더 시계와 같은 값) */ nowTick?: number }) {
  const C = useTheme();
  const s = useMemo(() => makeStyles(C), [C]);
  const { t, lang } = useT();
  const rows = useMemo(() => {
    // '다음'은 헤더·상세와 같은 기준(lib/repeat.ts nextShownOccurrence): 시간 있는 일정은 지금 이후, 날짜만은 오늘 포함, 건너뛴 날 제외
    const now = new Date();
    return records
      .filter((r) => r.repeat && r.scheduleAt != null && !r.needsDate)
      .map((r) => ({ r, next: nextShownOccurrence(r, now) }))
      .sort((a, b) => (a.next?.getTime() ?? Infinity) - (b.next?.getTime() ?? Infinity));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, lang, nowTick]);
  if (!rows.length) {
    return (
      <View style={s.empty} testID="repeat-empty">
        <View style={{ marginBottom: 14 }}><RepeatIcon size={36} color={C.textSub} /></View>
        <Text style={s.emptyTitle}>{t('아직 반복 일정이 없어요')}</Text>
        <Text style={s.emptySub}>{t('“매년 3월 5일 엄마 생일”처럼 말해 보세요')}</Text>
      </View>
    );
  }
  return (
    <FlatList
      data={rows}
      keyExtractor={(x) => x.r.id}
      contentContainerStyle={s.listContent}
      testID="repeat-list"
      renderItem={({ item: { r, next } }) => (
        <TouchableOpacity style={s.row} onPress={() => onPress(r)} activeOpacity={0.8} accessibilityRole="button" testID={`repeat-row-${r.id}`}>
          <Text style={s.rowIcon}>↻</Text>
          <View style={s.rowMid}>
            <Text style={s.rowName} numberOfLines={1}>{(r.content || r.transcript || t('(내용 없음)')).split('\n')[0]}</Text>
            <Text style={s.rowSub} numberOfLines={1}>{repeatLine(r, t)}</Text>
            {/* 시간이 없으면 알람이 울리지 않는다 — 흐리게 알린다(누르면 일정 화면에서 시간을 넣을 수 있다) */}
            {!r.hasTime ? <Text style={s.rowNoTime} numberOfLines={1} testID={`repeat-notime-${r.id}`}>{t('⏰ 알람 시간 없음')}</Text> : null}
          </View>
          {/* 좁은 칸 — "다음 3/5", 올해가 아니면 아래 작은 줄에 연도(긴 날짜 글은 잘린다) */}
          {next ? (
            <View style={s.rowNextBox}>
              <Text style={s.rowNext} numberOfLines={1}>{t('다음 {m}/{d}', { m: next.getMonth() + 1, d: next.getDate() })}</Text>
              {next.getFullYear() !== new Date().getFullYear() ? <Text style={s.rowNextYear} numberOfLines={1}>{String(next.getFullYear())}</Text> : null}
            </View>
          ) : null}
        </TouchableOpacity>
      )}
    />
  );
}

/**
 * 말로 저장한 뒤 목록 위에 잠깐 뜨는 결과 카드: 이름·날짜 + '반복할까요?' [매년][매월][매주][아니요].
 * 반복을 말로 했으면 버튼 없이 '↻ 매월 25일'만. 고르면 버튼이 사라지고 '↻ 매년 · 다음: …'.
 */
export function SavedResultCard({ record, asked, onPick, onClose, askTime, onNineAm, onPickTime }: {
  record: ScheduleRecord;
  /** 이번 카드에서 반복을 물어볼지(말로 반복을 하지 않았고 아직 안 골랐음) */
  asked: boolean;
  onPick: (k: RepeatKind | null) => void;
  onClose: () => void;
  /** 시간이 없는 반복 일정이면 '알람 시간이 없어요. 9시로 넣을까요?' [네][시간 고르기] (말로·버튼 어느 쪽으로 켰든).
   *  둘 중 하나를 누르기 전에는 사라지지 않는다(카드 전체는 ✕로 닫힘) */
  askTime?: boolean;
  onNineAm?: () => void;
  onPickTime?: () => void;
}) {
  const C = useTheme();
  const s = useMemo(() => makeStyles(C), [C]);
  const { t } = useT();
  const next = record.repeat ? nextShownOccurrence(record) : null; // 헤더·상세·반복 탭과 같은 '다음' 기준
  return (
    <View style={s.card} testID="saved-card">
      <View style={s.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={s.cardName} numberOfLines={2}>{(record.content || record.transcript || t('(내용 없음)')).split('\n')[0]}</Text>
          <Text style={s.cardWhen} numberOfLines={1}>{record.scheduleDisplay}</Text>
        </View>
        <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel={t('닫기')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} testID="saved-card-close">
          <Text style={s.cardX}>✕</Text>
        </TouchableOpacity>
      </View>
      {record.repeat ? (
        <Text style={s.cardRepeat} numberOfLines={2} testID="saved-card-repeat">
          {`↻ ${repeatLabel(record, t, { withSolar: true, weekdays: repeatWeekdayNames() })}`}
          {next && !record.repeat.lunar ? `  ·  ${t('다음: {date}', { date: occurrenceDayLabel(next, t) })}` : ''}
        </Text>
      ) : null}
      {record.repeat && askTime ? (
        <View style={s.ask} testID="saved-card-time">
          <Text style={s.askTitle}>{t('알람 시간이 없어요. 9시로 넣을까요?')}</Text>
          <View style={s.btns}>
            {([['네', onNineAm, 'time-nine'], ['시간 고르기', onPickTime, 'time-pick']] as const).map(([label, fn, id]) => (
              <TouchableOpacity key={id} style={s.btn} onPress={() => fn?.()} accessibilityRole="button" testID={id}>
                <Text style={s.btnText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t(label)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : null}
      {!record.repeat && asked ? (
        <View style={s.ask}>
          <Text style={s.askTitle}>{t('반복할까요?')}</Text>
          <RepeatButtons value={null} onChange={(k) => (k ? onPick(k) : onClose())} offText="아니요" testID="saved-card-ask" />
        </View>
      ) : null}
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  btns: { flexDirection: 'row', gap: 6 },
  btn: {
    flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: 12,
    backgroundColor: C.surfaceHigh, borderWidth: 1, borderColor: C.border, minWidth: 0,
  },
  btnOn: { backgroundColor: C.accent, borderColor: C.accent },
  btnText: { color: C.text, fontSize: 14, fontWeight: '600' },
  btnTextOn: { color: '#fff', fontWeight: '700' },
  btnOff: { backgroundColor: 'transparent' },
  btnOffOn: { borderColor: C.textSub },
  btnOffText: { color: C.textSub, fontWeight: '500' },

  listContent: { paddingHorizontal: 16, paddingBottom: 24, paddingTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderRadius: 14, paddingVertical: 11, paddingHorizontal: 12, marginTop: 7 },
  rowIcon: { color: C.accent, fontSize: 17, fontWeight: '700' },
  rowMid: { flex: 1, minWidth: 0 },
  rowName: { color: C.text, fontSize: 16, fontWeight: '700' },
  rowSub: { color: C.textSub, fontSize: 13, marginTop: 2 },
  rowNoTime: { color: C.textDim, fontSize: 12, marginTop: 2 },
  rowNextBox: { flexShrink: 0, maxWidth: 90, alignItems: 'flex-end' },
  rowNext: { color: C.textSub, fontSize: 12 },
  rowNextYear: { color: C.textDim, fontSize: 11, marginTop: 1 },

  empty: { flex: 1, alignItems: 'center', paddingTop: 80, paddingHorizontal: 24 },
  emptyTitle: { color: C.textSub, fontSize: 17, fontWeight: '600', marginBottom: 8, textAlign: 'center' },
  emptySub: { color: C.textDim, fontSize: 14, textAlign: 'center' },

  card: {
    backgroundColor: C.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  cardName: { color: C.text, fontSize: 17, fontWeight: '700' },
  cardWhen: { color: C.textSub, marginTop: 3, fontSize: 14 },
  cardX: { color: C.textSub, fontSize: 16, fontWeight: '700', paddingHorizontal: 2 },
  cardRepeat: { color: C.accent, fontWeight: '700', marginTop: 8, fontSize: 14 },
  ask: { marginTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.border, paddingTop: 12 },
  askTitle: { color: C.text, fontWeight: '600', marginBottom: 9, fontSize: 15 },
});
