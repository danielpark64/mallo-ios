# 1.2.6 스토어 전체 설명 — 실제로 넣은 글 (2026-11-29)

- 바탕: 11-29 API로 받은 라이브 설명(Play 등록정보, App Store 1.2.5) + docs/store-desc-1.2.6.md 반복 문단.
- Play: 반복 문단을 📅 달력 문단 바로 앞에, 기존 🔁 제목 이모지 → 🎧.
- App Store: 라이브 설명이 이모지 없는 [제목] 형식이라(이모지 저장 거부) 같은 문단을 [제목] 형식으로 바꿔 [달력] 제목 앞에 넣음. ·, –, „“ 같은 기호도 기존 App Store 글처럼 쉼표·-·"로 바꿈. 🔁→🎧 바꿈은 해당 없음.
- 4000자: Play는 UTF-16 단위로 셈(fr 4004자 거부로 확인). 넘는 언어만 줄임 — App Store en·es·pt는 안 넘어서 가볍게 문단을 남김.

| 언어 | Play 전→후 | App Store 전→후 | 줄인 것 |
|---|---|---|---|
| ko | 2332→2497 | 1871→2037 | 없음 |
| en | 3887→3980 | 3546→3752 | Play: 🪶 문단 뺌 |
| ja | 2107→2214 | 1648→1754 | 없음 |
| zh-Hans | 1573→1650 | 1207→1283 | 없음 |
| zh-Hant | 1602→1678 | 1213→1288 | 없음 |
| es | 3861→3956 | 3771→3987 | Play: 🪶 문단 뺌 |
| fr | 3908→3989 | 3866→3994 | Play: 🪶 문단 뺌 + 첫 문단 "parlez comme vous le faites d’habitude" → "parlez comme d’habitude" (Play가 UTF-16로 세어 4004자로 거부돼서) / App Store: [Légère] 가볍게 문단 뺌 |
| de | 3922→3966 | 3910→3990 | Play: 🪶 문단 뺌 + Android 12 괄호 문장 줄임 + "Kein Datum" 문장 줄임 / App Store: 가볍게 문단 뺌 + "Kein Datum" 문장 + "Verschieben" 문장 줄임 |
| pt | 3847→3944 | 3711→3921 | Play: 🪶 문단 뺌 |

## ko

### Play (ko-KR)

```
🎙 "내일 오후 세 시에 치과 예약" — 말하면 끝이에요

마이크를 누르고 평소 말투로 말하면, 세이람이 날짜와 시간을 알아듣고 일정으로 적어 둡니다. 그 시각이 되면 알람이 울려요. 달력을 열어 날짜를 고르고, 시간을 맞추고, 내용을 치는 일을 한 번에 줄였습니다.

"금요일 저녁 일곱 시 친구들과 저녁", "3일 후 오전 열 시 팀 회의", "30분 후에 약 먹기"처럼 말해 보세요.

📌 이런 분께 맞아요
・작은 글씨로 일정 입력하기가 번거로운 분
・운전 중, 요리 중처럼 손이 바쁠 때 약속을 바로 남기고 싶은 분
・"그때 뭐라고 했더라?" — 적어 둔 메모보다 내 목소리로 다시 듣고 싶은 분
・부모님께 쉬운 알람·일정 앱을 깔아 드리고 싶은 분
・회원가입 없이 바로 쓰는 가벼운 앱을 찾는 분

🎧 내가 한 말, 그대로 다시 들어요
일정마다 녹음이 함께 저장돼요. 카드의 ▶를 누르면 내 목소리가 그대로 나오고, 상세 화면에서는 단어를 눌러 그 부분만 다시 들을 수 있어요. 단어를 길게 누른 채 끌면 원하는 구간만 반복해서 들을 수 있습니다.
(녹음 저장과 구간 재생은 Android 13 이상에서 지원됩니다. Android 12 이하에서는 말한 내용이 글로 저장되고 일정·알람은 똑같이 동작합니다.)
녹음이 없는 일정(글자로 입력한 일정, Android 12 이하에서 저장한 일정)도 ▶를 누르면 폰의 음성이 날짜·시간과 내용을 읽어 줘요. 인터넷은 쓰지 않습니다.

⏰ 미리 알림 + 정각 알람
약속 시각에 딱 맞춰 울리면 늦죠. 10분 전·30분 전·1시간 전·하루 전 중에서 여러 개를 골라 미리 알림을 받을 수 있어요. "30분 전에 알려줘"라고 말로 해도 됩니다. 정각에는 알람이 울리고, 못 들었을 때를 위해 1분·2분 뒤에 한 번씩 더 울려요. 일정마다 소리+진동 / 소리 / 진동을 고를 수 있습니다.

🔁 생일·월급날·운동, 한 번만 넣으면 계속
"매달 25일 월급날", "매주 월요일 7시 운동"처럼 말하면 반복 일정이 돼요. 저장한 뒤 [매년][매월][매주]를 눌러도 됩니다. 음력 생일은 해마다 그해 날짜를 찾아 알려 줘요. 새 '반복' 탭에서 한눈에 보고, 그날만 건너뛸 수도 있어요.

📅 한눈에 보는 달력
위아래로 이어지는 달력에 일정 이름이 바로 보여요. 공휴일, 음력도 함께 표시되고, 날짜를 누르면 그날 일정이 아래에서 올라옵니다. 두 손가락으로 벌려 작은 글씨를 크게 볼 수 있고, 연도를 누르면 1년이 한 화면에 보여요.

🧳 휴가, 출장 같은 기간 일정
"20일부터 24일까지 휴가"처럼 말하면 기간으로 저장되고 달력에 막대로 보여요. 휴가 중인 날에 다른 일정을 넣으려 하면 먼저 알려 줘요.

✅ 계획만 세우고 끝나지 않게
지난 일정은 했으면 그대로 두면 돼요. 못 했거나 덜 했거나 바뀌었으면 일정을 눌러 "어떻게 됐나요?"에서 골라 두세요. 카드에 꼬리표가 붙고, 새 날짜로 다시 잡아 알림까지 걸어 둘 수 있어요. 아직 오지 않은 약속도 "미루기"로 다른 날로 옮기면, 원래 날짜에는 "바뀜"과 새 날짜가 함께 남아요.

🗂 일정 탭
앞으로의 일정이 날짜별로 정리되고 "내일, 모레, 3일 뒤"로 알아보기 쉬워요. 비어 있는 날도 한 줄로 알려 줘요. 내용으로 검색하고, 기간을 골라 텍스트나 PDF로 내보낼 수 있어요.

🤔 날짜를 말하지 않아도, 회의·강의 녹음도 그대로
"우유 사기" 같은 메모나 회의·강의 녹음처럼 날짜·시간을 말하지 않으면, 녹음을 시작한 날짜와 시각으로 저장돼요. 이미 지난 시각이라 알람은 걸리지 않습니다. 카드에는 "녹음한 시각으로 저장했어요 · 정하기"가 보여요. 나중에 할 일이면 "정하기"로 날짜·시간을 고르면 알람이 걸리고, 회의·강의 같은 기록이면 그대로 두면 됩니다. 날짜를 정하는 화면에서 녹음을 다시 들으며 고를 수도 있어요.

💾 백업 · 폰 옮기기
일정과 녹음을 한 폴더로 백업하고, 새 폰에서 그 폴더를 골라 그대로 가져올 수 있어요.

🚫 로그인 없음 · 인터넷 권한 없음 · 광고 추적 없음
회원가입도 로그인도 없어요. 일정과 녹음은 모두 폰 안에만 저장됩니다. 이 앱은 인터넷 권한 자체를 요청하지 않아서, 앱이 내 데이터를 어디로도 보낼 수 없어요. (음성을 글로 바꾸는 일은 휴대폰에 설치된 음성 인식 기능이 맡습니다.) 목록 맨 아래에 개발자의 채널과 다른 앱을 알리는 작은 배너가 하나 있어요. 광고 네트워크를 쓰지 않아서 광고 때문에 수집되는 정보는 없습니다.

🪶 가볍게
녹음하거나 재생할 때만 일하고, 그 외에는 배터리를 쓰지 않도록 만들었어요. 뒤에서 계속 도는 작업이 없습니다.

🌗 다크/라이트 테마 · 글자 크기 4단계
눈이 편한 테마를 고르고, 글자는 작게·보통·크게·아주 크게 중에서 고를 수 있어요. 글자를 키우면 화면 배치도 큰 글씨에 맞게 바뀝니다.

🌏 9개 언어
한국어, English, 日本語, 简体中文, 繁體中文, Español, Français, Deutsch, Português. 앱 언어를 바꾸면 말하는 언어도 함께 바뀌어요.

말로 하는 알람·일정, 세이람으로 시작해 보세요.
```

### App Store (ko)

```
["내일 오후 세 시에 치과 예약" - 말하면 끝이에요]

마이크를 누르고 평소 말투로 말하면, 세이람이 날짜와 시간을 알아듣고 일정으로 적어 둡니다. 그 시각이 되면 알림으로 알려 드려요. 달력을 열어 날짜를 고르고, 시간을 맞추고, 내용을 치는 일을 한 번에 줄였습니다.

"금요일 저녁 일곱 시 친구들과 저녁", "3일 후 오전 열 시 팀 회의", "30분 후에 약 먹기", "20일부터 24일까지 휴가"처럼 말해 보세요.

[이런 분께 맞아요]
- 작은 글씨로 일정 입력하기가 번거로운 분
- 운전 중, 요리 중처럼 손이 바쁠 때 약속을 바로 남기고 싶은 분
- "그때 뭐라고 했더라?" - 적어 둔 메모보다 내 목소리로 다시 듣고 싶은 분
- 부모님께 쉬운 알람 일정 앱을 깔아 드리고 싶은 분
- 회원가입 없이 바로 쓰는 가벼운 앱을 찾는 분

[내가 한 말, 그대로 다시 들어요]
일정마다 녹음이 함께 저장돼요. 재생 버튼을 누르면 내 목소리가 그대로 나오고, 상세 화면에서는 단어를 눌러 그 부분만 다시 들을 수 있어요. 단어를 길게 누른 채 끌면 원하는 구간만 들을 수 있습니다. 녹음이 없는 일정은 재생 버튼을 누르면 폰의 음성이 날짜, 시간과 내용을 읽어 줘요.

[미리 알림 + 정각 알람]
10분 전, 30분 전, 1시간 전, 하루 전 중에서 골라 미리 알림을 받을 수 있어요. "30분 전에 알려 줘"라고 말로 해도 됩니다. 정각에 알림이 오고, 못 들었을 때를 위해 1분, 2분 뒤에 한 번씩 더 알려요. 아이폰이 무음 모드이거나 집중 모드가 켜져 있으면 소리 없이 알림만 올 수 있어요.

[생일, 월급날, 운동도 한 번만 넣으면 계속]
"매달 25일 월급날", "매주 월요일 7시 운동"처럼 말하면 반복 일정이 돼요. 저장한 뒤 [매년][매월][매주]를 눌러도 됩니다. 음력 생일은 해마다 그해 날짜를 찾아 알려 줘요. 새 '반복' 탭에서 한눈에 보고, 그날만 건너뛸 수도 있어요.

[한눈에 보는 달력]
아이폰 캘린더처럼 위아래로 이어지는 달력에 일정 이름이 바로 보여요. 공휴일, 음력도 함께 표시되고, 날짜를 누르면 그날 일정이 아래에서 올라옵니다. 두 손가락으로 벌려 작은 글씨를 크게 볼 수 있고, 연도를 누르면 1년이 한 화면에 보여요.

[휴가, 출장 같은 기간 일정]
"20일부터 24일까지 휴가"처럼 말하면 기간으로 저장되고 달력에 막대로 보여요. 휴가 중인 날에 다른 일정을 넣으려 하면 먼저 알려 줘요.

[계획만 세우고 끝나지 않게]
지난 일정은 했으면 그대로 두면 돼요. 못 했거나 덜 했거나 바뀌었으면 일정을 눌러 "어떻게 됐나요?"에서 골라 두세요. 카드에 꼬리표가 붙고, 새 날짜로 다시 잡아 알림까지 걸어 둘 수 있어요. 아직 오지 않은 약속도 "미루기"로 다른 날로 옮기면, 원래 날짜에는 "바뀜"과 새 날짜가 함께 남아요.

[일정 탭]
앞으로의 일정이 날짜별로 정리되고 "내일, 모레, 3일 뒤"로 알아보기 쉬워요. 비어 있는 날도 한 줄로 알려 줘요. 내용으로 검색하고, 기간을 골라 텍스트나 PDF로 내보낼 수 있어요.

[날짜를 말하지 않아도]
"우유 사기" 같은 메모나 회의, 강의 녹음처럼 날짜, 시간을 말하지 않으면, 녹음한 날짜와 시각으로 저장돼요. 나중에 "정하기"로 날짜를 정하면 알람이 걸립니다.

[백업, 폰 옮기기]
일정과 녹음을 한 폴더로 백업하고, 새 폰에서 그 폴더를 골라 그대로 가져올 수 있어요.

[로그인 없음, 서버 없음, 광고 추적 없음]
회원가입도 로그인도 없어요. 일정과 녹음은 폰 밖으로 나가지 않습니다. 새 버전 확인을 위해 App Store에 버전만 조회합니다. (말을 글로 바꾸는 일은 기기의 Apple 음성 인식이 맡습니다.) 일정 목록 맨 아래에 개발자의 유튜브 채널을 알리는 작은 배너가 하나 있어요. 광고 네트워크를 쓰지 않습니다.

[가볍게]
녹음하거나 재생할 때만 일하고, 뒤에서 계속 도는 작업이 없도록 만들었어요.

[다크/라이트 테마, 글자 크기 4단계, 9개 언어]
한국어, 영어, 일본어, 중국어(간체, 번체), 스페인어, 프랑스어, 독일어, 포르투갈어

말로 하는 알람과 일정, 세이람으로 시작해 보세요.
```

## en

### Play (en-US)

```
🎙 "Dentist tomorrow at 3pm" — say it and you're done

Tap the mic and speak the way you normally talk. SayRam picks out the date and time, saves it as a schedule, and rings an alarm when the time comes. No more opening a calendar, picking a day, setting a time and typing a note.

Try "dinner with friends next Friday at 7", "team meeting in 3 days at 10am", or "take my pills in 30 minutes".

📌 Made for you if
• Typing schedules on a small keyboard feels like a chore
• Your hands are busy — driving, cooking — and you need to save a plan right now
• You'd rather hear what you actually said than read a short note
• You want a simple alarm and schedule app for your parents
• You want a light app you can use right away, with no sign-up

🎧 Hear exactly what you said
Every schedule keeps its recording. Tap ▶ on a card to hear your own voice, or open the detail screen and tap a single word to replay just that part. Long-press and drag across words to loop the section you need.
(Saved recordings and word replay need Android 13 or later. On Android 12 and below your words are saved as text, and schedules and alarms work the same.)
Schedules without a recording (ones you typed in, or ones saved on Android 12 and below) can be heard too: tap ▶ and your phone's voice reads out the date, time and content, without using the internet.

⏰ Early reminders + an on-time alarm
An alarm at the exact appointment time is already too late. Choose any of 10 minutes, 30 minutes, 1 hour or a day before — or just say "remind me 30 minutes before". At the set time the alarm rings, and rings again 1 and 2 minutes later in case you missed it. Pick sound + vibration, sound only, or vibration only for each schedule.

🔁 Birthdays, payday, workouts: set once, done
Save an event, then tap [Yearly], [Monthly] or [Weekly] and it repeats on its own. See them all in the new Repeat tab, and skip just one day when you need to.

📅 A calendar you can read at a glance
Months scroll up and down and schedule names appear right on the days. Tap a day and its schedules slide up from the bottom. Pinch to zoom small text, or tap the year to see all 12 months on one screen.

🧳 Vacations and business trips
Say "vacation from the 20th to the 24th" and it is saved as a period, shown as a bar on the calendar. If you add something during your vacation, SayRam lets you know first.

✅ Plans that don't just disappear
If you did it, leave a past schedule as it is. If you couldn't, only partly did, or the plan changed, tap it and choose under "How did it go?". The card gets a tag, and you can reschedule it to a new date with an alert. Upcoming plans can be postponed too ("Postpone"): the original date keeps a "Changed" tag with the new date.

🗂 Schedule tab
Upcoming schedules are grouped by day with easy labels like "tomorrow" or "in 3 days", and free days are shown in a single line. Search by content, pick a period and export it as text or PDF.

🤔 No date? No problem
If you don't say a date or time, like a quick "buy milk" or a whole meeting or lecture, it is saved at the time you recorded it. Tap "Set" later to choose a date and get an alert.

💾 Backup and move to a new phone
Back up all schedules and recordings to one folder, then pick that folder on your new phone to bring everything back.

🚫 No sign-up · No internet permission · No ad tracking
There is no account and no login. Your schedules and recordings stay on your phone. The app does not even request internet access, so it cannot send your data anywhere. (Turning speech into text is handled by the speech recognition service on your phone.) There is one small banner at the bottom of the list that points to the developer's channel and other app. No ad network is used, so nothing is collected for advertising.

🌗 Dark and light themes, 4 text sizes, 9 languages
Korean, English, Japanese, Simplified Chinese, Traditional Chinese, Spanish, French, German and Portuguese.

Say it, and it's scheduled. SayRam.
```

### App Store (en-US)

```
["Dentist tomorrow at 3 pm" - say it and you're done]

Tap the mic and speak the way you normally talk. SayRam picks out the date and time and writes it down as a schedule, then alerts you when the time comes. No more opening a calendar, picking a day, setting a time and typing a note.

Try "dinner with friends on Friday at 7 pm", "team meeting in 3 days at 10 am", "take my pills in 30 minutes" or "vacation from the 20th to the 24th".

[Made for you if]
- Typing schedules on a small keyboard feels like a chore
- Your hands are busy, driving or cooking, and you want to save a plan right now
- You'd rather hear what you actually said than read a short note
- You want a simple alarm and schedule app for your parents
- You want a light app you can use right away, with no sign-up

[Hear exactly what you said]
Every schedule keeps its recording. Tap the play button to hear your own voice, or open the detail screen and tap a word to replay just that part. Press and drag across words to hear only the section you need. Schedules without a recording can be heard too: tap play and your phone's voice reads out the date, time and content.

[Early reminders and an on-time alert]
Choose 10 minutes, 30 minutes, 1 hour or a day before, or just say "remind me 30 minutes before". An alert arrives on time and again 1 and 2 minutes later in case you missed it. If your iPhone is in silent mode or a Focus is on, the alert may arrive without sound.

[Birthdays, payday, workouts: set once, done]
Save an event, then tap [Yearly], [Monthly] or [Weekly] and it repeats on its own. See them all in the new Repeat tab, and skip just one day when you need to.

[A calendar you can read at a glance]
Like the iPhone Calendar, months scroll up and down and schedule names appear right on the days. Tap a day and its schedules slide up from the bottom. Pinch to zoom small text, or tap the year to see all 12 months on one screen.

[Vacations and business trips]
Say "vacation from the 20th to the 24th" and it is saved as a period, shown as a bar on the calendar. If you add something during your vacation, SayRam lets you know first.

[Plans that don't just disappear]
If you did it, leave a past schedule as it is. If you couldn't, only partly did, or the plan changed, tap it and choose under "How did it go?". The card gets a tag, and you can reschedule it to a new date with an alert. Upcoming plans can be postponed too ("Postpone"): the original date keeps a "Changed" tag with the new date.

[Schedule tab]
Upcoming schedules are grouped by day with easy labels like "tomorrow" or "in 3 days", and free days are shown in a single line. Search by content, pick a period and export it as text or PDF.

[No date? No problem]
If you don't say a date or time, like a quick "buy milk" or a whole meeting or lecture, it is saved at the time you recorded it. Tap "Set" later to choose a date and get an alert.

[Backup and moving to a new phone]
Back up all schedules and recordings to one folder, then pick that folder on your new phone to bring everything back.

[No login, no server, no ad tracking]
There is no account and no login. Your schedules and recordings never leave your phone. To check for a new version, the app asks the App Store only for the version number. (Turning speech into text is handled by Apple speech recognition on your device.) A small banner at the bottom of the list points to the developer's YouTube channel. No ad network is used.

[Light]
SayRam only works while you record or play back. Nothing keeps running in the background.

[Dark and light themes, 4 text sizes, 9 languages]
Korean, English, Japanese, Simplified Chinese, Traditional Chinese, Spanish, French, German and Portuguese.

Say it, and it's scheduled. SayRam.
```

## ja

### Play (ja-JP)

```
🎙 「明日の午後3時に歯医者」— 話すだけで完了

マイクをタップして、いつもの話し方で話してください。SayRamが日付と時刻を聞き取って予定として保存し、その時刻になるとアラームを鳴らします。カレンダーを開いて日付を選び、時刻を合わせ、メモを入力する手間はもういりません。

「来週の金曜日7時に友だちと夕食」「3日後の午前10時にチーム会議」「30分後に薬を飲む」のように話してみてください。

📌 こんな方におすすめ
・小さなキーボードで予定を入力するのが面倒な方
・運転中や料理中など、手がふさがっているときにすぐ予定を残したい方
・短いメモを読むより、自分が実際に話した内容を聞き直したい方
・ご両親に使いやすいアラーム・予定アプリを入れてあげたい方
・会員登録なしですぐ使える軽いアプリを探している方

🎧 話した内容をそのまま聞き直せます
予定ごとに録音が残ります。カードの▶をタップすると自分の声を再生でき、詳細画面では単語をタップしてその部分だけを聞き直せます。単語を長押ししてドラッグすれば、必要な区間だけを繰り返し再生できます。
（録音の保存と単語ごとの再生にはAndroid 13以降が必要です。Android 12以前では話した内容がテキストとして保存され、予定とアラームは同じように動作します。）
録音のない予定（文字で入力した予定、Android 12以前で保存した予定）も、▶をタップするとスマホの音声が日時と内容を読み上げます。インターネットは使いません。

⏰ 事前リマインダー＋定刻アラーム
約束の時刻ちょうどに鳴っても、もう間に合いません。10分前・30分前・1時間前・1日前から好きなものを選ぶか、「30分前に知らせて」と話すだけでも設定できます。設定した時刻にアラームが鳴り、聞き逃したときのために1分後と2分後にもう一度鳴ります。予定ごとに「音＋バイブ」「音のみ」「バイブのみ」を選べます。

🔁 誕生日・給料日・運動、一度入れればずっと
予定を保存したあと［毎年］［毎月］［毎週］を押すだけで、繰り返しの予定になります。新しい「繰り返し」タブでひと目で確認でき、その日だけスキップすることもできます。

📅 ひと目でわかるカレンダー
上下にスクロールでき、予定名が日付の中にそのまま表示されます。日付をタップするとその日の予定が下から表示されます。2本指で広げて小さな文字を拡大でき、年をタップすると1年分が1画面で見られます。

🧳 休暇や出張など期間の予定
「20日から24日まで休暇」と話すと期間として保存され、カレンダーにバーで表示されます。休暇中の日に別の予定を入れようとすると、先にお知らせします。

✅ 計画を立てて終わりにしない
済んだ予定はそのままでOK。できなかった、途中までだった、予定が変わった時は、予定をタップして「どうでしたか？」から選んでください。カードにタグが付き、新しい日付で通知付きの予定を組み直せます。まだ先の予定も「延期する」で別の日に移すと、元の日付には「変更」と新しい日付が残ります。

🗂 予定タブ
これからの予定が日付ごとにまとまり、「明日」「3日後」のようにわかりやすく表示されます。予定のない日も1行で表示されます。内容で検索し、期間を選んでテキストやPDFで書き出せます。

🤔 日時を言わなくても、会議・講義の録音もそのまま
「牛乳を買う」のようなメモや会議・講義の録音など、日時を言わなかった場合は、録音を始めた日付と時刻で保存されます。すでに過ぎた時刻なのでアラームは設定されません。カードには「録音した時刻で保存しました · 決める」が表示されます。後でやることなら「決める」で日時を選ぶとアラームが設定され、会議・講義のような記録ならそのままで大丈夫です。日時を決める画面では、録音を聞き直しながら選べます。

💾 バックアップと機種変更
すべての予定と録音を1つのフォルダにバックアップし、新しいスマホでそのフォルダを選ぶだけですべて元に戻せます。

🚫 会員登録なし・インターネット権限なし・広告トラッキングなし
アカウントもログインもありません。予定と録音はスマホの中にだけ保存されます。このアプリはインターネットへのアクセス権限そのものを要求しないため、データをどこにも送信できません。（音声をテキストに変換する処理は、お使いのスマホの音声認識サービスが行います。） 一覧のいちばん下に、開発者のチャンネルや他のアプリを紹介する小さなバナーが1つあります。広告ネットワークは使っていないため、広告のために収集される情報はありません。

🪶 スマホに負担をかけません
SayRamが動くのは録音中と再生中だけ。バックグラウンドで動き続ける処理はありません。

🌗 ダーク／ライトテーマ・文字サイズ4段階
目にやさしいテーマと、4段階の文字サイズから選べます。文字を大きくするとレイアウトも切り替わり、窮屈になりません。

🌏 9言語に対応
한국어, English, 日本語, 简体中文, 繁體中文, Español, Français, Deutsch, Português。アプリの言語を変えると、音声入力の言語も一緒に切り替わります。

話せば、予定になる — SayRam。
```

### App Store (ja)

```
[「明日の午後3時に歯医者」話せば完了]

マイクをタップしていつもの話し方で話すと、SayRamが日付と時刻を聞き取って予定として記録し、その時刻になると通知でお知らせします。カレンダーを開いて日付を選び、時刻を合わせ、内容を入力する手間をまとめて省きました。

「金曜の夜7時に友達と夕食」「3日後の午前10時にチーム会議」「30分後に薬を飲む」「20日から24日まで休暇」のように話してみてください。

[こんな方におすすめ]
- 小さな文字で予定を入力するのが面倒な方
- 運転中や料理中など、手がふさがっている時にすぐ予定を残したい方
- 短いメモより、自分の声で聞き返したい方
- ご両親に使いやすいアラームと予定のアプリを入れてあげたい方
- 会員登録なしですぐ使える軽いアプリを探している方

[話したことを、そのまま聞き返せる]
予定ごとに録音が一緒に保存されます。再生ボタンで自分の声をそのまま聞けて、詳細画面では単語をタップするとその部分だけ聞き直せます。単語を長押ししてなぞると、必要な区間だけを聞けます。録音のない予定も、再生ボタンで端末の音声が日付、時刻、内容を読み上げます。

[事前通知と定刻の通知]
10分前、30分前、1時間前、1日前から選んで事前通知を受け取れます。「30分前に知らせて」と話してもOKです。定刻に通知が届き、聞き逃した時のために1分後と2分後にもう一度お知らせします。iPhoneが消音モードや集中モードの時は、音なしで通知だけが届くことがあります。

[誕生日、給料日、運動も一度入れればずっと]
予定を保存したあと「毎年」「毎月」「毎週」を押すだけで、繰り返しの予定になります。新しい「繰り返し」タブでひと目で確認でき、その日だけスキップすることもできます。

[ひと目でわかるカレンダー]
iPhoneのカレンダーのように上下にスクロールでき、予定名が日付の中にそのまま表示されます。日付をタップするとその日の予定が下から表示されます。2本指で広げて小さな文字を拡大でき、年をタップすると1年分が1画面で見られます。

[休暇や出張など期間の予定]
「20日から24日まで休暇」と話すと期間として保存され、カレンダーにバーで表示されます。休暇中の日に別の予定を入れようとすると、先にお知らせします。

[計画を立てて終わりにしない]
済んだ予定はそのままでOK。できなかった、途中までだった、予定が変わった時は、予定をタップして「どうでしたか？」から選んでください。カードにタグが付き、新しい日付で通知付きの予定を組み直せます。まだ先の予定も「延期する」で別の日に移すと、元の日付には「変更」と新しい日付が残ります。

[予定タブ]
これからの予定が日付ごとにまとまり、「明日」「3日後」のようにわかりやすく表示されます。予定のない日も1行で表示されます。内容で検索し、期間を選んでテキストやPDFで書き出せます。

[日付を言わなくても大丈夫]
「牛乳を買う」のようなメモや会議、講義の録音など、日付や時刻を言わなかった場合は録音した日時で保存されます。あとで「決める」から日付を決めると通知が設定されます。

[バックアップと機種変更]
予定と録音を1つのフォルダにバックアップし、新しい端末でそのフォルダを選ぶとそのまま引き継げます。

[ログインなし、サーバーなし、広告トラッキングなし]
会員登録もログインもありません。予定と録音がスマホの外に出ることはありません。新しいバージョンの確認のため、App Storeにバージョンだけを問い合わせます。（音声の文字起こしは端末のApple音声認識が行います。）予定リストの一番下に、開発者のYouTubeチャンネルを紹介する小さなバナーが1つあります。広告ネットワークは使用していません。

[軽快]
録音中と再生中だけ動作し、バックグラウンドで動き続ける処理はありません。

[ダーク/ライトテーマ、文字サイズ4段階、9言語]
韓国語、英語、日本語、簡体字中国語、繁体字中国語、スペイン語、フランス語、ドイツ語、ポルトガル語。

話すだけでアラームと予定。SayRamで始めてみましょう。
```

## zh-Hans

### Play (zh-CN)

```
🎙 “明天下午三点看牙医”——说完就搞定

点一下麦克风，像平时说话一样说出来。SayRam 会听出日期和时间，存为日程，到点响起闹钟。再也不用打开日历、选日期、调时间、再打字写备注。

试试“下周五晚上七点和朋友吃饭”“三天后上午十点开团队会议”或“三十分钟后吃药”。

📌 适合这样的你
• 觉得在小键盘上输入日程很麻烦
• 开车、做饭时腾不出手，却想马上记下安排
• 比起看一行简短的备注，更想听听自己当时到底说了什么
• 想给父母装一个简单好用的闹钟日程应用
• 想要一款无需注册、打开就能用的轻巧应用

🎧 原话原声，随时重听
每条日程都保留录音。点卡片上的 ▶ 就能听到自己的声音；在详情页点某个词，只重播那一段。长按并在词语上拖动，可循环播放需要的片段。
（保存录音和按词重播需要 Android 13 或更高版本。在 Android 12 及更低版本上，你说的内容会保存为文字，日程和闹钟照常使用。）
没有录音的日程（用文字输入的日程、在 Android 12 及更低版本上保存的日程）点 ▶ 时，也会由手机的语音朗读日期、时间和内容，不使用网络。

⏰ 提前提醒 + 准点闹钟
到了约定时间才响，就已经来不及了。可任选提前 10 分钟、30 分钟、1 小时或 1 天提醒，也可以直接说“提前三十分钟提醒我”。到了设定时间闹钟响起，并在 1 分钟和 2 分钟后各再响一次，以防错过。每条日程都可选择声音+振动、仅声音或仅振动。

🔁 生日、发薪日、健身，设置一次就一直提醒
保存日程后点［每年］［每月］［每周］，就会自动重复。在新的“重复”标签页里一目了然，也可以只跳过某一天。

📅 一目了然的日历
日历可上下滚动，日程名称直接显示在日期里，点一下日期，当天的日程会从下方弹出。双指张开可放大小字，点年份可在一个画面里看到全年。

🧳 休假、出差等时间段日程
说“20号到24号休假”就会保存为一段时间，在日历上显示为横条。在休假期间添加其他日程时，会先提醒你。

✅ 计划不只是写下来
做完的日程保持原样就好。没做成、只做了一部分或计划有变时，点开日程，在“结果如何？”里选择。卡片会加上标签，还可以改到新日期并设好提醒。还没到的约定也可以用“推迟”改到别的日子，原来的日期会留下“变动”和新日期。

🗂 日程页
未来的日程按日期整理，用“明天”“3天后”这样的方式显示，空闲的日子也用一行标出。可以按内容搜索，选择时间范围导出为文本或 PDF。

🤔 没说时间也行，会议、讲座录音也照样保存
像“买牛奶”这样的备忘，或会议、讲座的录音，如果没有说日期和时间，会按开始录音的日期和时间保存。因为时间已经过去，所以不会设闹钟。卡片上会显示“已按录音时间保存 · 设定”。如果是之后要做的事，点“设定”选好日期和时间就会设闹钟；如果是会议、讲座这类记录，保持原样即可。在设定日期的页面上，可以边重听录音边选择。

💾 备份与换机
把所有日程和录音备份到一个文件夹，在新手机上选择该文件夹即可全部恢复。

🚫 无需注册 · 无联网权限 · 无广告追踪
没有账号，也无需登录。你的日程和录音只保存在手机上。本应用根本不申请联网权限，因此无法把你的数据发送到任何地方。（语音转文字由你手机上的语音识别服务完成。） 列表最下方有一个小横幅，用来介绍开发者的频道和其他应用。本应用不使用广告网络，因此不会为广告收集任何信息。

🪶 轻巧不占资源
SayRam 只在录音或播放时工作，没有任何任务在后台持续运行。

🌗 深色 / 浅色主题 · 4 档字号
选择看着舒服的主题和四档字号之一。字号调大后布局也会随之切换，不会显得拥挤。

🌏 9 种语言
한국어, English, 日本語, 简体中文, 繁體中文, Español, Français, Deutsch, Português。切换应用语言，说话识别的语言也会随之改变。

说出来，就排好了——SayRam。
```

### App Store (zh-Hans)

```
[“明天下午3点看牙医”，说完就搞定]

点一下麦克风，像平时说话一样说出来，SayRam 就会听懂日期和时间并记成日程，到时间用通知提醒你。打开日历、选日期、调时间、打字输入，这些步骤一次省掉。

试着说“周五晚上7点和朋友吃饭”“3天后上午10点团队会议”“30分钟后吃药”“20号到24号休假”。

[适合这些人]
- 觉得在小屏幕上输入日程很麻烦
- 开车、做饭等腾不出手时，想马上记下约定
- 比起简短的备忘，更想听回自己说过的话
- 想给父母装一个简单好用的闹钟日程应用
- 想找一款不用注册、马上能用的轻量应用

[说过的话，原样重听]
每条日程都会保存录音。点播放按钮就能听到自己的声音；在详情页点一个词，就只重播那一段。长按单词并拖动，可以只听需要的部分。没有录音的日程，点播放后由手机语音朗读日期、时间和内容。

[提前提醒和准时提醒]
可以选择提前10分钟、30分钟、1小时或1天提醒，也可以直接说“提前30分钟提醒我”。到点会收到通知，并在1分钟和2分钟后各再提醒一次，以防错过。iPhone 处于静音模式或开启专注模式时，通知可能没有声音。

[生日、发薪日、健身，设置一次就一直提醒]
保存日程后点“每年”“每月”“每周”，就会自动重复。在新的“重复”标签页里一目了然，也可以只跳过某一天。

[一目了然的日历]
像 iPhone 日历一样上下滚动，日程名称直接显示在日期里，点一下日期，当天的日程会从下方弹出。双指张开可放大小字，点年份可在一个画面里看到全年。

[休假、出差等时间段日程]
说“20号到24号休假”就会保存为一段时间，在日历上显示为横条。在休假期间添加其他日程时，会先提醒你。

[计划不只是写下来]
做完的日程保持原样就好。没做成、只做了一部分或计划有变时，点开日程，在“结果如何？”里选择。卡片会加上标签，还可以改到新日期并设好提醒。还没到的约定也可以用“推迟”改到别的日子，原来的日期会留下“变动”和新日期。

[日程页]
未来的日程按日期整理，用“明天”“3天后”这样的方式显示，空闲的日子也用一行标出。可以按内容搜索，选择时间范围导出为文本或 PDF。

[没说日期也没关系]
像“买牛奶”这样的备忘，或会议、讲座录音，如果没有说日期和时间，会按录音时的日期和时间保存。之后点“设定”选好日期，就会设好提醒。

[备份与换机]
把日程和录音备份到一个文件夹，在新手机上选择这个文件夹即可原样恢复。

[无需登录，没有服务器，没有广告追踪]
不用注册也不用登录。日程和录音不会离开你的手机。为了检查新版本，应用只向 App Store 查询版本号。（语音转文字由设备上的 Apple 语音识别完成。）日程列表最下方有一个介绍开发者 YouTube 频道的小横幅，不使用任何广告网络。

[轻巧]
只在录音和播放时工作，没有在后台一直运行的任务。

[深色/浅色主题，4级字体大小，9种语言]
韩语、英语、日语、简体中文、繁体中文、西班牙语、法语、德语、葡萄牙语。

开口说的闹钟和日程，从 SayRam 开始。
```

## zh-Hant

### Play (zh-TW)

```
🎙 「明天下午三點看牙醫」——說完就搞定

點一下麥克風，照平常講話的方式說出來。SayRam 會聽出日期和時間，存成行程，時間到了就響起鬧鐘。再也不用打開行事曆、選日期、調時間、再打字寫備註。

試試「下週五晚上七點和朋友吃飯」、「三天後上午十點開團隊會議」或「三十分鐘後吃藥」。

📌 適合這樣的你
• 覺得在小鍵盤上輸入行程很麻煩
• 開車、煮飯時騰不出手，卻想馬上記下安排
• 比起看一行簡短的備註，更想聽聽自己當時到底說了什麼
• 想幫爸媽裝一個簡單好用的鬧鐘行程 App
• 想要一款免註冊、打開就能用的輕巧 App

🎧 原話原音，隨時重聽
每筆行程都會保留錄音。點卡片上的 ▶ 就能聽到自己的聲音；在詳細畫面點某個詞，只重播那一段。長按並在詞語上拖曳，可循環播放需要的片段。
（儲存錄音和逐詞重播需要 Android 13 以上版本。在 Android 12 以下版本，你說的內容會儲存為文字，行程和鬧鐘照常運作。）
沒有錄音的行程（用文字輸入的行程、在 Android 12 以下版本儲存的行程）點 ▶ 時，也會由手機的語音朗讀日期、時間和內容，不使用網路。

⏰ 提前提醒 + 準時鬧鐘
到了約定時間才響，就已經來不及了。可任選提前 10 分鐘、30 分鐘、1 小時或 1 天提醒，也可以直接說「提前三十分鐘提醒我」。到了設定時間鬧鐘會響，並在 1 分鐘和 2 分鐘後各再響一次，以免錯過。每筆行程都可選擇聲音+震動、僅聲音或僅震動。

🔁 生日、發薪日、健身，設定一次就一直提醒
儲存行程後點［每年］［每月］［每週］，就會自動重複。在新的「重複」分頁裡一目了然，也可以只跳過某一天。

📅 一目了然的行事曆
行事曆可上下捲動，行程名稱直接顯示在日期裡，點一下日期，當天的行程會從下方滑出。兩指張開可放大小字，點年份可在一個畫面看到整年。

🧳 休假、出差等期間行程
說「20號到24號休假」就會存成一段期間，在行事曆上顯示為橫條。在休假期間加入其他行程時，會先提醒你。

✅ 計畫不只是寫下來
完成的行程維持原樣就好。沒做成、只做了一部分或計畫有變時，點開行程，在「結果如何？」裡選擇。卡片會加上標籤，還可以改到新日期並設好提醒。還沒到的約定也可以用「延後」移到別天，原本的日期會留下「變動」和新日期。

🗂 行程分頁
未來的行程依日期整理，用「明天」「3天後」這樣的方式顯示，空檔的日子也用一行標出。可以依內容搜尋，選擇期間匯出為文字或 PDF。

🤔 沒說時間也沒關係，會議、講座錄音也照樣保存
像「買牛奶」這樣的備忘，或會議、講座的錄音，如果沒有說日期和時間，會依開始錄音的日期和時間儲存。因為時間已經過去，所以不會設定鬧鐘。卡片上會顯示「已依錄音時間儲存 · 設定」。如果是之後要做的事，點「設定」選好日期和時間就會設定鬧鐘；如果是會議、講座這類紀錄，維持原樣就好。在設定日期的畫面上，可以一邊重聽錄音一邊選擇。

💾 備份與換手機
把所有行程和錄音備份到一個資料夾，在新手機上選擇該資料夾即可全部還原。

🚫 免註冊 · 無網路權限 · 無廣告追蹤
沒有帳號，也不用登入。你的行程和錄音只儲存在手機裡。本 App 根本不要求網路存取權限，因此無法把你的資料傳送到任何地方。（語音轉文字由你手機上的語音辨識服務處理。） 清單最下方有一個小橫幅，用來介紹開發者的頻道和其他 App。本 App 不使用廣告聯播網，因此不會為了廣告蒐集任何資訊。

🪶 輕巧不佔資源
SayRam 只在錄音或播放時運作，沒有任何工作在背景持續執行。

🌗 深色 / 淺色主題 · 4 種文字大小
選擇看起來舒服的主題和四種文字大小之一。文字放大後版面也會跟著切換，不會顯得擁擠。

🌏 9 種語言
한국어, English, 日本語, 简体中文, 繁體中文, Español, Français, Deutsch, Português。切換 App 語言，說話辨識的語言也會跟著改變。

說出來，就排好了——SayRam。
```

### App Store (zh-Hant)

```
[「明天下午3點看牙醫」，說完就搞定]

點一下麥克風，像平常說話一樣說出來，SayRam 就會聽懂日期和時間並記成行程，時間到了用通知提醒你。打開行事曆、選日期、調時間、打字輸入，這些步驟一次省掉。

試著說「星期五晚上7點和朋友吃飯」「3天後上午10點團隊會議」「30分鐘後吃藥」「20號到24號休假」。

[適合這些人]
- 覺得在小螢幕上輸入行程很麻煩
- 開車、煮飯等騰不出手時，想馬上記下約定
- 比起簡短的備忘，更想聽回自己說過的話
- 想幫爸媽裝一個簡單好用的鬧鐘行程 App
- 想找一款不用註冊、馬上能用的輕量 App

[說過的話，原樣重聽]
每筆行程都會儲存錄音。點播放按鈕就能聽到自己的聲音；在詳細頁面點一個詞，就只重播那一段。長按單詞並拖曳，可以只聽需要的部分。沒有錄音的行程，點播放後由手機語音朗讀日期、時間和內容。

[提前提醒與準時提醒]
可以選擇提前10分鐘、30分鐘、1小時或1天提醒，也可以直接說「提前30分鐘提醒我」。時間到會收到通知，並在1分鐘和2分鐘後各再提醒一次，以免錯過。iPhone 處於靜音模式或開啟專注模式時，通知可能沒有聲音。

[生日、發薪日、健身，設定一次就一直提醒]
儲存行程後點「每年」「每月」「每週」，就會自動重複。在新的「重複」分頁裡一目了然，也可以只跳過某一天。

[一目了然的行事曆]
像 iPhone 行事曆一樣上下捲動，行程名稱直接顯示在日期裡，點一下日期，當天的行程會從下方滑出。兩指張開可放大小字，點年份可在一個畫面看到整年。

[休假、出差等期間行程]
說「20號到24號休假」就會存成一段期間，在行事曆上顯示為橫條。在休假期間加入其他行程時，會先提醒你。

[計畫不只是寫下來]
完成的行程維持原樣就好。沒做成、只做了一部分或計畫有變時，點開行程，在「結果如何？」裡選擇。卡片會加上標籤，還可以改到新日期並設好提醒。還沒到的約定也可以用「延後」移到別天，原本的日期會留下「變動」和新日期。

[行程分頁]
未來的行程依日期整理，用「明天」「3天後」這樣的方式顯示，空檔的日子也用一行標出。可以依內容搜尋，選擇期間匯出為文字或 PDF。

[沒說日期也沒關係]
像「買牛奶」這樣的備忘，或會議、課程錄音，如果沒有說日期和時間，會依錄音當下的日期和時間儲存。之後點「設定」選好日期，就會設好提醒。

[備份與換機]
把行程和錄音備份到一個資料夾，在新手機上選擇這個資料夾即可原樣還原。

[免登入、無伺服器、無廣告追蹤]
不用註冊也不用登入。行程和錄音不會離開你的手機。為了檢查新版本，App 只向 App Store 查詢版本號。（語音轉文字由裝置上的 Apple 語音辨識完成。）行程列表最下方有一個介紹開發者 YouTube 頻道的小橫幅，不使用任何廣告網路。

[輕巧]
只在錄音和播放時運作，沒有在背景一直執行的工作。

[深色/淺色主題、4級字體大小、9種語言]
韓文、英文、日文、簡體中文、繁體中文、西班牙文、法文、德文、葡萄牙文。

開口說的鬧鐘與行程，從 SayRam 開始。
```

## es

### Play (es-ES)

```
🎙 «Dentista mañana a las tres de la tarde»: dilo y listo

Toca el micrófono y habla como hablas siempre. SayRam detecta la fecha y la hora, lo guarda como un evento y hace sonar una alarma cuando llega el momento. Se acabó abrir el calendario, elegir el día, ajustar la hora y escribir una nota.

Prueba con «cena con amigos el viernes que viene a las siete», «reunión de equipo dentro de tres días a las diez de la mañana» o «tomar las pastillas en treinta minutos».

🎧 Escucha exactamente lo que dijiste
Cada evento conserva su grabación. Toca ▶ en una tarjeta para oír tu propia voz, o abre la pantalla de detalle y toca una palabra para volver a oír solo esa parte. Mantén pulsado y arrastra sobre las palabras para repetir en bucle el fragmento que necesites.
(Las grabaciones guardadas y la reproducción por palabras requieren Android 13 o posterior. En Android 12 y versiones anteriores, lo que dices se guarda como texto, y los eventos y las alarmas funcionan igual.)
Los eventos sin grabación (tecleados o guardados en Android 12 o anterior) también se escuchan: con ▶, la voz del teléfono lee la fecha, la hora y el contenido, sin internet.

⏰ Avisos anticipados + alarma a la hora exacta
Una alarma justo a la hora de la cita ya llega tarde. Elige entre 10 minutos, 30 minutos, 1 hora o un día antes, o simplemente di «avísame treinta minutos antes». A la hora fijada suena la alarma, y vuelve a sonar 1 y 2 minutos después por si no la oíste. En cada evento puedes elegir sonido + vibración, solo sonido o solo vibración.

🔁 Cumpleaños, día de cobro, gimnasio: una vez y listo
Guarda un evento y toca [Anual], [Mensual] o [Semanal] para que se repita solo. Velos todos en la nueva pestaña Repetir y salta un solo día cuando lo necesites.

📅 Un calendario que se entiende de un vistazo
Los meses se desplazan hacia arriba y abajo y los nombres de las citas aparecen en cada día. Toca un día y sus citas aparecen desde abajo. Pellizca para ampliar el texto pequeño o toca el año para ver los 12 meses en una sola pantalla.

🧳 Vacaciones y viajes de trabajo
Di "vacaciones del 20 al 24" y se guarda como un periodo, mostrado como una barra en el calendario. Si añades algo durante tus vacaciones, SayRam te avisa antes.

✅ Planes que no se quedan en el aire
Si lo hiciste, deja la cita pasada como está. Si no pudiste, lo hiciste a medias o el plan cambió, tócala y elige en "¿Cómo fue?". La tarjeta recibe una etiqueta y puedes reprogramarla a una nueva fecha con aviso. Las citas futuras también se pueden posponer ("Posponer"): la fecha original conserva la etiqueta "Cambió" con la nueva fecha.

🗂 Pestaña de citas
Las próximas citas se agrupan por día con etiquetas claras como "mañana" o "en 3 días", y los días libres se muestran en una sola línea. Busca por contenido, elige un periodo y expórtalo como texto o PDF.

🤔 ¿Sin fecha? No pasa nada
Si no dices fecha ni hora, como un rápido "comprar leche" o una reunión o clase completa, se guarda con la hora en que grabaste. Más tarde toca "Definir" para elegir la fecha y recibir un aviso.

💾 Copia de seguridad y cambio de móvil
Guarda una copia de todos tus eventos y grabaciones en una carpeta y, en tu nuevo móvil, elige esa carpeta para recuperarlo todo.

🚫 Sin registro · Sin permiso de Internet · Sin rastreo publicitario
No hay cuenta ni inicio de sesión. Tus eventos y grabaciones se quedan en tu teléfono. La app ni siquiera solicita acceso a Internet, así que no puede enviar tus datos a ningún sitio. (La conversión de voz a texto la realiza el servicio de reconocimiento de voz de tu teléfono.) Al final de la lista hay un pequeño banner que presenta el canal y otra app del desarrollador. No se usa ninguna red publicitaria, así que no se recopila nada con fines de publicidad.

🌗 Tema oscuro y claro, 4 tamaños de texto, 9 idiomas
Coreano, inglés, japonés, chino simplificado, chino tradicional, español, francés, alemán y portugués.

Dilo y queda agendado. SayRam.
```

### App Store (es-ES)

```
["Dentista mañana a las 3 de la tarde": dilo y listo]

Toca el micrófono y habla como siempre. SayRam entiende la fecha y la hora, lo anota como una cita y te avisa cuando llega el momento. Sin abrir el calendario, elegir el día, ajustar la hora ni escribir la nota.

Prueba con "cena con amigos el viernes a las 7 de la tarde", "reunión de equipo en 3 días a las 10 de la mañana", "tomar las pastillas en 30 minutos" o "vacaciones del 20 al 24".

[Ideal para ti si]
- Escribir citas en un teclado pequeño te resulta pesado
- Tienes las manos ocupadas, conduciendo o cocinando, y quieres guardar un plan al momento
- Prefieres escuchar lo que dijiste en lugar de leer una nota corta
- Quieres una app de alarmas y agenda sencilla para tus padres
- Buscas una app ligera que se usa al instante, sin registrarse

[Vuelve a escuchar lo que dijiste]
Cada cita guarda su grabación. Toca el botón de reproducir para oír tu propia voz, o abre el detalle y toca una palabra para repetir solo esa parte. Mantén pulsado y arrastra sobre las palabras para escuchar solo el tramo que necesitas. Las citas sin grabación también se pueden escuchar: la voz del teléfono lee la fecha, la hora y el contenido.

[Aviso previo y aviso puntual]
Elige 10 minutos, 30 minutos, 1 hora o 1 día antes, o simplemente di "avísame 30 minutos antes". Recibes un aviso a la hora exacta y otro 1 y 2 minutos después por si no lo oíste. Si el iPhone está en modo silencio o con un modo de concentración activado, el aviso puede llegar sin sonido.

[Cumpleaños, día de cobro, gimnasio: una vez y listo]
Guarda un evento y toca [Anual], [Mensual] o [Semanal] para que se repita solo. Velos todos en la nueva pestaña Repetir y salta un solo día cuando lo necesites.

[Un calendario que se entiende de un vistazo]
Como el Calendario del iPhone, los meses se desplazan hacia arriba y abajo y los nombres de las citas aparecen en cada día. Toca un día y sus citas aparecen desde abajo. Pellizca para ampliar el texto pequeño o toca el año para ver los 12 meses en una sola pantalla.

[Vacaciones y viajes de trabajo]
Di "vacaciones del 20 al 24" y se guarda como un periodo, mostrado como una barra en el calendario. Si añades algo durante tus vacaciones, SayRam te avisa antes.

[Planes que no se quedan en el aire]
Si lo hiciste, deja la cita pasada como está. Si no pudiste, lo hiciste a medias o el plan cambió, tócala y elige en "¿Cómo fue?". La tarjeta recibe una etiqueta y puedes reprogramarla a una nueva fecha con aviso. Las citas futuras también se pueden posponer ("Posponer"): la fecha original conserva la etiqueta "Cambió" con la nueva fecha.

[Pestaña de citas]
Las próximas citas se agrupan por día con etiquetas claras como "mañana" o "en 3 días", y los días libres se muestran en una sola línea. Busca por contenido, elige un periodo y expórtalo como texto o PDF.

[¿Sin fecha? No pasa nada]
Si no dices fecha ni hora, como un rápido "comprar leche" o una reunión o clase completa, se guarda con la hora en que grabaste. Más tarde toca "Definir" para elegir la fecha y recibir un aviso.

[Copia de seguridad y cambio de teléfono]
Guarda todas las citas y grabaciones en una carpeta y elige esa carpeta en tu nuevo teléfono para recuperarlo todo.

[Sin inicio de sesión, sin servidor, sin rastreo publicitario]
No hay cuenta ni inicio de sesión. Tus citas y grabaciones nunca salen de tu teléfono. Para comprobar si hay una versión nueva, la app solo consulta el número de versión en la App Store. (El paso de voz a texto lo hace el reconocimiento de voz de Apple en tu dispositivo.) Al final de la lista hay un pequeño banner que presenta el canal de YouTube del desarrollador. No se usa ninguna red publicitaria.

[Ligera]
SayRam solo trabaja mientras grabas o reproduces. Nada se queda funcionando en segundo plano.

[Tema oscuro y claro, 4 tamaños de texto, 9 idiomas]
Coreano, inglés, japonés, chino simplificado, chino tradicional, español, francés, alemán y portugués.

Dilo y queda agendado. SayRam.
```

## fr

### Play (fr-FR)

```
🎙 « Dentiste demain à 15h » — dites-le, c'est fait

Touchez le micro et parlez comme d'habitude. SayRam repère la date et l'heure, enregistre l'événement et fait sonner une alarme le moment venu. Fini d'ouvrir un calendrier, de choisir un jour, de régler une heure et de taper une note.

Essayez « dîner entre amis vendredi prochain à 19h », « réunion d'équipe dans 3 jours à 10h » ou « prendre mes médicaments dans 30 minutes ».

🎧 Réécoutez exactement ce que vous avez dit
Chaque événement garde son enregistrement : ▶ sur une carte fait entendre votre voix, un mot touché dans le détail rejoue ce passage, un appui long glissé sur les mots lit une partie en boucle.
(Enregistrements et relecture mot par mot : Android 13 ou ultérieur ; sur Android 12 et antérieur, vos paroles sont gardées en texte, alarmes incluses. Sans enregistrement (saisie au clavier ou Android 12 et antérieur), ▶ fait lire date, heure et contenu par la voix du téléphone, sans Internet.)

⏰ Rappels anticipés + alarme à l'heure
Une alarme pile à l'heure du rendez-vous, c'est déjà trop tard. Choisissez 10 minutes, 30 minutes, 1 heure ou un jour avant — ou dites simplement « rappelle-moi 30 minutes avant ». À l'heure prévue, l'alarme sonne, puis sonne de nouveau 1 et 2 minutes plus tard au cas où vous l'auriez manquée. Pour chaque événement, choisissez son + vibration, son seul ou vibration seule.

🔁 Anniversaires, paie, sport : une fois, c'est réglé
Enregistrez un événement, puis touchez [Annuel], [Mensuel] ou [Hebdo] : il se répète tout seul. Retrouvez-les tous dans le nouvel onglet Répéter, et sautez un seul jour si besoin.

📅 Un calendrier lisible d'un coup d'oeil
Les mois défilent de haut en bas et les noms des rendez-vous s'affichent sur chaque jour. Touchez un jour et ses rendez-vous apparaissent en bas. Touchez l'année pour voir les 12 mois sur un écran.

🧳 Vacances et déplacements
Dites "vacances du 20 au 24" et c'est enregistré comme une période, affichée en barre sur le calendrier. Si vous ajoutez quelque chose pendant vos vacances, SayRam vous prévient d'abord.

✅ Des projets qui ne s'évaporent pas
Si c'est fait, laissez le rendez-vous passé tel quel. Si vous n'avez pas pu, l'avez fait en partie ou si le projet a changé, touchez-le et choisissez sous "Comment ça s’est passé ?". La carte reçoit une étiquette et vous pouvez le reprogrammer à une nouvelle date avec alerte. Les rendez-vous à venir peuvent aussi être reportés ("Reporter") : la date d'origine garde l'étiquette "Changé" avec la nouvelle date.

🗂 Onglet Agenda
Les rendez-vous à venir sont regroupés par jour avec des repères simples comme "demain" ou "dans 3 jours", et les jours libres tiennent sur une ligne. Recherchez par contenu, choisissez une période et exportez-la en texte ou en PDF.

🤔 Pas de date ? Pas de souci
Si vous ne dites ni date ni heure, comme un rapide "acheter du lait" ou toute une réunion ou un cours, c'est enregistré à l'heure de l'enregistrement. Touchez "Définir" plus tard pour choisir une date et recevoir une alerte.

💾 Sauvegarde et changement de téléphone
Sauvegardez tous vos événements et enregistrements dans un seul dossier, puis sélectionnez ce dossier sur votre nouveau téléphone pour tout retrouver.

🚫 Sans inscription · Sans autorisation Internet · Sans suivi publicitaire
Pas de compte, pas de connexion. Vos événements et enregistrements restent sur votre téléphone. L'application ne demande même pas l'accès à Internet : elle ne peut donc envoyer vos données nulle part. (La conversion de la voix en texte est assurée par le service de reconnaissance vocale de votre téléphone.) En bas de la liste, une petite bannière présente la chaîne et une autre appli du développeur. Aucun réseau publicitaire n'est utilisé : rien n'est collecté à des fins de publicité.

🌗 Thème sombre et clair, 4 tailles de texte, 9 langues
Coréen, anglais, japonais, chinois simplifié, chinois traditionnel, espagnol, français, allemand et portugais.

Dites-le, c'est noté. SayRam.
```

### App Store (fr-FR)

```
["Dentiste demain à 15 h" : dites-le, c'est fait]

Touchez le micro et parlez comme d'habitude. SayRam repère la date et l'heure, les note comme un rendez-vous et vous prévient le moment venu.

Essayez "dîner avec des amis vendredi à 19 h", "réunion d'équipe dans 3 jours à 10 h", "prendre mes médicaments dans 30 minutes" ou "vacances du 20 au 24".

[Fait pour vous si]
- Saisir des rendez-vous sur un petit clavier vous pèse
- Vous avez les mains prises, au volant ou en cuisine, et voulez noter un projet tout de suite
- Vous préférez réentendre ce que vous avez dit plutôt que lire une note courte
- Vous cherchez une app d'alarmes et d'agenda simple pour vos parents

[Réécoutez exactement ce que vous avez dit]
Chaque rendez-vous garde son enregistrement. Touchez le bouton lecture pour entendre votre propre voix, ou ouvrez le détail et touchez un mot pour réécouter seulement ce passage. Maintenez et glissez sur les mots pour n'écouter que la partie utile. Les rendez-vous sans enregistrement s'écoutent aussi : la voix du téléphone lit la date, l'heure et le contenu.

[Rappel en avance et alerte à l'heure]
Choisissez 10 minutes, 30 minutes, 1 heure ou 1 jour avant, ou dites simplement "préviens-moi 30 minutes avant". Une alerte arrive à l'heure, puis de nouveau 1 et 2 minutes après au cas où vous l'auriez manquée. Si l'iPhone est en mode silencieux ou qu'un mode de concentration est actif, l'alerte peut arriver sans son.

[Anniversaires, paie, sport : une fois, c'est réglé]
Enregistrez un événement, puis touchez [Annuel], [Mensuel] ou [Hebdo] : il se répète tout seul. Retrouvez-les tous dans le nouvel onglet Répéter, et sautez un seul jour si besoin.

[Un calendrier lisible d'un coup d'oeil]
Comme le Calendrier de l'iPhone, les mois défilent de haut en bas et les noms des rendez-vous s'affichent sur chaque jour. Touchez un jour et ses rendez-vous apparaissent en bas. Touchez l'année pour voir les 12 mois sur un écran.

[Vacances et déplacements]
Dites "vacances du 20 au 24" et c'est enregistré comme une période, affichée en barre sur le calendrier. Si vous ajoutez quelque chose pendant vos vacances, SayRam vous prévient d'abord.

[Des projets qui ne s'évaporent pas]
Si c'est fait, laissez le rendez-vous passé tel quel. Si vous n'avez pas pu, l'avez fait en partie ou si le projet a changé, touchez-le et choisissez sous "Comment ça s’est passé ?". La carte reçoit une étiquette et vous pouvez le reprogrammer à une nouvelle date avec alerte. Les rendez-vous à venir peuvent aussi être reportés ("Reporter") : la date d'origine garde l'étiquette "Changé" avec la nouvelle date.

[Onglet Agenda]
Les rendez-vous à venir sont regroupés par jour avec des repères simples comme "demain" ou "dans 3 jours", et les jours libres tiennent sur une ligne. Recherchez par contenu, choisissez une période et exportez-la en texte ou en PDF.

[Pas de date ? Pas de souci]
Si vous ne dites ni date ni heure, comme un rapide "acheter du lait" ou toute une réunion ou un cours, c'est enregistré à l'heure de l'enregistrement. Touchez "Définir" plus tard pour choisir une date et recevoir une alerte.

[Sauvegarde et nouveau téléphone]
Sauvegardez tous les rendez-vous et enregistrements dans un dossier, puis choisissez ce dossier sur votre nouveau téléphone pour tout retrouver.

[Sans connexion, sans serveur, sans pistage publicitaire]
Pas de compte, pas de connexion. Vos rendez-vous et enregistrements ne quittent jamais votre téléphone. Pour vérifier s'il existe une nouvelle version, l'app demande uniquement le numéro de version à l'App Store. (La transcription de la voix en texte est faite par la reconnaissance vocale d'Apple sur votre appareil.) Une petite bannière en bas de la liste présente la chaîne YouTube du développeur. Aucun réseau publicitaire n'est utilisé.

[Thème sombre et clair, 4 tailles de texte, 9 langues]
Coréen, anglais, japonais, chinois simplifié, chinois traditionnel, espagnol, français, allemand et portugais.

Dites-le, c'est noté. SayRam.
```

## de

### Play (de-DE)

```
🎙 „Zahnarzt morgen um 15 Uhr“ – sagen, fertig

Tippe auf das Mikrofon und sprich so, wie du immer sprichst. SayRam erkennt Datum und Uhrzeit, speichert daraus einen Termin und lässt einen Alarm klingeln, wenn es so weit ist. Schluss mit Kalender öffnen, Tag auswählen, Uhrzeit einstellen und Notiz tippen.

Probier „Abendessen mit Freunden nächsten Freitag um 19 Uhr“, „Teammeeting in 3 Tagen um 10 Uhr“ oder „in 30 Minuten Tabletten nehmen“.

🎧 Hör genau, was du gesagt hast
Jeder Termin behält seine Aufnahme. Tippe auf einer Karte auf ▶, um deine Stimme zu hören, oder in der Detailansicht auf ein Wort, um nur diese Stelle abzuspielen. Halte gedrückt und ziehe über Wörter, um einen Abschnitt in Schleife zu hören.
(Aufnahmen und Wort-Wiedergabe ab Android 13; unter Android 12 und älter wird das Gesagte als Text gespeichert, Termine und Alarme funktionieren genauso. Termine ohne Aufnahme liest die Stimme des Handys nach ▶ vor, ohne Internet.)

⏰ Vorab-Erinnerungen + Alarm zur Terminzeit
Ein Alarm genau zur Terminzeit kommt schon zu spät. Wähle beliebig aus 10 Minuten, 30 Minuten, 1 Stunde oder einem Tag vorher – oder sag einfach „erinnere mich 30 Minuten vorher“. Zur eingestellten Zeit klingelt der Alarm und noch einmal 1 und 2 Minuten später, falls du ihn überhört hast. Für jeden Termin wählst du Ton + Vibration, nur Ton oder nur Vibration.

🔁 Geburtstag, Zahltag, Sport: einmal eintragen, fertig
Termin speichern, dann [Jährlich], [Monatlich] oder [Wöchentlich] tippen – schon wiederholt er sich von selbst. Im neuen Tab „Serien“ siehst du alle auf einen Blick und kannst einen einzelnen Tag aussetzen.

📅 Ein Kalender auf einen Blick
Die Monate scrollen nach oben und unten, und die Terminnamen stehen direkt an den Tagen. Tippe auf einen Tag, und seine Termine erscheinen von unten. Mit zwei Fingern kleinen Text vergrößern oder auf das Jahr tippen, um alle 12 Monate auf einem Bildschirm zu sehen.

🧳 Urlaub und Dienstreisen
Sag "Urlaub vom 20. bis zum 24." und es wird als Zeitraum gespeichert und als Balken im Kalender gezeigt. Trägst du etwas während deines Urlaubs ein, weist SayRam dich vorher darauf hin.

✅ Pläne, die nicht einfach verschwinden
Erledigt? Dann lass den vergangenen Termin einfach so. Nicht geschafft, nur halb erledigt oder hat sich der Plan geändert, tippe darauf und wähle unter "Wie lief es?". Die Karte bekommt ein Etikett, und du kannst den Termin mit Hinweis auf ein neues Datum legen. Auch künftige Termine lassen sich verschieben ("Verschieben"): Das ursprüngliche Datum behält das Etikett "Geändert" mit dem neuen Datum.

🗂 Termine-Tab
Kommende Termine sind nach Tagen sortiert, mit einfachen Angaben wie "morgen" oder "in 3 Tagen", freie Tage stehen in einer Zeile. Suche nach Inhalt, wähle einen Zeitraum und exportiere ihn als Text oder PDF.

🤔 Kein Datum? Kein Problem
Ohne Datum und Uhrzeit, etwa bei "Milch kaufen" oder einer Vorlesung, wird es zur Aufnahmezeit gespeichert. Tippe später auf "Festlegen", um ein Datum zu wählen und einen Hinweis zu bekommen.

💾 Backup und Umzug aufs neue Handy
Sichere alle Termine und Aufnahmen in einem Ordner und wähle diesen Ordner auf deinem neuen Handy aus, um alles zurückzuholen.

🚫 Keine Anmeldung · Keine Internetberechtigung · Kein Werbe-Tracking
Es gibt kein Konto und keinen Login. Deine Termine und Aufnahmen bleiben auf deinem Handy. Die App fordert nicht einmal Internetzugriff an und kann deine Daten daher nirgendwohin senden. (Die Umwandlung von Sprache in Text übernimmt der Spracherkennungsdienst auf deinem Handy.) Am Ende der Liste gibt es ein kleines Banner, das auf den Kanal und eine weitere App des Entwicklers hinweist. Es wird kein Werbenetzwerk verwendet, daher werden keine Daten für Werbung erhoben.

🌗 Dunkles und helles Design, 4 Textgrößen, 9 Sprachen
Koreanisch, Englisch, Japanisch, vereinfachtes Chinesisch, traditionelles Chinesisch, Spanisch, Französisch, Deutsch und Portugiesisch.

Sag es, und es ist eingeplant. SayRam.
```

### App Store (de-DE)

```
["Zahnarzt morgen um 15 Uhr" - sagen, fertig]

Tippe auf das Mikrofon und sprich ganz normal. SayRam erkennt Datum und Uhrzeit, trägt sie als Termin ein und erinnert dich rechtzeitig. Kein Kalender öffnen, Tag wählen, Uhrzeit einstellen und Notiz tippen mehr.

Probier "Freitag um 19 Uhr Abendessen mit Freunden", "in 3 Tagen um 10 Uhr Teammeeting", "in 30 Minuten Tabletten nehmen" oder "Urlaub vom 20. bis zum 24.".

[Genau richtig, wenn]
- dir das Tippen von Terminen auf einer kleinen Tastatur lästig ist
- du die Hände voll hast, beim Fahren oder Kochen, und einen Plan sofort festhalten willst
- du lieber hörst, was du gesagt hast, als eine kurze Notiz zu lesen
- du eine einfache Wecker- und Termin-App für deine Eltern suchst
- du eine leichte App ohne Registrierung möchtest

[Hör genau, was du gesagt hast]
Jeder Termin behält seine Aufnahme. Tippe auf Wiedergabe, um deine eigene Stimme zu hören, oder öffne die Details und tippe auf ein Wort, um nur diese Stelle zu wiederholen. Halte gedrückt und zieh über die Wörter, um nur den gewünschten Abschnitt zu hören. Termine ohne Aufnahme lassen sich auch anhören: Die Stimme des Telefons liest Datum, Uhrzeit und Inhalt vor.

[Vorab-Erinnerung und pünktlicher Hinweis]
Wähle 10 Minuten, 30 Minuten, 1 Stunde oder 1 Tag vorher, oder sag einfach "erinnere mich 30 Minuten vorher". Zur Uhrzeit kommt ein Hinweis und 1 und 2 Minuten später noch einmal, falls du ihn verpasst hast. Ist das iPhone stumm geschaltet oder ein Fokus aktiv, kann der Hinweis ohne Ton kommen.

[Geburtstag, Zahltag, Sport: einmal eintragen, fertig]
Termin speichern, dann [Jährlich], [Monatlich] oder [Wöchentlich] tippen - schon wiederholt er sich von selbst. Im neuen Tab "Serien" siehst du alle auf einen Blick und kannst einen einzelnen Tag aussetzen.

[Ein Kalender auf einen Blick]
Wie im iPhone-Kalender scrollen die Monate nach oben und unten, und die Terminnamen stehen direkt an den Tagen. Tippe auf einen Tag, und seine Termine erscheinen von unten. Mit zwei Fingern kleinen Text vergrößern oder auf das Jahr tippen, um alle 12 Monate auf einem Bildschirm zu sehen.

[Urlaub und Dienstreisen]
Sag "Urlaub vom 20. bis zum 24." und es wird als Zeitraum gespeichert und als Balken im Kalender gezeigt. Trägst du etwas während deines Urlaubs ein, weist SayRam dich vorher darauf hin.

[Pläne, die nicht einfach verschwinden]
Erledigt? Dann lass den vergangenen Termin einfach so. Nicht geschafft, nur halb erledigt oder hat sich der Plan geändert, tippe darauf und wähle unter "Wie lief es?". Die Karte bekommt ein Etikett, und du kannst den Termin mit Hinweis auf ein neues Datum legen. Künftige Termine lassen sich verschieben; das alte Datum zeigt dann "Geändert" mit dem neuen Datum.

[Termine-Tab]
Kommende Termine sind nach Tagen sortiert, mit einfachen Angaben wie "morgen" oder "in 3 Tagen", freie Tage stehen in einer Zeile. Suche nach Inhalt, wähle einen Zeitraum und exportiere ihn als Text oder PDF.

[Kein Datum? Kein Problem]
Ohne Datum und Uhrzeit, etwa bei "Milch kaufen" oder einer Vorlesung, wird es zur Aufnahmezeit gespeichert. Tippe später auf "Festlegen", um ein Datum zu wählen und einen Hinweis zu bekommen.

[Sicherung und neues Telefon]
Sichere alle Termine und Aufnahmen in einem Ordner und wähle diesen Ordner auf dem neuen Telefon, um alles zurückzuholen.

[Kein Login, kein Server, kein Werbe-Tracking]
Kein Konto, keine Anmeldung. Deine Termine und Aufnahmen verlassen nie dein Handy. Um nach einer neuen Version zu suchen, fragt die App im App Store nur die Versionsnummer ab. (Die Umwandlung von Sprache in Text übernimmt die Apple-Spracherkennung auf deinem Gerät.) Ein kleines Banner am Ende der Liste stellt den YouTube-Kanal des Entwicklers vor. Es wird kein Werbenetzwerk verwendet.

[Dunkles und helles Design, 4 Textgrößen, 9 Sprachen]
Koreanisch, Englisch, Japanisch, vereinfachtes Chinesisch, traditionelles Chinesisch, Spanisch, Französisch, Deutsch und Portugiesisch.

Sag es, und es ist eingeplant. SayRam.
```

## pt

### Play (pt-BR)

```
🎙 "Dentista amanhã às três da tarde" — falou, está pronto

Toque no microfone e fale do jeito que você fala no dia a dia. O SayRam identifica a data e a hora, salva como um compromisso e toca um alarme quando chegar a hora. Chega de abrir o calendário, escolher o dia, ajustar o horário e digitar uma anotação.

Experimente "jantar com os amigos na sexta que vem às sete", "reunião da equipe daqui a três dias às dez da manhã" ou "tomar meus remédios em trinta minutos".

🎧 Ouça exatamente o que você disse
Cada compromisso guarda a sua gravação. Toque em ▶ no cartão para ouvir a sua própria voz, ou abra a tela de detalhes e toque em uma palavra para repetir só aquele trecho. Toque e segure, depois arraste pelas palavras, para repetir em loop a parte de que você precisa.
(As gravações salvas e a repetição por palavra exigem Android 13 ou superior. No Android 12 e anteriores, o que você fala é salvo como texto, e os compromissos e alarmes funcionam do mesmo jeito.)
Compromissos sem gravação (digitados ou salvos no Android 12 e anteriores) também podem ser ouvidos: toque em ▶ e a voz do celular lê a data, a hora e o conteúdo, sem usar a internet.

⏰ Lembretes antecipados + alarme na hora certa
Um alarme bem na hora do compromisso já é tarde demais. Escolha entre 10 minutos, 30 minutos, 1 hora ou um dia antes — ou simplesmente diga "me lembre trinta minutos antes". No horário definido o alarme toca, e toca de novo 1 e 2 minutos depois, caso você não tenha ouvido. Em cada compromisso, escolha som + vibração, só som ou só vibração.

🔁 Aniversários, salário, academia: uma vez e pronto
Salve um compromisso e toque em [Anual], [Mensal] ou [Semanal] para ele se repetir sozinho. Veja todos na nova aba Repetir e pule só um dia quando precisar.

📅 Um calendário fácil de ler
Os meses rolam para cima e para baixo e os nomes dos compromissos aparecem em cada dia. Toque num dia e os compromissos sobem pela parte de baixo. Use dois dedos para ampliar o texto pequeno ou toque no ano para ver os 12 meses numa só tela.

🧳 Férias e viagens de trabalho
Diga "férias do dia 20 ao dia 24" e fica salvo como um período, mostrado como uma barra no calendário. Se você marcar algo durante as férias, o SayRam avisa antes.

✅ Planos que não ficam pelo caminho
Se você fez, deixe o compromisso passado como está. Se não conseguiu, fez só uma parte ou o plano mudou, toque nele e escolha em "Como foi?". O cartão ganha uma etiqueta e você pode remarcar para uma nova data com aviso. Compromissos futuros também podem ser adiados ("Adiar"): a data original fica com a etiqueta "Mudou" e a nova data.

🗂 Aba de compromissos
Os próximos compromissos ficam agrupados por dia, com indicações simples como "amanhã" ou "daqui a 3 dias", e os dias livres aparecem numa linha. Pesquise pelo conteúdo, escolha um período e exporte como texto ou PDF.

🤔 Sem data? Sem problema
Se você não disser data nem hora, como um rápido "comprar leite" ou uma reunião ou aula inteira, fica salvo no horário em que você gravou. Depois toque em "Definir" para escolher a data e receber um aviso.

💾 Backup e troca de celular
Faça backup de todos os compromissos e gravações em uma única pasta e, no celular novo, escolha essa pasta para trazer tudo de volta.

🚫 Sem cadastro · Sem permissão de internet · Sem rastreamento de anúncios
Não há conta nem login. Seus compromissos e gravações ficam no seu celular. O app nem sequer solicita acesso à internet, então não tem como enviar seus dados para lugar nenhum. (A conversão de fala em texto é feita pelo serviço de reconhecimento de voz do seu celular.) No fim da lista há um pequeno banner que apresenta o canal e outro app do desenvolvedor. Nenhuma rede de anúncios é usada, então nada é coletado para publicidade.

🌗 Tema escuro e claro, 4 tamanhos de texto, 9 idiomas
Coreano, inglês, japonês, chinês simplificado, chinês tradicional, espanhol, francês, alemão e português.

Falou, está agendado. SayRam.
```

### App Store (pt-BR)

```
["Dentista amanhã às 3 da tarde": falou, pronto]

Toque no microfone e fale do seu jeito. O SayRam entende a data e a hora, anota como compromisso e avisa você na hora certa. Nada de abrir o calendário, escolher o dia, ajustar a hora e digitar a nota.

Experimente "jantar com amigos na sexta às 7 da noite", "reunião da equipe daqui a 3 dias às 10 da manhã", "tomar o remédio daqui a 30 minutos" ou "férias do dia 20 ao dia 24".

[Feito para você se]
- Digitar compromissos num teclado pequeno é cansativo
- Suas mãos estão ocupadas, dirigindo ou cozinhando, e você quer salvar um plano na hora
- Você prefere ouvir o que disse a ler uma nota curta
- Você quer um app de alarmes e agenda simples para seus pais
- Você procura um app leve, que se usa na hora, sem cadastro

[Ouça de novo exatamente o que você disse]
Cada compromisso guarda a gravação. Toque no botão de reproduzir para ouvir sua própria voz, ou abra os detalhes e toque numa palavra para repetir só aquele trecho. Mantenha pressionado e arraste sobre as palavras para ouvir só a parte que precisa. Compromissos sem gravação também podem ser ouvidos: a voz do celular lê a data, a hora e o conteúdo.

[Lembrete antecipado e aviso na hora]
Escolha 10 minutos, 30 minutos, 1 hora ou 1 dia antes, ou simplesmente diga "me avise 30 minutos antes". Um aviso chega na hora certa e de novo 1 e 2 minutos depois, caso você não tenha ouvido. Se o iPhone estiver no modo silencioso ou com um Foco ativado, o aviso pode chegar sem som.

[Aniversários, salário, academia: uma vez e pronto]
Salve um compromisso e toque em [Anual], [Mensal] ou [Semanal] para ele se repetir sozinho. Veja todos na nova aba Repetir e pule só um dia quando precisar.

[Um calendário fácil de ler]
Como no Calendário do iPhone, os meses rolam para cima e para baixo e os nomes dos compromissos aparecem em cada dia. Toque num dia e os compromissos sobem pela parte de baixo. Use dois dedos para ampliar o texto pequeno ou toque no ano para ver os 12 meses numa só tela.

[Férias e viagens de trabalho]
Diga "férias do dia 20 ao dia 24" e fica salvo como um período, mostrado como uma barra no calendário. Se você marcar algo durante as férias, o SayRam avisa antes.

[Planos que não ficam pelo caminho]
Se você fez, deixe o compromisso passado como está. Se não conseguiu, fez só uma parte ou o plano mudou, toque nele e escolha em "Como foi?". O cartão ganha uma etiqueta e você pode remarcar para uma nova data com aviso. Compromissos futuros também podem ser adiados ("Adiar"): a data original fica com a etiqueta "Mudou" e a nova data.

[Aba de compromissos]
Os próximos compromissos ficam agrupados por dia, com indicações simples como "amanhã" ou "daqui a 3 dias", e os dias livres aparecem numa linha. Pesquise pelo conteúdo, escolha um período e exporte como texto ou PDF.

[Sem data? Sem problema]
Se você não disser data nem hora, como um rápido "comprar leite" ou uma reunião ou aula inteira, fica salvo no horário em que você gravou. Depois toque em "Definir" para escolher a data e receber um aviso.

[Backup e troca de celular]
Faça backup de todos os compromissos e gravações numa pasta e escolha essa pasta no celular novo para recuperar tudo.

[Sem login, sem servidor, sem rastreamento de anúncios]
Não há conta nem login. Seus compromissos e gravações nunca saem do seu celular. Para verificar se há uma nova versão, o app consulta na App Store apenas o número da versão. (A conversão de voz em texto é feita pelo reconhecimento de fala da Apple no seu aparelho.) Um pequeno banner no fim da lista apresenta o canal do desenvolvedor no YouTube. Nenhuma rede de anúncios é usada.

[Leve]
O SayRam só trabalha enquanto você grava ou reproduz. Nada fica rodando em segundo plano.

[Tema escuro e claro, 4 tamanhos de texto, 9 idiomas]
Coreano, inglês, japonês, chinês simplificado, chinês tradicional, espanhol, francês, alemão e português.

Falou, está agendado. SayRam.
```
