// 마이크 멈춤 안내 — 말하는 사진첩 1.4.0 ListenPanel.tsx(커밋 d435454)의 STUCK_MS·useMicStuck·MicStuck을 가져온 것.
// 바꾼 곳: 글자·색은 세이람 테마(useTheme·AppText·useT)로, 좁은 자리(편집기·자세히 화면의 한 줄 안내)용 compact 모양 추가.
// 세이람 녹음·인식 코드(lib/useVoiceRecorder.ts)는 그대로 두고, '준비 중…'(인식기 시작 대기)이 길어질 때 안내만 더한다.
import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './AppText';
import { useT } from '../lib/i18n';
import { MIC_STUCK, OPEN_SETTINGS } from '../lib/i18n/mic';
import { useTheme, type Palette } from '../lib/theme';

export const STUCK_MS = 8000;

// '준비 중…'에서 마이크가 이만큼 지나도 안 열리면 true(사진첩 2026-12-07: 미니에서 '준비 중'만 나오고 멈춤 —
// 인식기가 거절도 응답도 안 하면 영원히 기다렸다. 기다리는 곳에는 시간 제한과 대신할 것을 둔다 — 고친버그 69·73)
export function useMicStuck(waiting: boolean): boolean {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    setStuck(false);
    if (!waiting) return;
    const timer = setTimeout(() => setStuck(true), STUCK_MS);
    return () => clearTimeout(timer);
  }, [waiting]);
  return stuck;
}

// 마이크가 안 열릴 때 안내 + [설정 열기](녹음 창·편집기·자세히 화면이 같이 쓴다)
export function MicStuck({ compact = false }: { compact?: boolean }) {
  const C = useTheme();
  const s = useMemo(() => makeStyles(C), [C]);
  const { t } = useT();
  return (
    <View style={compact ? s.wrapCompact : s.wrap} testID="mic-stuck">
      <Text style={compact ? s.textCompact : s.text} accessibilityLiveRegion="polite">{t(MIC_STUCK)}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => { Linking.openSettings().catch(() => {}); }}
        hitSlop={6}
        style={({ pressed }) => [s.btn, compact && s.btnCompact, pressed && { opacity: 0.7 }]}
      >
        <Text style={s.btnText}>⚙︎ {t(OPEN_SETTINGS)}</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (C: Palette) => StyleSheet.create({
  wrap: { gap: 8, alignItems: 'center', marginBottom: 16, paddingHorizontal: 8 },
  wrapCompact: { gap: 6, alignItems: 'flex-start', width: '100%', marginTop: 8 },
  text: { color: C.textSub, fontSize: 15, fontWeight: '600', textAlign: 'center' },
  textCompact: { color: C.textSub, fontSize: 13, fontWeight: '600' },
  btn: { minHeight: 44, paddingHorizontal: 16, borderRadius: 12, backgroundColor: C.surfaceHigh, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  btnCompact: { minHeight: 36, paddingHorizontal: 12 },
  btnText: { color: C.accent, fontSize: 15, fontWeight: '700' },
});
