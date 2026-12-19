// ─── 밀어서 끄기 (1.2.9, 고친버그-공통 89 — 사용자 "응 밀어로 고쳐") ────────────────────────────────────────
// 교대알람 1.6.6 src/components/SlideToStop.tsx(8bee73b)를 그대로 가져와 색만 세이람 파랑으로 바꿨다(디자인 창 결정 84, 새 시안 없음).
// 잠금 화면 알람을 누르면 Face ID로 바로 풀리며 앱이 열리고, 이어진 손가락이 누르기 한 번짜리 [끄기]를 쳐서 알람을 놓쳤다(교대알람).
// ⚠️ 누르기 한 번으로 끄는 길을 다시 만들지 말 것(lib/__tests__/slideToStop.test.ts). 끄는 판정은 lib/ringCard.slideStopDone 한 곳.
// 바꾼 곳: 아이콘 라이브러리(Feather)가 없어 ›는 선 두 개(테두리 돌린 네모)로 그림 · 색(#3b82f6·#b8c4ff) · 가장 큰 글자에서 길 72/손잡이 64
//          · 글자는 앱 글자 크기를 따르지 않음(카드의 다른 글처럼 고정 15) · 카드 폭을 따르되 가장 넓을 때 360.
// 가벼움 우선 — 라이브러리·블러 없이 PanResponder + Animated(네이티브 드라이버는 위치만).
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, LayoutChangeEvent, PanResponder, StyleSheet, View } from 'react-native';

import { Text } from './AppText';
import { slideStopDone, slideStopProgress } from '../lib/ringCard';
import { useFontScale } from '../lib/theme';

const PAD = 4; // 길 안쪽 여백

interface Props {
  onStop: () => void;
  /** 길 안 글자("밀어서 끄기", 앱 언어) — 화면 읽기 이름도 같다 */
  label: string;
}

export function SlideToStop({ onStop, label }: Props) {
  const { fontScale, scale } = useFontScale();
  const H = fontScale === 'xlarge' ? 72 : 64; // 가장 큰 글자에서는 길 72·손잡이 64(디자인 메모)
  const KNOB = H - PAD * 2;

  const x = useRef(new Animated.Value(0)).current;
  const travelRef = useRef(0);
  const doneRef = useRef(false);
  const [travel, setTravel] = useState(0);
  // 교대알람 12-10 사용자 "두 번 탭해도 안 꺼져" — 화면 읽기(VoiceOver)는 밀기를 못 하고, 두 번 탭이 activate 대신
  // 가운데 터치로 오기도 한다. 화면 읽기가 켜졌을 땐 닿기만으로 끈다(이때 한 번 닿기는 초점만 옮겨 잘못 꺼질 일이 없다).
  const srRef = useRef(false);
  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then((v) => { srRef.current = v; }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', (v) => { srRef.current = v; });
    return () => sub.remove();
  }, []);

  const back = () => Animated.spring(x, { toValue: 0, useNativeDriver: true, bounciness: 6 }).start();

  // 끄기 한 곳 — 밀기·화면 읽기 터치·activate 동작이 겹쳐 와도 한 번만(doneRef)
  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    Animated.timing(x, { toValue: travelRef.current, duration: 90, useNativeDriver: true }).start(() => {
      onStop();
      // 끄기가 실패해 카드가 다시 뜨면 처음 자리에서 다시 밀 수 있게
      doneRef.current = false;
      x.setValue(0);
    });
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_e, g) => {
      if (doneRef.current) return;
      x.setValue(slideStopProgress(g.dx, travelRef.current) * travelRef.current);
    },
    onPanResponderRelease: (_e, g) => {
      if (doneRef.current) return;
      if (srRef.current || slideStopDone(g.dx, g.dy, travelRef.current)) finishRef.current();
      else back();
    },
    onPanResponderTerminate: () => { if (!doneRef.current) back(); },
  })).current;

  const onLayout = (e: LayoutChangeEvent) => {
    const t = Math.max(0, e.nativeEvent.layout.width - PAD * 2 - KNOB);
    travelRef.current = t;
    setTravel(t);
  };

  const labelOpacity = travel > 0
    ? x.interpolate({ inputRange: [0, travel * 0.4], outputRange: [1, 0], extrapolate: 'clamp' })
    : 1;

  return (
    <View
      style={[s.track, { height: H, borderRadius: H / 2 }]}
      onLayout={onLayout}
      accessible
      accessibilityRole="button" /* adjustable은 "위아래로 쓸어 조절"로 안내해 헷갈림 — 화면 읽기는 두 번 탭(activate)으로 끈다 */
      accessibilityLabel={label}
      accessibilityActions={[{ name: 'activate', label }]}
      onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === 'activate') finish(); }}
      testID="akRingSlide"
      {...pan.panHandlers}
    >
      <Animated.View pointerEvents="none" style={[s.labelWrap, { left: KNOB + PAD * 2, opacity: labelOpacity }]}>
        {/* AppText는 앱 글자 배율을 곱하므로 나눠서 15로 고정 */}
        <Text style={[s.label, { fontSize: 15 / scale }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} allowFontScaling={false}>{label}</Text>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[s.knob, { width: KNOB, height: KNOB, borderRadius: KNOB / 2, transform: [{ translateX: x }] }]}>
        <View style={s.chev} />
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  track: { alignSelf: 'center', maxWidth: 360, width: '100%', backgroundColor: 'rgba(59,130,246,0.2)', justifyContent: 'center', padding: PAD },
  labelWrap: { position: 'absolute', right: PAD * 3, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  label: { fontWeight: '700', color: '#b8c4ff', textAlign: 'center' },
  knob: {
    backgroundColor: '#3b82f6', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#3b82f6', shadowOpacity: 0.45, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 8,
  },
  // › (28 크기 상당): 위·오른쪽 테두리만 있는 네모를 45도 돌림
  chev: { width: 12, height: 12, borderTopWidth: 3, borderRightWidth: 3, borderColor: '#ffffff', borderRadius: 1, transform: [{ rotate: '45deg' }], marginLeft: -3 },
});
