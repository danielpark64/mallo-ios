// 1.2.9 iOS AlarmKit 앱 안 울림 카드 — 시안(docs/mockup-1.2.9-ios-ring-card.html) 글·버튼·큰 글자 규칙
import { StyleSheet } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';

import { AlarmKitRingCard } from '../AlarmKitRingCard';
import { ringCardModel, ringDateText, ringTimeParts } from '../../lib/alarmKitRingCard';
import type { AlarmKitRinging } from '../../lib/alarmKitRinging';
import { setCurrentLang } from '../../lib/i18n/lang';
import { ThemeProvider } from '../../lib/theme';

const AT = new Date(2026, 11, 12, 15, 0).getTime(); // 12월 12일 토요일 오후 3시
const NOW = AT + 30_000;
const ring = (o: Partial<AlarmKitRinging> = {}): AlarmKitRinging => ({
  ids: ['U1'], alarmRecordIds: ['r1'], alarmRecordId: 'r1', recordId: 'r1', title: '치과 정기 검진', at: AT, preMinutes: null, again: false, ...o,
});
const records = [{ id: 'r1', content: '치과 정기 검진', scheduleAt: AT }];

afterEach(() => setCurrentLang('ko'));

describe('ringCardModel (글)', () => {
  it('한국어 정각: 주황 띠 "지금 · 일정 시간", 오후는 따로, 오늘 · 날짜', () => {
    setCurrentLang('ko');
    const m = ringCardModel(ring(), records, NOW, 'ko', false);
    expect(m.app).toBe('세이람');
    expect(m.band).toEqual({ text: '지금 · 일정 시간', now: true });
    expect(m.period).toBe('오후');
    expect(m.periodFirst).toBe(true);
    expect(m.time).toBe('3:00');
    expect(m.date).toBe('오늘 · 12월 12일 토요일');
    expect(m.body).toBe('치과 정기 검진');
    expect([m.stop, m.snooze, m.slide]).toEqual(['끄기', '5분 후 다시', '밀어서 끄기']);
  });
  it('미리 알림은 파랑 "30분 전 알림" + 일정 시각, 다시 울림은 "다시 알림"', () => {
    setCurrentLang('ko');
    const pre = ringCardModel(ring({ alarmRecordId: 'r1#pre30', preMinutes: 30, at: AT - 30 * 60_000 }), records, AT - 30 * 60_000, 'ko', false);
    expect(pre.band).toEqual({ text: '30분 전 알림', now: false });
    expect(pre.time).toBe('3:00');
    expect(ringCardModel(ring({ again: true }), records, NOW, 'ko', false).band).toEqual({ text: '다시 알림', now: false });
  });
  it('24시간 기기는 오전/오후 없이, 독일어 문구', () => {
    setCurrentLang('de');
    const m = ringCardModel(ring(), records, NOW, 'de', true);
    expect(m.period).toBeNull();
    expect(m.time).toBe('15:00');
    expect(m.app).toBe('SayRam');
    expect(m.band?.now).toBe(true);
    expect(m.date.startsWith('Heute · ')).toBe(true);
    expect(m.snooze).toBe('In 5 Min. erneut');
    expect(m.slide).toBe('Zum Stoppen schieben');
  });
  it('영어 12시간은 PM을 뒤에', () => {
    expect(ringTimeParts(new Date(AT), 'en', false)).toEqual({ period: 'PM', time: '3:00', periodFirst: false });
  });
  it('기기 형식을 모르면 앱 언어 규칙으로', () => {
    expect(ringTimeParts(new Date(AT), 'ko', null)).toEqual({ period: '오후', time: '3:00', periodFirst: true });
  });
  it('내일이면 "내일 · ", 그 밖엔 날짜만', () => {
    expect(ringDateText(AT + 86_400_000, NOW, 'ko').startsWith('내일 · ')).toBe(true);
    expect(ringDateText(AT + 3 * 86_400_000, NOW, 'ko')).toBe('12월 15일 화요일');
  });
  it('일정을 못 찾으면 이름은 비고 울린 시각을 쓴다', () => {
    const m = ringCardModel(ring({ alarmRecordId: 'gone', title: '' }), records, NOW, 'ko', false);
    expect(m.body).toBe('');
    expect(m.time).toBe('3:00');
  });
});

describe('AlarmKitRingCard (화면)', () => {
  const model = () => ringCardModel(ring(), records, NOW, 'ko', false);
  it('글이 보이고, [끄기]는 누르기로는 안 꺼지고(밀어서만) 화면 읽기 두 번 탭(activate)으로 꺼진다 — 한 번만', async () => {
    const stop = jest.fn();
    const snooze = jest.fn();
    const v = await render(<AlarmKitRingCard visible model={model()} onStop={stop} onSnooze={snooze} />);
    expect(v.getByText('지금 · 일정 시간')).toBeTruthy();
    expect(v.getByText('오늘 · 12월 12일 토요일')).toBeTruthy();
    expect(v.getByText('치과 정기 검진')).toBeTruthy();
    expect(v.queryByTestId('akRingStop')).toBeNull(); // 누르기 한 번짜리 끄기 원은 없다(고친버그 89)
    const slide = v.getByTestId('akRingSlide');
    expect(slide.props.accessibilityLabel).toBe('밀어서 끄기');
    expect(slide.props.accessibilityRole).toBe('button');
    expect(slide.props.onPress).toBeUndefined();
    await fireEvent.press(slide); // 닿기만 — 꺼지지 않는다
    expect(stop).not.toHaveBeenCalled();
    jest.useFakeTimers();
    await act(async () => { slide.props.onAccessibilityAction({ nativeEvent: { actionName: 'activate' } }); });
    await act(async () => { slide.props.onAccessibilityAction({ nativeEvent: { actionName: 'activate' } }); });
    await act(async () => { jest.advanceTimersByTime(500); });
    jest.useRealTimers();
    expect(stop).toHaveBeenCalledTimes(1);
    await fireEvent.press(v.getByTestId('akRingSnooze'));
    expect(snooze).not.toHaveBeenCalled(); // 이미 껐다 — 두 번 처리하지 않는다
  });
  it('[5분 후 다시]', async () => {
    const snooze = jest.fn();
    const v = await render(<AlarmKitRingCard visible model={model()} onStop={jest.fn()} onSnooze={snooze} />);
    await fireEvent.press(v.getByLabelText('5분 후 다시'));
    expect(snooze).toHaveBeenCalledTimes(1);
  });
  it('뒤로 가기(onRequestClose)로 닫히지 않는다 — 닫는 길은 두 버튼뿐', async () => {
    const stop = jest.fn();
    const snooze = jest.fn();
    const v = await render(<AlarmKitRingCard visible model={model()} onStop={stop} onSnooze={snooze} />);
    const modal = v.getByTestId('akRingModal');
    await act(async () => { modal.props.onRequestClose(); });
    expect(stop).not.toHaveBeenCalled();
    expect(snooze).not.toHaveBeenCalled();
    expect(v.getByTestId('akRingCard')).toBeTruthy();
  });
  it('보통 글자: 일정 글 4줄·밀기 길 64·[5분 후 다시] 높이 52', async () => {
    const v = await render(<AlarmKitRingCard visible model={model()} onStop={jest.fn()} onSnooze={jest.fn()} />);
    expect(v.getByText('치과 정기 검진').props.numberOfLines).toBe(4);
    expect(StyleSheet.flatten(v.getByTestId('akRingSlide').props.style).height).toBe(64);
    expect(StyleSheet.flatten(v.getByTestId('akRingSnooze').props.style).height).toBe(52);
  });
  it('아주 크게(1.45배): 일정 글 2줄·밀기 길 72', async () => {
    const v = await render(
      <ThemeProvider initial={{ fontScale: 'xlarge' }}>
        <AlarmKitRingCard visible model={model()} onStop={jest.fn()} onSnooze={jest.fn()} />
      </ThemeProvider>
    );
    expect(v.getByText('치과 정기 검진').props.numberOfLines).toBe(2);
    expect(StyleSheet.flatten(v.getByTestId('akRingSlide').props.style).height).toBe(72);
  });
  it('보이지 않으면 그리지 않는다', async () => {
    const v = await render(<AlarmKitRingCard visible={false} model={null} onStop={jest.fn()} onSnooze={jest.fn()} />);
    expect(v.queryByTestId('akRingCard')).toBeNull();
  });
});
