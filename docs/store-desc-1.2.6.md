# 1.2.6 스토어 전체 설명 — 반복 일정 문단 (2026-11-29 작성)

- 넣을 곳: 각 언어 전체 설명(store-assets/listing-<lang>.md)의 '📅 달력' 문단 **바로 앞**. 빈 줄 하나로 띄운다.
- 음력·말로 반복("매달 25일 …")은 한국어만 된다 → 다른 언어는 '저장한 뒤 버튼'만 말하고 음력 문장은 뺐다.
- 버튼 이름은 앱 화면과 같게(lib/i18n/repeat.ts): 매년·매월·매주 / Yearly·Monthly·Weekly 등.
- **함께 고칠 것**: 기존 문단 제목 이모지 🔁 → 🎧 (반복 문단이 🔁 를 쓰므로). 언어별 해당 줄은 아래 '바꿀 줄'.
- 글자 수: 문단 = 제목+본문(줄바꿈 포함). '지금 전체'는 listing 파일 기준(스토어에 실제로 올라간 글과 다를 수 있으니 올리기 전에 콘솔에서 확인). Play·App Store 모두 4000자 제한.

## ko

```
🔁 생일·월급날·운동, 한 번만 넣으면 계속
"매달 25일 월급날", "매주 월요일 7시 운동"처럼 말하면 반복 일정이 돼요. 저장한 뒤 [매년][매월][매주]를 눌러도 됩니다. 음력 생일은 해마다 그해 날짜를 찾아 알려 줘요. 새 '반복' 탭에서 한눈에 보고, 그날만 건너뛸 수도 있어요.
```

- 바꿀 줄: `🔁 내가 한 말, 그대로 다시 들어요` → `🎧 내가 한 말, 그대로 다시 들어요`
- 문단 162자 · 지금 전체 2320자 → 넣은 뒤 약 2484자 (4000자 안)

## en

```
🔁 Birthdays, payday, workouts: set once, done
Save an event, then tap [Yearly], [Monthly] or [Weekly] and it repeats on its own. See them all in the new Repeat tab, and skip just one day when you need to.
```

- 바꿀 줄: `🔁 Hear exactly what you said` → `🎧 Hear exactly what you said`
- 문단 204자 · 지금 전체 3876자 → 넣은 뒤 약 4082자 (4000자 **넘음**)

## ja

```
🔁 誕生日・給料日・運動、一度入れればずっと
予定を保存したあと［毎年］［毎月］［毎週］を押すだけで、繰り返しの予定になります。新しい「繰り返し」タブでひと目で確認でき、その日だけスキップすることもできます。
```

- 바꿀 줄: `🔁 話した内容をそのまま聞き直せます` → `🎧 話した内容をそのまま聞き直せます`
- 문단 104자 · 지금 전체 2095자 → 넣은 뒤 약 2201자 (4000자 안)

## zh-Hans

```
🔁 生日、发薪日、健身，设置一次就一直提醒
保存日程后点［每年］［每月］［每周］，就会自动重复。在新的“重复”标签页里一目了然，也可以只跳过某一天。
```

- 바꿀 줄: `🔁 原话原声，随时重听` → `🎧 原话原声，随时重听`
- 문단 74자 · 지금 전체 1561자 → 넣은 뒤 약 1637자 (4000자 안)

## zh-Hant

```
🔁 生日、發薪日、健身，設定一次就一直提醒
儲存行程後點［每年］［每月］［每週］，就會自動重複。在新的「重複」分頁裡一目了然，也可以只跳過某一天。
```

- 바꿀 줄: `🔁 原話原音，隨時重聽` → `🎧 原話原音，隨時重聽`
- 문단 73자 · 지금 전체 1590자 → 넣은 뒤 약 1665자 (4000자 안)

## es

```
🔁 Cumpleaños, día de cobro, gimnasio: una vez y listo
Guarda un evento y toca [Anual], [Mensual] o [Semanal] para que se repita solo. Velos todos en la nueva pestaña Repetir y salta un solo día cuando lo necesites.
```

- 바꿀 줄: `🔁 Escucha exactamente lo que dijiste` → `🎧 Escucha exactamente lo que dijiste`
- 문단 214자 · 지금 전체 3851자 → 넣은 뒤 약 4067자 (4000자 **넘음**)

## fr

```
🔁 Anniversaires, paie, sport : une fois, c'est réglé
Enregistrez un événement, puis touchez [Annuel], [Mensuel] ou [Hebdo] : il se répète tout seul. Retrouvez-les tous dans le nouvel onglet Répéter, et sautez un seul jour si besoin.
```

- 바꿀 줄: `🔁 Réécoutez exactement ce que vous avez dit` → `🎧 Réécoutez exactement ce que vous avez dit`
- 문단 232자 · 지금 전체 3898자 → 넣은 뒤 약 4132자 (4000자 **넘음**)

## de

```
🔁 Geburtstag, Zahltag, Sport: einmal eintragen, fertig
Termin speichern, dann [Jährlich], [Monatlich] oder [Wöchentlich] tippen – schon wiederholt er sich von selbst. Im neuen Tab „Serien“ siehst du alle auf einen Blick und kannst einen einzelnen Tag aussetzen.
```

- 바꿀 줄: `🔁 Hör genau, was du gesagt hast` → `🎧 Hör genau, was du gesagt hast`
- 문단 261자 · 지금 전체 3912자 → 넣은 뒤 약 4175자 (4000자 **넘음**)

## pt

```
🔁 Aniversários, salário, academia: uma vez e pronto
Salve um compromisso e toque em [Anual], [Mensal] ou [Semanal] para ele se repetir sozinho. Veja todos na nova aba Repetir e pule só um dia quando precisar.
```

- 바꿀 줄: `🔁 Ouça exatamente o que você disse` → `🎧 Ouça exatamente o que você disse`
- 문단 208자 · 지금 전체 3837자 → 넣은 뒤 약 4047자 (4000자 **넘음**)

## 글자 수 요약

| 언어 | 문단 | 지금 전체 | 넣은 뒤 |
|---|---|---|---|
| ko | 162 | 2320 | 2484 |
| en | 204 | 3876 | 4082 |
| ja | 104 | 2095 | 2201 |
| zh-Hans | 74 | 1561 | 1637 |
| zh-Hant | 73 | 1590 | 1665 |
| es | 214 | 3851 | 4067 |
| fr | 232 | 3898 | 4132 |
| de | 261 | 3912 | 4175 |
| pt | 208 | 3837 | 4047 |

## ⚠ 4000자 넘는 언어 — 결정 필요

en(+82), es(+67), fr(+132), de(+175), pt(+47)는 문단을 넣으면 listing 파일 기준 4000자를 넘는다(ko·ja·zh 는 넉넉함).
줄일 후보(사용자 결정 전이라 손대지 않음):
- '🪶 가벼워요' 문단 빼기 — en 111 · es 119 · fr 136 · de 116 · pt 111자. en·es·fr·pt 는 이것만으로 4000자 안.
- de 는 더 줄여야 함: 🎧 문단의 Android 12 괄호 문장(284자)을 짧게 줄이기 등.
- 실제 콘솔에 올라간 글이 listing 파일과 다를 수 있으니 넣기 전에 콘솔 글자 수로 다시 확인.
