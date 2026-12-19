// ─── 울림 카드가 뜰 때 열린 RN 모달을 모두 닫는 등록부 (1.2.9, 교대알람 e245ebe utils/ringingModals.ts에서 옮김) ──────────
// 순수 모듈(React·RN 없음) — jest(lib/__tests__/ringingModals.test.ts)가 그대로 돈다.
//
// 왜: iOS는 이미 떠 있는 모달(편집기·설정·상세·하루 일정 등) 위로 두 번째 모달을 조용히 무시한다.
// AlarmKit 울림 카드(components/AlarmKitRingCard, Modal)도 그래서, 다른 창이 열린 채 울리면 끌 곳이 없다(알람-맨앞.md).
// 울림이 시작되면 열린 모달을 전부 닫고(쓰던 내용은 저장하지 않음 — 알람 우선) 닫히는 시간을 기다린 뒤 카드를 띄운다(lib/useRingCardGate).
//
// ⚠️ <Modal>을 가진 컴포넌트는 반드시 lib/useCloseOnRinging(열림, 닫기)로 여기에 등록한다 — lib/__tests__/ringingModals.test.ts가
//    파일마다 <Modal> 수만큼 useCloseOnRinging이 있는지 본다. 울림 카드 자신만 예외.
type Entry = { isOpen: () => boolean; close: () => void };
const entries = new Set<Entry>();

export function registerRingingCloser(isOpen: () => boolean, close: () => void): () => void {
  const e: Entry = { isOpen, close };
  entries.add(e);
  return () => { entries.delete(e); };
}

/** 열린 모달을 전부 닫는다. 반환: 닫은 개수(0이면 기다릴 것 없이 바로 카드). 닫기 하나가 오류를 내도 나머지는 닫는다 */
export function closeModalsForRinging(): number {
  let n = 0;
  for (const e of Array.from(entries)) {
    let open = false;
    try { open = e.isOpen(); } catch {}
    if (!open) continue;
    n++;
    try { e.close(); } catch {}
  }
  return n;
}

export function openModalCount(): number {
  let n = 0;
  for (const e of entries) { try { if (e.isOpen()) n++; } catch {} }
  return n;
}

/** 모달 닫힘 애니메이션(slide·fade ≈ 300ms)이 끝나기 전에 띄우면 iOS가 또 무시한다 — 닫은 게 있으면 그만큼 기다린다 */
export const RING_CARD_CLOSE_WAIT_MS = 450;
/** 띄웠는데 onShow가 이 시간 안에 안 오면(알 수 없는 창에 막힘) 다시 닫고 카드를 새로 마운트해 다시 띄운다 */
export const RING_CARD_SHOW_TIMEOUT_MS = 1500;
export const RING_CARD_MAX_RETRY = 5;

export function ringCardDelay(closedModals: number, nativeDismissed: boolean): number {
  return closedModals > 0 || nativeDismissed ? RING_CARD_CLOSE_WAIT_MS : 0;
}

export function _resetForTest() { entries.clear(); }
