// 편집기(새 일정·내용 추가): 녹음 중 파형·실시간 글 표시, 키보드가 올라오면 날짜·시간 칸 접기, 내용 칸 최소 높이.
// 있는 일정 고치기(말로 덧붙이기·정하기·내용만 고치기)는 일정 화면 팝업으로 옮겨 ScheduleDetailMerged.test.tsx에서 본다.
import { Alert, Keyboard } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import type { ScheduleRecord } from '../../lib/storage';

jest.mock('expo-audio', () => ({
  useAudioPlayer: () => ({ play: jest.fn(), pause: jest.fn(), seekTo: jest.fn(), replace: jest.fn() }),
  useAudioPlayerStatus: () => ({ currentTime: 0, duration: 0, playing: false, didJustFinish: false }),
}));
jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: { start: jest.fn(), stop: jest.fn(), abort: jest.fn() },
  useSpeechRecognitionEvent: jest.fn(),
}));
jest.mock('../../lib/useVoiceRecorder', () => {
  const voice = {
    recorderState: { isRecording: false, durationMillis: 0, metering: -20 },
    liveText: '',
    listening: false,
    fileRecording: true,
    start: jest.fn(async () => {}),
    stop: jest.fn(async () => ({ uri: 'file:///a.m4a', transcript: '약국 들르기', durationSec: 3, segments: [] })),
    cancel: jest.fn(async () => {}),
  };
  return { useVoiceRecorder: () => voice, __voice: voice };
});
const mockVoice = jest.requireMock('../../lib/useVoiceRecorder').__voice;

import { ScheduleEditor } from '../ScheduleEditor';
import { ThemeProvider } from '../../lib/theme';
import { StyleSheet } from 'react-native';

const record: ScheduleRecord = {
  id: 'r1', uri: '', durationSec: 0, transcript: '치과 예약', content: '치과 예약',
  scheduleAt: Date.now() + 3_600_000, scheduleDisplay: '', hasDate: true, hasTime: true,
  alarmMode: 'both', createdAt: 1,
};
const base = {
  visible: true, record, defaultDate: new Date(Date.now() + 86_400_000), markedDays: new Set<string>(),
  onSave: jest.fn(), onAppend: jest.fn(), onClose: jest.fn(),
};

beforeEach(() => {
  mockVoice.liveText = '';
  mockVoice.listening = false;
  mockVoice.recorderState = { isRecording: false, durationMillis: 0, metering: -20 };
});

describe('내용 추가 녹음', () => {
  test('마이크를 누르면 바로 "준비 중…"이 보이고, 인식이 시작되면 "지금 말씀하세요"와 실시간 글이 입력 칸에 보인다', async () => {
    const view = await render(<ScheduleEditor {...base} appendMode />);
    const input = view.getByPlaceholderText('이어붙일 내용을 말하거나 입력하세요');
    await fireEvent.press(view.getByTestId('editor-mic'));
    expect(mockVoice.start).toHaveBeenCalled();
    expect(view.getByText('준비 중…')).toBeTruthy();

    mockVoice.listening = true;
    mockVoice.liveText = '약국 들르기';
    mockVoice.recorderState = { isRecording: true, durationMillis: 2000, metering: -10 };
    await view.rerender(<ScheduleEditor {...base} appendMode />);
    expect(view.getByText(/지금 말씀하세요 · 0:02/)).toBeTruthy();
    expect(input.props.value).toBe('약국 들르기'); // 멈추기 전에도 글이 보인다
    expect(input.props.editable).toBe(false);

    await fireEvent.press(view.getByTestId('editor-mic'));
    expect(input.props.value).toBe('약국 들르기');
    expect(input.props.editable).toBe(true);
  });
});

describe('녹음 중 [취소] (1.2.8)', () => {
  test('녹음 중에만 보이고, 누르면 녹음과 받아 적은 글을 버리고 녹음 전 글로 돌아간다', async () => {
    const view = await render(<ScheduleEditor {...base} appendMode />);
    const input = view.getByPlaceholderText('이어붙일 내용을 말하거나 입력하세요');
    await fireEvent.changeText(input, '미리 쓴 글');
    expect(view.queryByTestId('editor-mic-cancel')).toBeNull();
    await fireEvent.press(view.getByTestId('editor-mic'));
    mockVoice.listening = true;
    mockVoice.liveText = '버릴 말';
    await view.rerender(<ScheduleEditor {...base} appendMode />);
    expect(view.getByPlaceholderText('말씀하시면 여기에 바로 적혀요').props.value).toBe('미리 쓴 글 버릴 말');
    mockVoice.stop.mockClear();
    await fireEvent.press(view.getByTestId('editor-mic-cancel'));
    expect(mockVoice.cancel).toHaveBeenCalled();
    expect(mockVoice.stop).not.toHaveBeenCalled(); // [■ 완료]가 같이 눌리지 않는다
    mockVoice.liveText = '';
    await view.rerender(<ScheduleEditor {...base} appendMode />);
    expect(view.queryByTestId('editor-mic-cancel')).toBeNull();
    expect(view.getByText('눌러서 말하기')).toBeTruthy();
    const after = view.getByPlaceholderText('이어붙일 내용을 말하거나 입력하세요');
    expect(after.props.value).toBe('미리 쓴 글'); // 아무것도 덧붙지 않는다
    expect(after.props.editable).toBe(true);
  });

  test('다시 녹음하다 [취소]하면 앞 녹음과 그 글이 되돌아온다', async () => {
    const onSave = jest.fn();
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const view = await render(<ScheduleEditor {...base} record={null} onSave={onSave} />);
    await fireEvent.press(view.getByTestId('editor-mic'));
    await fireEvent.press(view.getByTestId('editor-mic')); // '약국 들르기' 받아 적음
    await fireEvent.press(view.getByTestId('editor-mic'));
    const buttons = alert.mock.calls[0][2] as Array<{ text: string; onPress?: () => void }>;
    await act(async () => { await buttons.find((b) => b.text === '다시 녹음')!.onPress!(); });
    expect(view.getByTestId('editor-mic-cancel')).toBeTruthy();
    await fireEvent.press(view.getByTestId('editor-mic-cancel'));
    await fireEvent.press(view.getByText('저장'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ content: '약국 들르기' }));
    alert.mockRestore();
  });

  test('[취소]는 막대와 같은 높이·간격 12, 글자 폭을 따르는 최소 96 (시안 값)', async () => {
    const view = await render(<ScheduleEditor {...base} appendMode />);
    await fireEvent.press(view.getByTestId('editor-mic'));
    const st = StyleSheet.flatten(view.getByTestId('editor-mic-cancel').props.style) as Record<string, unknown>;
    expect(st).toMatchObject({ minWidth: 96, paddingHorizontal: 16, flexShrink: 0, minHeight: 54, borderRadius: 16 });
    expect(st.width).toBeUndefined(); // 폭 고정 금지
  });
});

describe('새 일정 화면의 마이크', () => {
  test('말한 녹음을 함께 넘겨 메인 녹음으로 저장되게 한다 (글만 저장돼 ▶가 없던 문제)', async () => {
    const onSave = jest.fn();
    const view = await render(<ScheduleEditor {...base} record={null} onSave={onSave} />);
    await fireEvent.press(view.getByTestId('editor-mic'));
    expect(mockVoice.start).toHaveBeenCalled();
    await fireEvent.press(view.getByTestId('editor-mic'));
    await fireEvent.press(view.getByText('저장'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      content: '약국 들르기',
      capture: expect.objectContaining({ uri: 'file:///a.m4a', durationSec: 3, transcript: '약국 들르기' }),
    }));
  });

});

describe('새 일정 화면에는 들을 녹음이 없다', () => {
  test('"▶ 녹음 듣기"가 보이지 않는다(있는 일정의 녹음은 일정 화면에서 그대로 듣는다)', async () => {
    const view = await render(<ScheduleEditor {...base} record={null} />);
    expect(view.queryByText('▶ 녹음 듣기')).toBeNull();
  });
});

describe('지난 시각 저장과 날짜 미정 녹음 정하기', () => {
  test('지난 시각으로 저장하려 하면 알람이 울리지 않는다고 묻고, "그대로 저장"을 눌러야 저장된다', async () => {
    const onSave = jest.fn();
    const spy = jest.spyOn(Alert, 'alert');
    const view = await render(<ScheduleEditor {...base} record={null} defaultDate={new Date(Date.now() - 2 * 86_400_000)} onSave={onSave} />);
    await fireEvent.changeText(view.getByPlaceholderText('할 일을 입력하세요'), '지난 일');
    await fireEvent.press(view.getByText('저장'));
    expect(onSave).not.toHaveBeenCalled();
    expect(spy.mock.calls[0][0]).toBe('지난 시각이에요');
    await act(async () => { (spy.mock.calls[0][2] as any)[1].onPress(); });
    expect(onSave).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

});

describe('말하기 막대', () => {
  test('입력 칸 위에 "눌러서 말하기" 막대가 크게 보이고, 녹음 중에는 같은 자리가 "■ 완료"로 바뀐다', async () => {
    const view = await render(<ScheduleEditor {...base} record={null} />);
    expect(view.getByText('눌러서 말하기')).toBeTruthy();
    await fireEvent.press(view.getByText('눌러서 말하기'));
    expect(view.getByText('■ 완료')).toBeTruthy();
    expect(view.queryByText('눌러서 말하기')).toBeNull();
    await fireEvent.press(view.getByText('■ 완료'));
    expect(view.getByText('눌러서 말하기')).toBeTruthy();
  });
});

describe('같은 화면에서 다시 녹음', () => {
  const pressAgain = async () => {
    // 확인 창의 '다시 녹음'을 누른 것으로 처리
    const spy = jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, btns) => { btns?.[1]?.onPress?.(); });
    return spy;
  };

  test('확인 창을 거쳐 앞 녹음과 그 글을 새 녹음으로 바꾼다 (글과 녹음이 어긋나지 않게)', async () => {
    const onSave = jest.fn();
    const view = await render(<ScheduleEditor {...base} record={null} onSave={onSave} />);
    await fireEvent.press(view.getByTestId('editor-mic'));
    await fireEvent.press(view.getByTestId('editor-mic')); // 첫 녹음: '약국 들르기'
    const spy = await pressAgain();
    mockVoice.stop.mockResolvedValueOnce({ uri: 'file:///b.m4a', transcript: '우유 사기', durationSec: 2, segments: [] });
    await fireEvent.press(view.getByTestId('editor-mic'));
    expect(spy).toHaveBeenCalled();
    await act(async () => {});
    await fireEvent.press(view.getByTestId('editor-mic'));
    spy.mockRestore();
    await fireEvent.press(view.getByText('저장'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      content: '우유 사기',
      capture: expect.objectContaining({ uri: 'file:///b.m4a', transcript: '우유 사기' }),
    }));
  });

  test('다시 한 녹음에서 아무 말도 못 알아들으면 앞 녹음과 글을 되돌린다', async () => {
    const onSave = jest.fn();
    const view = await render(<ScheduleEditor {...base} record={null} onSave={onSave} />);
    await fireEvent.press(view.getByTestId('editor-mic'));
    await fireEvent.press(view.getByTestId('editor-mic'));
    const spy = await pressAgain();
    mockVoice.stop.mockResolvedValueOnce({ uri: 'file:///b.m4a', transcript: '', durationSec: 1, segments: [] });
    await fireEvent.press(view.getByTestId('editor-mic'));
    await act(async () => {});
    await fireEvent.press(view.getByTestId('editor-mic'));
    spy.mockRestore();
    await fireEvent.press(view.getByText('저장'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      content: '약국 들르기',
      capture: expect.objectContaining({ uri: 'file:///a.m4a', transcript: '약국 들르기' }),
    }));
  });

  test('정지가 실패해도 "녹음 중"에 갇히지 않는다', async () => {
    const view = await render(<ScheduleEditor {...base} record={null} />);
    await fireEvent.press(view.getByTestId('editor-mic'));
    mockVoice.stop.mockRejectedValueOnce(new Error('boom'));
    await fireEvent.press(view.getByTestId('editor-mic'));
    expect(view.queryByText('준비 중…')).toBeNull();
    expect(view.getByPlaceholderText('할 일을 입력하세요').props.editable).toBe(true);
  });
});

describe('키보드', () => {
  test('키보드가 올라오면 날짜·시간·알림 칸을 접고 "입력 완료"를 보여준다. 내려가면 다시 편다', async () => {
    const listeners: Record<string, () => void> = {};
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((ev: string, fn: () => void) => {
      listeners[ev] = fn;
      return { remove: () => {} };
    }) as never);
    const view = await render(<ScheduleEditor {...base} record={null} />);
    expect(view.getByText('시간')).toBeTruthy();
    await act(async () => { (listeners.keyboardWillShow ?? listeners.keyboardDidShow)(); });
    expect(view.queryByText('시간')).toBeNull();
    expect(view.queryByText('알림')).toBeNull();
    expect(view.getByText('입력 완료')).toBeTruthy();
    expect(view.getByPlaceholderText('할 일을 입력하세요')).toBeTruthy();
    await act(async () => { (listeners.keyboardWillHide ?? listeners.keyboardDidHide)(); });
    expect(view.getByText('시간')).toBeTruthy();
    jest.restoreAllMocks();
  });
});

describe('내용 칸 높이 (한 줄로 찌그러지던 문제)', () => {
  const minH = (view: Awaited<ReturnType<typeof render>>) =>
    (StyleSheet.flatten(view.getByTestId('editor-content').props.style) as { minHeight: number }).minHeight;
  test('보통 글씨: 내용 칸이 최소 4줄 높이를 지키고, 화면 전체가 스크롤된다', async () => {
    const view = await render(<ScheduleEditor {...base} record={null} />);
    expect(minH(view)).toBeGreaterThanOrEqual(4 * 24);
    expect(view.getByTestId('editor-scroll')).toBeTruthy();
    // 날짜·시간 칸과 내용 칸이 한 스크롤 안에 함께 있다(모자라면 함께 밀린다)
    expect(view.getByTestId('editor-scroll')).toContainElement(view.getByTestId('editor-content'));
    expect(view.getByTestId('editor-scroll')).toContainElement(view.getByText('시간'));
  });
  test('아주 큰 글씨: 최소 높이도 글씨 배율만큼 커진다', async () => {
    const view = await render(<ThemeProvider initial={{ fontScale: 'xlarge' }}><ScheduleEditor {...base} record={null} /></ThemeProvider>);
    expect(minH(view)).toBeGreaterThanOrEqual(Math.round(4 * 24 * 1.45));
  });
  test('내용 추가 화면도 같은 최소 높이', async () => {
    const view = await render(<ScheduleEditor {...base} appendMode />);
    expect(minH(view)).toBeGreaterThanOrEqual(4 * 24);
  });
});

// 1.2.8: '준비 중…'(인식기 시작 대기)이 8초를 넘으면 안내와 [설정 열기] — 사진첩 MicStuck을 가져옴
describe('마이크 멈춤 안내', () => {
  afterEach(() => jest.useRealTimers());
  test('8초가 지나도 마이크가 안 열리면 안내와 [설정 열기]가 보이고, 열리면 사라진다', async () => {
    jest.useFakeTimers();
    const view = await render(<ScheduleEditor {...base} appendMode />);
    await fireEvent.press(view.getByTestId('editor-mic'));
    expect(view.getByText('준비 중…')).toBeTruthy();
    await act(async () => { jest.advanceTimersByTime(7900); });
    expect(view.queryByTestId('mic-stuck')).toBeNull();
    await act(async () => { jest.advanceTimersByTime(200); });
    expect(view.getByTestId('mic-stuck')).toBeTruthy();
    expect(view.getByText(/마이크가 열리지 않아요/)).toBeTruthy();
    expect(view.getByText(/설정 열기/)).toBeTruthy();

    mockVoice.listening = true;
    mockVoice.recorderState = { isRecording: true, durationMillis: 9000, metering: -10 };
    await view.rerender(<ScheduleEditor {...base} appendMode />);
    expect(view.queryByTestId('mic-stuck')).toBeNull();
    expect(view.getByText(/지금 말씀하세요/)).toBeTruthy();
  });
  test('곧 열리면(8초 전) 안내가 뜨지 않는다', async () => {
    jest.useFakeTimers();
    const view = await render(<ScheduleEditor {...base} appendMode />);
    await fireEvent.press(view.getByTestId('editor-mic'));
    await act(async () => { jest.advanceTimersByTime(1000); });
    mockVoice.listening = true;
    await view.rerender(<ScheduleEditor {...base} appendMode />);
    await act(async () => { jest.advanceTimersByTime(20000); });
    expect(view.queryByTestId('mic-stuck')).toBeNull();
  });
});
