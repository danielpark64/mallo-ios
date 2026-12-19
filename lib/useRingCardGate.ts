// AlarmKit 울림 카드(components/AlarmKitRingCard)를 실제로 화면에 올리는 관문(1.2.9, 교대알람 e245ebe·d9a142c hooks/useRingCardGate에서 옮김).
//  1) 울림이 시작되면 열린 RN 모달을 전부 닫고(lib/useCloseOnRinging 등록분), Alert·공유 창 같은 네이티브 창도 닫는다.
//  2) 닫은 게 있으면 닫힘 애니메이션이 끝날 때까지 기다렸다가 카드를 띄운다(바로 띄우면 iOS가 무시).
//  3) 띄웠는데 onShow가 안 오면(막혔음) 다시 닫고 카드를 새로 마운트(key)해 다시 띄운다 — RN 모달은 한 번 막히면 스스로 다시 안 띄운다.
//  4) 재시도를 앱이 뒤에 있는 동안 다 써 버렸으면, 앞으로 돌아왔을 때 아직 카드가 안 떴으면 횟수를 0으로 돌리고 처음부터.
// iOS 전용(AlarmKit). Android는 네이티브 울림 화면(AlarmRingActivity)이라 대상 아님.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { dismissPresentedForRinging } from './notifications';
import { closeModalsForRinging, ringCardDelay, RING_CARD_MAX_RETRY, RING_CARD_SHOW_TIMEOUT_MS } from './ringingModals';

export function useRingCardGate(active: boolean): { visible: boolean; key: number; onShow: () => void } {
  const [visible, setVisible] = useState(false);
  const [key, setKey] = useState(0);
  const shownRef = useRef(false);

  useEffect(() => {
    shownRef.current = false;
    if (!active || Platform.OS !== 'ios') { setVisible(false); return; }
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let tries = 0;
    const clear = async () => {
      const closed = closeModalsForRinging();
      const nativeClosed = await dismissPresentedForRinging();
      return ringCardDelay(closed, nativeClosed);
    };
    const watch = () => {
      timer = setTimeout(async () => {
        if (!alive || shownRef.current || tries >= RING_CARD_MAX_RETRY) return;
        tries++;
        setVisible(false);
        const wait = await clear();
        if (!alive) return;
        timer = setTimeout(() => {
          if (!alive || shownRef.current) return;
          setKey((k) => k + 1); // 새로 마운트 — 막혔던 모달 상태를 버리고 다시 띄운다
          setVisible(true);
          watch();
        }, Math.max(wait, 100));
      }, RING_CARD_SHOW_TIMEOUT_MS);
    };
    const start = async () => {
      const wait = await clear();
      if (!alive) return;
      const show = () => { if (alive) { setVisible(true); watch(); } };
      if (wait > 0) timer = setTimeout(show, wait); else show();
    };
    start().catch(() => {});
    const sub = AppState.addEventListener('change', (n) => {
      if (n !== 'active' || !alive || shownRef.current) return;
      tries = 0;
      if (timer) clearTimeout(timer);
      setVisible(false);
      setKey((k) => k + 1);
      start().catch(() => {});
    });
    return () => { alive = false; if (timer) clearTimeout(timer); sub.remove(); };
  }, [active]);

  const onShow = useCallback(() => { shownRef.current = true; }, []);
  return { visible: active && visible, key, onShow };
}
