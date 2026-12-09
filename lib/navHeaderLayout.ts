// ─── 일정 편집 머리줄(취소 · 제목 · 저장) 두 줄 판단 ───────────────────────────
// 1.2.8 시안 안 A(docs/mockup-1.2.8-editor-header.html 값표 1):
// 제목을 한 줄로 잰 폭 > 머리줄 폭 − 2 × (취소·저장 중 넓은 쪽 폭) − 2 × 12(양옆 여백) − 16 이면
// '두 줄 머리'(윗줄 취소·저장, 아랫줄 제목), 아니면 지금 그대로 한 줄.

export type NavHeaderMeasure = {
  navWidth: number | null;    // 머리줄 전체 폭(onLayout)
  cancelWidth: number | null; // 취소 단추 폭(안쪽 여백 포함)
  saveWidth: number | null;   // 저장 단추 폭(안쪽 여백 포함)
  titleWidth: number | null;  // 제목을 한 줄로 쟀을 때 폭
};

const SIDE_PADDING = 12;
const GAP = 16;

/** 아직 다 재지 못했으면 null(제목을 보이지 않게 둔다), 재었으면 두 줄 여부 */
export function shouldStackNavTitle(m: NavHeaderMeasure): boolean | null {
  const { navWidth, cancelWidth, saveWidth, titleWidth } = m;
  if (navWidth == null || cancelWidth == null || saveWidth == null || titleWidth == null) return null;
  const side = Math.max(cancelWidth, saveWidth);
  const avail = navWidth - 2 * side - 2 * SIDE_PADDING - GAP;
  return titleWidth > avail;
}
