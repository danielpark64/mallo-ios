// ─── iOS AlarmKit 앱 안 울림 카드 (1.2.9, 고친버그-공통 87 ②) ────────────────────────────────────────
// 시안: docs/mockup-1.2.9-ios-ring-card.html(디자인 창, 12-12 사용자 "시안대로해") — 값표를 그대로 옮겼다.
// 울리는 중 앱을 열면 시스템 끄기 화면이 사라질 수 있어 앱 안에 [끄기]·[5분 후 다시]를 띄운다. 모양은 Android 울림 화면과 같다.
// - 화면 전체 덮개(뒤는 안 눌림). 닫는 길은 [끄기]·[5분 후 다시] 둘뿐(뒤로·바깥 누르기로 안 닫힘).
// - 라이트·다크 같은 어두운 카드. 글은 앱 글자 크기(AppText)만 따르고 시스템 글자 크기는 더하지 않는다.
// - 띄울지·언제 띄울지는 App.tsx의 lib/useRingCardGate(열린 창 닫기 → 띄우기 → 안 뜨면 다시)가 정한다.
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Modal, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';

import { Text } from './AppText';
import { SlideToStop } from './SlideToStop';
import type { RingCardModel } from '../lib/alarmKitRingCard';
import { useFontScale } from '../lib/theme';

const ICON = require('../assets/icon.png');

interface Props {
  /** 화면에 올릴지(관문이 정한 값) */
  visible: boolean;
  /** 보일 글 — visible이 꺼진 뒤에도 사라지는 0.15초 동안은 마지막 글을 보인다 */
  model: RingCardModel | null;
  onStop: () => void;
  onSnooze: () => void;
  /** 실제로 화면에 떴을 때(관문이 안 뜬 것을 알아채 다시 띄우는 데 쓴다) */
  onShow?: () => void;
}

export function AlarmKitRingCard({ visible, model, onStop, onSnooze, onShow }: Props) {
  const { scale } = useFontScale();
  const { width, height } = useWindowDimensions();
  const big = scale >= 1.3;
  // 일정 글 줄 수: 4줄, 큰 글자(1.3배 이상)이거나 화면 높이 700 미만이면 2줄. 그래도 카드가 넘치면 1줄까지 줄인다(아래 onLayout)
  const baseLines = big || height < 700 ? 2 : 4;
  const [lines, setLines] = useState(baseLines);
  useEffect(() => { setLines(baseLines); }, [baseLines, model?.body]);

  // 나타남 0.2초(투명 → 보임, 96% → 100%), 사라짐 0.15초 — 사라지는 동안은 Modal을 그대로 두고 마지막 글을 보인다
  const anim = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  const lastModel = useRef<RingCardModel | null>(model);
  if (model) lastModel.current = model;
  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(anim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    } else {
      Animated.timing(anim, { toValue: 0, duration: 150, useNativeDriver: true }).start(({ finished }) => { if (finished) setMounted(false); });
    }
  }, [visible, anim]);

  // 두 번 눌림 막기 — 새로 뜰 때마다 다시 누를 수 있게
  const pressed = useRef(false);
  useEffect(() => { if (visible) pressed.current = false; }, [visible, model?.body, model?.time]);
  const press = (fn: () => void) => () => { if (pressed.current) return; pressed.current = true; fn(); };

  const m = model ?? lastModel.current;
  const cardW = Math.min(width * 0.84, 400);
  const s = styles;
  if (!mounted || !m) return null;

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={() => {}} onShow={onShow} testID="akRingModal">
      <Animated.View style={[s.dim, { opacity: anim }]} accessibilityViewIsModal>
        <Animated.View
          style={[s.card, { width: cardW, maxHeight: height - 32, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }]}
          onLayout={(e) => { if (e.nativeEvent.layout.height > height - 32 && lines > 1) setLines(lines - 1); }}
          testID="akRingCard"
        >
          <View style={s.appRow}>
            <Image source={ICON} style={s.icon} />
            <Text style={s.appName} numberOfLines={1} allowFontScaling={false}>{m.app}</Text>
          </View>
          {m.band && (
            <View style={[s.band, { backgroundColor: m.band.now ? '#f59e0b' : '#3b82f6' }]}>
              <Text style={[s.bandTxt, { color: m.band.now ? '#1a1300' : '#ffffff' }]} numberOfLines={1} allowFontScaling={false}>{m.band.text}</Text>
            </View>
          )}
          {m.time ? (
            <Text style={s.time} numberOfLines={1} allowFontScaling={false}>
              {m.period && m.periodFirst ? <Text style={s.period} allowFontScaling={false}>{m.period} </Text> : null}
              {m.time}
              {m.period && !m.periodFirst ? <Text style={s.period} allowFontScaling={false}> {m.period}</Text> : null}
            </Text>
          ) : null}
          {m.date ? <Text style={s.date} numberOfLines={1} allowFontScaling={false}>{m.date}</Text> : null}
          {m.body ? <Text style={s.body} numberOfLines={lines} allowFontScaling={false}>{m.body}</Text> : null}
          {/* 1.2.9 고친버그 89(사용자 "응 밀어로 고쳐", 디자인 결정 84): [끄기]는 밀어서만 — 잠금 화면 알람을 눌러 Face ID로 열린 앱 위에서
              이어진 손가락이 닿기만 해도 꺼지던 위험. 누르기 한 번으로 끄는 길을 다시 만들지 말 것 */}
          <View style={s.slideWrap}>
            <SlideToStop onStop={press(onStop)} label={m.slide} />
          </View>
          <TouchableOpacity
            style={s.snz}
            onPress={press(onSnooze)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={m.snooze}
            testID="akRingSnooze"
          >
            <Text style={[s.snzTxt, { fontSize: 16 / scale }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} allowFontScaling={false}>{m.snooze}</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: { flex: 1, backgroundColor: 'rgba(5,8,20,0.55)', alignItems: 'center', justifyContent: 'center' },
  card: {
    borderRadius: 26, paddingTop: 22, paddingHorizontal: 18, paddingBottom: 20, alignItems: 'center', overflow: 'hidden',
    backgroundColor: '#0b1026',
    experimental_backgroundImage: 'radial-gradient(120% 90% at 50% 0%, #27325f 0%, #0b1026 100%)',
    boxShadow: '0px 20px 50px rgba(0,0,0,0.5)',
  },
  appRow: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 20, height: 20, borderRadius: 5, marginRight: 7 },
  appName: { fontSize: 13, fontWeight: '600', color: '#b8c4ff', flexShrink: 1 },
  band: { marginTop: 10, borderRadius: 12, paddingVertical: 5, paddingHorizontal: 12, maxWidth: '100%' },
  bandTxt: { fontSize: 12, fontWeight: '700' },
  time: { marginTop: 8, fontSize: 38, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
  period: { fontSize: 38 * 0.45, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  date: { marginTop: 2, fontSize: 12, color: '#aaaabb', maxWidth: '100%' },
  body: { marginTop: 10, fontSize: 16, lineHeight: 16 * 1.15, color: '#ffffff', textAlign: 'center', alignSelf: 'stretch' },
  // 밀어서 끄기 길(카드 폭, 가장 넓을 때 360 — SlideToStop) — 옛 끄기 원 자리
  slideWrap: { alignSelf: 'stretch', alignItems: 'center', marginTop: 28 },
  // 5분 후 다시: 길 아래 16, 높이 52 테두리 단추, 글자 16(디자인 메모)
  snz: {
    marginTop: 16, alignSelf: 'center', maxWidth: 360, width: '100%', height: 52, borderRadius: 26,
    borderWidth: 1.5, borderColor: 'rgba(184,196,255,0.45)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16,
  },
  snzTxt: { fontWeight: '600', color: '#b8c4ff', textAlign: 'center' },
});
