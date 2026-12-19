// <Modal>을 가진 컴포넌트가 AlarmKit 울림 카드가 뜰 때 스스로 닫히게 등록한다(1.2.9, 교대알람 e245ebe) — lib/ringingModals.ts 주석 참고.
// close는 "저장하지 않고 닫기"(취소)를 넘긴다 — 저장 함수를 넘기면 울림 때문에 쓰던 값이 저장돼 버린다.
// 훅이므로 컴포넌트의 조건부 return보다 먼저 부른다.
import { useEffect, useRef } from 'react';
import { registerRingingCloser } from './ringingModals';

export function useCloseOnRinging(open: boolean, close: () => void) {
  const ref = useRef({ open, close });
  ref.current = { open, close };
  useEffect(() => registerRingingCloser(() => ref.current.open, () => ref.current.close()), []);
}
