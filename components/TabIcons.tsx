// ─── 첫 화면 탭 아이콘: 일정(시계) · 반복(돌아가는 화살표) ─────────────────────────────
// 달력 칸은 CalendarIcon을 그대로 쓴다. 같은 방식(View로 그린 선 모양)으로 맞춘다 — 이모지는 기기마다 그림이 달라 쓰지 않는다.
// 시안(docs/mockup-repeat-alarm.html)의 선 아이콘을 react-native-svg 없이 그린 것(새 네이티브 모듈을 더하지 않는다).
import { View } from 'react-native';

/** 일정: 동그란 시계 + 바늘 두 개 + 위쪽 귀 두 개(알람 시계) */
export function ClockIcon({ size = 16, color = '#888' }: { size?: number; color?: string }) {
  const s = size;
  const line = Math.max(1, Math.round(s * 0.11));
  const d = s * 0.78; // 몸통 지름
  const cx = s / 2;
  const cy = s * 0.56;
  return (
    <View style={{ width: s, height: s }} pointerEvents="none">
      <View style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: d / 2, borderWidth: line, borderColor: color }} />
      {/* 바늘: 12시 방향 짧은 줄 + 4시 방향 짧은 줄 */}
      <View style={{ position: 'absolute', left: cx - line / 2, top: cy - d * 0.27, width: line, height: d * 0.27, backgroundColor: color, borderRadius: line }} />
      <View style={{ position: 'absolute', left: cx - line / 2, top: cy - line / 2, width: d * 0.22, height: line, backgroundColor: color, borderRadius: line, transform: [{ translateX: d * 0.09 }, { translateY: d * 0.06 }, { rotate: '35deg' }] }} />
      {/* 귀 */}
      <View style={{ position: 'absolute', left: s * 0.02, top: s * 0.08, width: s * 0.26, height: line, backgroundColor: color, borderRadius: line, transform: [{ rotate: '-40deg' }] }} />
      <View style={{ position: 'absolute', right: s * 0.02, top: s * 0.08, width: s * 0.26, height: line, backgroundColor: color, borderRadius: line, transform: [{ rotate: '40deg' }] }} />
    </View>
  );
}

/** 반복: 3/4 원 + 오른쪽 위 화살촉 */
export function RepeatIcon({ size = 16, color = '#888' }: { size?: number; color?: string }) {
  const s = size;
  const line = Math.max(1, Math.round(s * 0.11));
  const d = s * 0.8;
  const o = (s - d) / 2;
  const head = s * 0.3;
  return (
    <View style={{ width: s, height: s }} pointerEvents="none">
      <View
        style={{
          position: 'absolute', left: o, top: o, width: d, height: d, borderRadius: d / 2, borderWidth: line,
          borderColor: color, borderTopColor: 'transparent', transform: [{ rotate: '45deg' }],
        }}
      />
      {/* 화살촉(ㄱ 모양 두 줄) — 원이 끊긴 오른쪽 위 끝 */}
      <View style={{ position: 'absolute', right: o * 0.2, top: o * 0.4, width: line, height: head, backgroundColor: color, borderRadius: line }} />
      <View style={{ position: 'absolute', right: o * 0.2, top: o * 0.4 + head - line, width: head, height: line, backgroundColor: color, borderRadius: line }} />
    </View>
  );
}
