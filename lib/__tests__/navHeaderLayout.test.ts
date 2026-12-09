import { shouldStackNavTitle } from '../navHeaderLayout';

describe('shouldStackNavTitle — 편집 머리줄 두 줄 판단(1.2.8 안 A)', () => {
  it('하나라도 아직 못 쟀으면 null', () => {
    expect(shouldStackNavTitle({ navWidth: null, cancelWidth: 60, saveWidth: 60, titleWidth: 50 })).toBeNull();
    expect(shouldStackNavTitle({ navWidth: 360, cancelWidth: 60, saveWidth: 60, titleWidth: null })).toBeNull();
  });
  it('들어가면 한 줄(지금 그대로)', () => {
    // 360 − 2×60 − 24 − 16 = 200
    expect(shouldStackNavTitle({ navWidth: 360, cancelWidth: 52, saveWidth: 60, titleWidth: 120 })).toBe(false);
  });
  it('경계값: 남는 폭과 같으면 한 줄, 넘으면 두 줄', () => {
    expect(shouldStackNavTitle({ navWidth: 360, cancelWidth: 60, saveWidth: 60, titleWidth: 200 })).toBe(false);
    expect(shouldStackNavTitle({ navWidth: 360, cancelWidth: 60, saveWidth: 60, titleWidth: 200.5 })).toBe(true);
  });
  it('취소·저장 중 넓은 쪽 폭으로 판단한다', () => {
    // 넓은 쪽 110 → 360 − 220 − 40 = 100
    expect(shouldStackNavTitle({ navWidth: 360, cancelWidth: 110, saveWidth: 70, titleWidth: 101 })).toBe(true);
    expect(shouldStackNavTitle({ navWidth: 360, cancelWidth: 70, saveWidth: 110, titleWidth: 100 })).toBe(false);
  });
  it('화면 폭이 넓어지면(회전) 다시 한 줄', () => {
    const m = { cancelWidth: 120, saveWidth: 125, titleWidth: 170 };
    expect(shouldStackNavTitle({ ...m, navWidth: 360 })).toBe(true);
    expect(shouldStackNavTitle({ ...m, navWidth: 780 })).toBe(false);
  });
});
