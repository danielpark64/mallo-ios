// 영어 사전 — common 그룹 (키 = 한국어 원문)
// 여러 화면에서 같이 쓰는 버튼·상태 문구와, 알림(lib/notifications.ts)·날짜(lib/dateUtils.ts) 같은 순수 함수의 문구.
export const EN_COMMON: Record<string, string> = {
  // 버튼
  '닫기': 'Close',
  '취소': 'Cancel',
  '확인': 'OK',
  '삭제': 'Delete',
  '저장': 'Save',
  '복원': 'Restore',
  '수정': 'Edit',
  '추가': 'Add',
  '완료': 'Done',
  // 상태
  '날짜 미정': 'No date',
  '시간 미정': 'No time',
  '(시간 미정)': '(no time)',
  '월': 'Month',
  '주': 'Week',
  '시스템': 'System',
  '대한민국': '대한민국',
  'English': 'English',
  // 앱 이름·알림
  '세이람': 'SayRam',
  '세이람 · 미리 알림': 'SayRam · Reminder',
  '알람 끄기': 'Stop alarm',
  '5분 후 다시': 'Snooze 5 min',
  // 울림 카드(1.2.3, lib/ringCard.ts)
  '끄기': 'Stop',
  '밀어서 끄기': 'Slide to stop', // 1.2.9 밀어서 끄기(교대알람 원문)
  '지금 · 일정 시간': 'Now · Event time',
  '다시 알림': 'Snoozed',
  '{label} 알림': '{label}',
  '일정 알람 (소리+진동)': 'Schedule alarm (sound + vibration)',
  '일정 알람 (소리)': 'Schedule alarm (sound)',
  '일정 알람 (진동)': 'Schedule alarm (vibration)',
};
