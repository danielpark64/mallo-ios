// ─── 마이크 멈춤 안내 문구 (키 = 한국어 원문) — 1.2.8 ─────────────────────────────
// 말하는 사진첩 1.4.0(커밋 d435454, src/i18n/*.ts 의 micStuck·openSettings)의 9개 언어 원문을 그대로 가져왔다.
// en.ts와 dicts.ts가 언어별로 합친다. 빠진 키는 lib/__tests__/i18nParity.test.ts가 잡는다.
import type { Lang } from './lang';

export const MIC_STUCK = '마이크가 열리지 않아요. [취소]를 누르고 다시 해 보세요. 계속 안 되면 설정에서 마이크를 켜 주세요.';
export const OPEN_SETTINGS = '설정 열기';

export const MIC_DICTS: Record<Exclude<Lang, 'ko'>, Record<string, string>> = {
  en: {
    [MIC_STUCK]: "The microphone isn't opening. Tap Cancel and try again. If it still doesn't work, turn on the microphone in Settings.",
    [OPEN_SETTINGS]: 'Open Settings',
  },
  ja: {
    [MIC_STUCK]: 'マイクが起動しません。[キャンセル]を押してもう一度お試しください。それでもだめなら、設定でマイクをオンにしてください。',
    [OPEN_SETTINGS]: '設定を開く',
  },
  'zh-Hans': {
    [MIC_STUCK]: '麦克风没有打开。请点[取消]后再试一次。如果仍然不行，请在设置中打开麦克风。',
    [OPEN_SETTINGS]: '打开设置',
  },
  'zh-Hant': {
    [MIC_STUCK]: '麥克風沒有開啟。請點[取消]後再試一次。如果仍然不行，請在設定中開啟麥克風。',
    [OPEN_SETTINGS]: '打開設定',
  },
  es: {
    [MIC_STUCK]: 'El micrófono no se abre. Toca Cancelar y vuelve a intentarlo. Si sigue sin funcionar, activa el micrófono en Ajustes.',
    [OPEN_SETTINGS]: 'Abrir Ajustes',
  },
  fr: {
    [MIC_STUCK]: "Le micro ne s'ouvre pas. Touchez Annuler et réessayez. Si cela ne fonctionne toujours pas, activez le micro dans Réglages.",
    [OPEN_SETTINGS]: 'Ouvrir Réglages',
  },
  de: {
    [MIC_STUCK]: 'Das Mikrofon startet nicht. Tippe auf Abbrechen und versuche es erneut. Wenn es weiterhin nicht klappt, schalte das Mikrofon in den Einstellungen ein.',
    [OPEN_SETTINGS]: 'Einstellungen öffnen',
  },
  pt: {
    [MIC_STUCK]: 'O microfone não está abrindo. Toque em Cancelar e tente de novo. Se ainda não funcionar, ative o microfone nos Ajustes.',
    [OPEN_SETTINGS]: 'Abrir Ajustes',
  },
};
