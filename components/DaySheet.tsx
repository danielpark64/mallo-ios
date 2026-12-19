// ─── 달력에서 날짜를 누르면 아래에서 올라오는 그날 일정 ─────────────────────────────
// 그날 일정(기간 일정 포함)·공휴일·음력, 아래 버튼(일정이 있으면 "＋ 다른 일정 추가", 없으면 "＋ 이 날 일정 추가"). 카드를 누르면 시트를 닫은 뒤 상세를 연다
// (iOS는 모달이 떠 있는 동안 다른 모달을 띄우면 조용히 무시한다 — 닫고 나서 연다: App 쪽에서 지연).
import { useMemo } from 'react';
import { Modal, ScrollView, StyleSheet, Text as RNText, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './AppText';
import { ScheduleCard } from './ScheduleCard';
import { useTheme, type Palette } from '../lib/theme';
import { useT } from '../lib/i18n';
import { formatDayHeader, relativeDayLabel, schedulesOn } from '../lib/dateUtils';
import { isRepeating, repeatCopiesOn } from '../lib/repeat';
import { getHoliday, ymdKey } from '../lib/calendarKit/holidays';
import { getSolarTerm } from '../lib/calendarKit/solarTerms';
import { localizeLeap, lunarShortText, showsLunarFor } from '../lib/calendarKit/lunar';
import { getLang } from '../lib/i18n/lang';
import type { ScheduleRecord } from '../lib/storage';
import { shiftOn, type ShiftData } from '../lib/shiftImport';
import { useCloseOnRinging } from '../lib/useCloseOnRinging';

export function DaySheet({
  day,
  records,
  compact,
  shifts = null,
  onClose,
  onOpen,
  onAppend,
  onFixDate,
  onAdd,
}: {
  day: Date | null;
  records: ScheduleRecord[];
  compact: boolean;
  /** 교대알람에서 가져온 근무표 */
  shifts?: ShiftData | null;
  onClose: () => void;
  onOpen: (r: ScheduleRecord) => void;
  onAppend: (r: ScheduleRecord) => void;
  onFixDate: (r: ScheduleRecord) => void;
  onAdd: (d: Date) => void;
}) {
  // 1.2.9 AlarmKit 울림 카드가 뜰 때 닫는다(lib/ringingModals.ts — 열린 채면 iOS가 카드를 못 띄운다). 훅이라 조건부 return보다 먼저
  useCloseOnRinging(!!day, onClose);
  const C = useTheme();
  const { t } = useT();
  const s = useMemo(() => makeStyles(C), [C]);
  const insets = useSafeAreaInsets();
  // 반복 일정은 그날 회차가 있을 때만 그날 사본(id 그대로)으로 보인다 — 기준 날짜에 한 번만 보이지 않게
  const items = useMemo(() => (day
    ? [...schedulesOn(records.filter((r) => !isRepeating(r)), day), ...repeatCopiesOn(records, day)]
        .sort((a, b) => (a.scheduleAt ?? 0) - (b.scheduleAt ?? 0))
    : []), [records, day]);
  if (!day) return null;
  const rel = relativeDayLabel(day);
  const hol = getHoliday(day);
  const lunar = showsLunarFor(getLang()) ? localizeLeap(lunarShortText(day), getLang()) : ''; // 한국어·중국어에서만
  // 절기·삼복(한국어 화면에서만) — 달력 칸은 음력을 켰을 때만 보이니 날짜 시트에서는 늘 보여 준다
  const term = getSolarTerm(ymdKey(day));
  const shift = shiftOn(shifts, day);
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={s.back} activeOpacity={1} onPress={onClose} accessibilityLabel={t('닫기')} />
      <View style={[s.sheet, { paddingBottom: 16 + insets.bottom }]}>
        <View style={s.grab} />
        <View style={s.head}>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{rel ? `${rel} · ` : ''}{formatDayHeader(day)}</Text>
            {shift ? (
              <Text style={[s.sub, { color: shift.color, fontWeight: '700' }]}>{t('교대알람 근무: {name}', { name: shift.label })}</Text>
            ) : null}
            {(hol || lunar || term) ? (
              <Text style={s.sub}>
                {/* 안쪽은 react-native Text — 앱 Text를 겹치면 글자 배율이 두 번 곱해진다 */}
                {hol ? <RNText style={{ color: C.red, fontWeight: '700' }}>{hol}</RNText> : null}
                {[hol ? '' : null, lunar ? t('음력 {d}', { d: lunar }) : null, term ?? null].filter((x) => x != null).join('  ')}
              </Text>
            ) : null}
          </View>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityRole="button">
            <Text style={s.close}>{t('닫기')}</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ paddingBottom: 8 }}>
          {items.length === 0 && <Text style={s.empty}>{t('이 날은 일정이 없어요')}</Text>}
          {items.map((r) => (
            <ScheduleCard key={r.id} item={r} compact={compact} onPress={onOpen} onAppend={onAppend} onFixDate={onFixDate} />
          ))}
        </ScrollView>
        <TouchableOpacity style={s.add} onPress={() => onAdd(day)} activeOpacity={0.75} accessibilityRole="button" testID="day-add">
          <Text style={s.addText}>{t(items.length ? '＋ 다른 일정 추가' : '＋ 이 날 일정 추가')}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 16, paddingTop: 8 },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: C.border, marginBottom: 10 },
  head: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  title: { color: C.text, fontSize: 18, fontWeight: '700' },
  sub: { color: C.textSub, fontSize: 13, marginTop: 3 },
  close: { color: C.accent, fontSize: 15, fontWeight: '600' },
  empty: { color: C.textDim, fontSize: 14, textAlign: 'center', paddingVertical: 24 },
  add: { marginTop: 6, paddingVertical: 14, borderRadius: 14, alignItems: 'center', backgroundColor: C.surfaceHigh },
  addText: { color: C.accent, fontSize: 15, fontWeight: '700' },
});
