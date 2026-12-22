# 세이람(SayRam) 작업 인계 — 같은 맥의 다른 계정에서 이어 하기

작성: 2026-10-14 밤, **4장 갱신 2026-11-21 저녁**. 작업 브랜치는 `main`(커밋 `2bdaba4`까지 푸시됨).

> **최신(2026-12-22 밤): 1.2.9 양쪽 제출 — 재제출 금지. 이 판으로 1차 개발 완료(사용자 12-22 "마무리하고 1차 계발 완료", "현장에서 요청나오면 그때 수정하자").** App Store 1.2.9(29) WAITING_FOR_REVIEW, Play 1.2.9 vc16 프로덕션 검토 전송(AAB `~/Library/Developer/sayram-aab/sayram-1.2.9-vc16.aab`). 앱 코드 `4d12feb`(가지 `fix/1.2.9`, main 미병합 — 사용자 "아직"). 바뀐 것: iOS 울리는 중 앱을 열면 끄기 카드(고친버그 87), 밀어서 끄기 iOS·Android(89).
> - **알고 올린 것:** Android TalkBack에서 사람이 손으로 두 번 탭해 끈 확인은 없음(가상 터치로는 꺼짐). 요청이 오면 본다 — `docs/checklist-1.2.9.md` 맨 아래.
> - **다음에 고칠 일이 생기면:** 공용 `@susu/common` SlideToStop으로 바꾸기로 한 것(사용자 "추천대로해" 12-20)도 그때 같이.

> **(2026-12-09 밤): 1.2.8 양쪽 제출 — 재제출 금지.** App Store 1.2.8(28) WAITING_FOR_REVIEW(TestFlight 28 포함), Play 1.2.8 vc15 프로덕션 검토 전송(AAB `~/Library/Developer/sayram-aab/sayram-1.2.8-vc15.aab`). 사용자 "올려 둘다"(12-09). 가지 fix/1.2.8 `eb14bdc`, main 미병합.

> **(2026-12-09 저녁): 1.2.8 점검 끝·커밋·푸시(가지 `fix/1.2.8`), 올리기 전.** 1.2.8(iOS 28·Android vc15): 홍보 배너 9개 언어(말하는 사진첩 포함), 마이크 멈춤 안내, 녹음 줄 [취소](시안 승낙), iOS 다시 녹음 취소가 앞 녹음을 지우던 것 고침(녹음마다 새 파일), 남은 임시 녹음 정리, 편집기 머리줄 겹침(독일어 큰 글자) 안 A — 안 들어갈 때만 제목 둘째 줄(디자인 창 PASS), Android 워치 재알림 7003(무진동, 결정 A). jest 1054·tsc 통과. 노트 PIN 잠금 위 울림 화면·잠금 그대로 끄기 확인(12-09 18:59). 실제 워치 확인은 사용자 "워치 없이 가"로 생략. **다음:** 관리 창 재판정 → 사용자 "올려" → TestFlight(tf28)·ASC 1.2.8(v128)·Play vc15(출시 노트 `docs/release-1.2.8-notes.md`). 상세 `docs/checklist-1.2.8.md`.

> **(2026-12-09 낮): 1.2.8 남은 알람 일 끝, 커밋 전(가지 `fix/1.2.8`).** 워치용 7003 점검 지적 반영(`AlarmService.kt`): 첫 칸은 무진동 채널+localOnly(워치엔 7002 한 장·한 번), 조용한 칸에서 워치로 보내며 다시 알림, CATEGORY_ALARM(방해 금지 '알람만'도 통과 — 32 확인), 누르면 7002와 같은 앱 열기, 앱에서 끄면 묶음 기준으로 7003 지움, 미리 알림→본 알람이면 글 바꿈. **setSilent는 쓰지 말 것**(7003이 7002 옆으로 올라와 7002가 접힘). 32·노트 경계 누르기 모두 꺼짐(32: 7002 5/5·7003 3/3, 노트 7/7), jest 1032/1032·tsc 통과. 노트는 +1분 뒤 알림 줄을 다시 열면 7003이 7002 위(두 줄 다 끄기). 남은 것: 마이크 안내 "[취소]" 문구(취소 버튼 시안 승낙 대기), 실제 워치 확인, 소리만 모드 기기 시험(알람 볼륨 최소 1이라 소리 남), verify-fix·alarm-logic 에이전트 재점검(이번엔 실행 에이전트가 스스로 훑음). 노트에 시험 일정 "w9 노트 시험"·끝난 7002 알림 하나 남음(다른 창이 노트를 써서 못 지움 — 지난 일정에서 🗑). 상세 `docs/checklist-1.2.8.md` 맨 아래.

> **(2026-12-08 밤): 1.2.8 개발·기기 시험 끝, 커밋 전(가지 `fix/1.2.8`).** 홍보 배너 9개 언어(사진첩·수수뮤직·수수여행, 후원은 한국어 Android만, 교대알람 뺌), 마이크 멈춤 안내(사진첩에서 가져옴), Android 워치 재진동(7003 첫 칸 먼저 + 제자리 다시 알림 — 32·노트 경계 누르기 각 5/5). 버전 1.2.8/28/vc15. jest 1028/1028·tsc 통과, verify-fix·alarm-logic 막을 문제 없음. 32·노트 시험 알람 0·시험 일정 지움. **남은 것:** 점검 지적(7003 base 기준 지우기·미리 알림 글 갱신, 편집기·자세히 녹음의 "[취소]" 문구 불일치 등) 코드 반영 안 함 — 고치면 Android 재빌드 후 경계 누르기 재시험 필요(알람 시험은 12-09 10시 이후). 상세 `docs/checklist-1.2.8.md` 맨 아래.

> **최신(2026-11-29): 1.2.6 양쪽 제출 — 재제출 금지.** App Store 빌드 26 심사 대기, Play vc13 프로덕션 검토 중. 반복 일정(매년·매월·매주, 음력은 한국어 말로만)·'반복' 탭·건너뛰기, 9개 언어. 스크린샷 8장(03-repeat 추가, 옛 세트 `store-assets/_backup-1.2.5/`), 설명 실제 넣은 글 `docs/store-desc-1.2.6-applied.md`(App Store는 이모지 불가라 [제목] 형식, 4000자 넘는 언어는 '가볍게' 문단 뺌). 출시 노트 `docs/release-1.2.6-notes.md`, 체크리스트 `docs/checklist-1.2.6.md`. 다음 판 후보는 체크리스트 맨 아래.

> **최신(2026-11-30): 1.2.7 양쪽 제출 — 재제출 금지.** App Store 빌드 27 심사 대기, Play vc14 프로덕션 검토 중(가지 `fix/1.2.7` 73bc867 푸시, main 미병합). Android [알람 끄기]·재알림 겹침(고친버그 47), 설정 읽어 주기 라벨 번역. 체크리스트 `docs/checklist-1.2.7.md`.
>
> **다음 판(1.2.8)에 넣을 것 — 홍보 배너 9개 언어(2026-11-30 사용자 지시: "광고 한국어만 만들지 9개국어 전체 포함시켜서 다음번 업그레이드 할 때 넣어줘").** 지금 `lib/promo.ts`는 한국어 화면에서만 교대알람(Android)·말하는 사진첩(iOS)·수수여행 슬라이드를 보이고, 다른 언어는 수수뮤직 하나뿐이다.
> - 교대알람·사진첩·수수여행 슬라이드를 9개 언어 모두에 보이게 하고 제목·부제를 `lib/i18n`에 번역 키로 넣는다(i18nParity가 잡음). 다른 언어의 교대알람 이름은 교대알람 스토어 제목(영문 RotaWake 등)을 확인해 맞춘다.
> - 사진첩 주소 `apps.apple.com/kr/...` → 나라 없는 주소(`apps.apple.com/app/id6829163878`). 사진첩 Play 정식 출시가 확인되면 Android 슬라이드도 더한다(사진첩 쪽 확인 뒤).
> - 계좌 후원(☕, Android)은 한국 계좌라 한국어 화면에만 둔다(바꾸려면 사용자 확인).
> - 언어별로 배너 글이 잘리는지(numberOfLines 1) 미니·32에서 de/fr 캡처로 확인.
>
> **다음 판(1.2.8)에 넣을 것 — 마이크 멈춤 안내(2026-12-07 사진첩 창 전달, 사용자 지시 "녹음만 세이람에 넘기는 거야").** 음성 인식기가 거절도 응답도 안 하면 '준비 중'에서 끝없이 멈추는 문제(사진첩 고친버그 73). 새로 짜지 말고 `~/Desktop/daniel-project/Albummory/src/components/ListenPanel.tsx`(d435454)의 `STUCK_MS=8000`·`useMicStuck(waiting)`·`MicStuck`(안내 + [설정 열기] `Linking.openSettings()`)을 가져와 세이람 녹음 시작의 '준비 중' 자리에 건다. 문구 micStuck 9개 언어는 사진첩 `src/i18n/*.ts` 원문 그대로. 넣은 뒤 `본부/공용기능-맞춤표.md` '마이크 멈춤 안내' 줄의 세이람 칸 채우기.
> - 워치 재진동(1.2.7 남은 것: 폰 사용 중엔 +1/+2분에 워치가 다시 진동 안 함)도 1.2.8에서 다시 시도.

다른 macOS 계정에서는 이 계정의 `/Users/daniel` 폴더(바탕화면 포함)와 `~/.claude`(대화 기록·메모리·에이전트)를 볼 수 없습니다. 그래서 이어 하는 데 필요한 것을 모두 저장소 안에 넣었습니다.

| 무엇 | 저장소 안 위치 |
|---|---|
| 프로젝트 지침(이름 구분·규칙) | `CLAUDE.md` |
| 진행 기록(날짜별 무엇을 했나) | `.claude/memory/project_mallo_progress.md` |
| 버그 이력 | `.claude/bugs.md` |
| 기억해 둔 주의사항(원래 `~/.claude/.../memory`) | `docs/handoff/memory/` |
| 에이전트 정의(verify-fix·alarm-logic 등 8개) | `.claude/agents/` — 프로젝트 에이전트라 다른 계정에서도 그대로 쓰인다 |
| Android 화면 조작·스크린샷 도구 | `scripts/dev/ui.py`, `scripts/dev/pad.py` |
| Play 출시 안내 | `docs/PLAY_CONSOLE_GUIDE.md` |

## 1. 이름 (정확히)

- **앱 이름은 세이람, 영문 SayRam**입니다. 스토어 제목은 "SayRam 세이람 – 말로 하는 알람·일정".
- **패키지 이름·번들 ID는 `com.danielpark.sayram`**입니다(Android·iOS 모두).
- **말로(Mallo)**는 옛 이름입니다. 저장소 `danielpark64/mallo-ios`, 폴더 `Mallo`, 코드 namespace `com.danielpark.mallo`, 모듈 `modules/mallo-alarm`, 데이터 폴더 `Documents/mallo`에만 남아 있고, 바꾸지 않습니다(바꾸면 기존 데이터 경로·네이티브 클래스가 깨짐).
- **교대알람**(AlarmApp, `com.danielpark.alarmapp`)은 별개 앱입니다. 세이람의 홍보 배너가 소개만 합니다.

## 2. 새 계정에서 처음 준비

1. **GitHub 접근**: 이 계정의 SSH 키는 새 계정에 없습니다. 새 계정에서 SSH 키를 만들어 GitHub(danielpark64)에 등록하거나 HTTPS로 받습니다.
   ```bash
   git clone git@github.com:danielpark64/mallo-ios.git ~/dev/sayram
   ```
   ```bash
   cd ~/dev/sayram && git checkout claude/awesome-pasteur-jgemfk
   ```
   - **iCloud 동기화 폴더(Desktop·Documents) 밖에 두세요.** iCloud가 `파일 2.java` 같은 중복을 만들어 빌드가 계속 깨집니다(이 계정에서 여러 번 겪음).
2. **도구**: Node(이 계정과 같은 메이저 버전), Xcode 27, Android Studio(SDK·adb), CocoaPods. `npm install`.
3. **네이티브 폴더 만들기**: `android/`, `ios/`는 커밋되지 않습니다(.gitignore). 새로 만듭니다.
   ```bash
   npx expo prebuild --clean
   ```
   - 서명·앱 이름 현지화·권한 제거는 `plugins/`와 `app.json`(`blockedPermissions`)이 자동으로 넣습니다.
   - iOS 프로젝트·스킴 이름이 이 계정과 다를 수 있습니다(이 계정은 `ios/app.xcworkspace`, 스킴 `app`). `ls ios`로 확인해 아래 명령을 맞춥니다.
   - `cd ios && LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 pod install` — Ruby 4에서 이 변수 없이 돌리면 `Unicode Normalization` 오류로 죽습니다.
4. **Xcode 계정**: Xcode › Settings › Accounts에 Apple ID 로그인(사용자가 직접). 팀 `T5Z6ACK2PU`. 새 번들 ID는 로그인해야 프로파일이 만들어집니다.
5. **Claude Code**: 새 계정에서 저장소 폴더를 열면 `CLAUDE.md`와 `.claude/agents/`가 자동으로 적용됩니다. 전역 지침(한국어로 답하기 등)은 새 계정의 `~/.claude/CLAUDE.md`에 없으므로, 첫 대화에서 "CLAUDE.md와 docs/HANDOFF.md를 읽고 이어서 해줘"라고 시작하세요. `docs/handoff/memory/`의 메모는 필요하면 새 계정의 메모리로 옮겨 달라고 하면 됩니다.

## 3. 기기

| 기기 | 식별자 | 연결 | 설치 방법 |
|---|---|---|---|
| 폰(iPhone 17 Pro Max) | UDID `00008150-000C61A11AE9401C` | 무선(devicectl) | 아래 iOS 명령. 무료 개발 프로파일이라 **7일마다 재설치**(마지막 설치 10-14) |
| 미니(iPad mini 6) | UDID `00008110-00061C9C02FB801E` | USB | 같음. 무료 프로파일은 기기당 앱 3개 한도(세이람·교대알람·WebDriverAgentRunner) |
| 32(Galaxy, Android 13) | adb `RF9R3049REV` | USB | `adb -s RF9R3049REV install -r <apk>` |
| 노트(Note10+, Android 12) | adb `R3CM909QRGK` | USB | **adb install이 멈춤** → `adb push <apk> /data/local/tmp/sayram.apk` 후 `adb shell pm install -r /data/local/tmp/sayram.apk`, 그리고 `pm grant com.danielpark.sayram android.permission.RECORD_AUDIO` |
| 플립 | adb `R5CR80EAMRE` | 미연결 | 커버 화면 알람 미검증 |

- 노트는 Android 12라 **녹음 파일 없이 글만 저장**됩니다(녹음기와 인식기가 마이크를 같이 못 씀 — `lib/voiceCapture.ts`). 정상입니다.
- 폰 데이터 사본이 이 계정 바탕화면 `세이람_데이터백업_2026-10-13`에 있습니다(새 계정에선 안 보임).

### 빌드 명령 (이 계정에서 검증)

```bash
find node_modules ios android modules -name "* [0-9].*" -delete
```
```bash
cd android && ./gradlew assembleRelease
```
```bash
xcodebuild -workspace ios/app.xcworkspace -scheme app -configuration Release -destination "id=00008150-000C61A11AE9401C" -derivedDataPath "$HOME/Library/Developer/Xcode/DerivedData/mallo-manual" -allowProvisioningUpdates -allowProvisioningDeviceRegistration CODE_SIGN_STYLE=Automatic DEVELOPMENT_TEAM=T5Z6ACK2PU build
```
```bash
xcrun devicectl device install app --device 00008150-000C61A11AE9401C "$HOME/Library/Developer/Xcode/DerivedData/mallo-manual/Build/Products/Release-iphoneos/app.app"
```
- APK: `android/app/build/outputs/apk/release/app-release.apk`. 업로드용 AAB: `./gradlew bundleRelease`.
- 테스트: `npx tsc --noEmit`, `npx jest`(2026-10-14 기준 418개 통과).
- 화면 조작: `python3 scripts/dev/ui.py <adb시리얼> list | tap "<글자>" | shot <이름>` (스크린샷은 `UI_SHOT_DIR` 폴더, 기본 /tmp). 녹음 시트 같은 Modal은 목록에 안 잡혀 좌표로 눌러야 할 때가 있습니다. 32의 마이크 버튼 (540,2096) 근처.
- 스토어 스크린샷: `python3 scripts/dev/pad.py <원본.png> <출력.png>` → 1350×2400(9:16) 여백 붙이기.

## 4-0. 최신 (2026-11-27)
- **1.2.5 양쪽 제출(11-28, 커밋 `16d9dd7`)** — Play vc12 검토로 보냄, App Store 25 심사 대기(WAITING_FOR_REVIEW). 진동만 알람도 AlarmKit(무음 30초, 교대알람 bfefbbf)로 잠긴 화면 끄기 해결. 출시 노트는 '작은 버그를 수정했어요' 한 줄 — 9개 언어 문구(Play 블록·App Store 줄)는 `docs/release-1.2.5-notes.md`(다른 앱도 가져다 씀, 본부 `규칙/출시노트.md`). AAB `~/Desktop/세이람-1.2.5-vc12.aab`, 스크립트 `~/Desktop/세이람-작업도구/tf25.sh`·`v125.mjs`. 다음: 반복 알람(매년·매월·매주) 기획안 `docs/plan-repeat-alarm.md`, 시안 `docs/mockup-repeat-alarm.html`(11-28, 승낙 대기). (아래는 11-27 기록) **⚠ 11-27 교대알람 보고: 잠근 채 [알람 끄기]를 누르면 암호를 묻고 재알림이 쌓임(A안이 잠금 상태에서 안 통함). 1.2.5 업로드 보류 — 고치는 방향은 교대알람에서 정한 것을 따른다.** iOS 알림 [알람 끄기]만 백그라운드(`opensAppToForeground: false`, A안·교대알람 1628e3e와 같음). [5분 후 다시]·Android는 앞으로 열기 그대로. 1.2.5 / vc12 / iOS 25(app.json, ios/도 25). jest 922 통과. 미니에서 앱 종료·진동만으로 [알람 끄기] → 앱 안 열림·+1/+2 재알림 없음·일정 유지 확인. 잠긴 상태 누르기는 미니 잠금이 지문이라 사용자 확인으로 남김. 남은 것: AAB vc12·iOS 25 빌드와 업로드(사용자 "올려" 뒤, 양쪽 같이). 체크리스트 `docs/checklist-1.2.5.md`.
- **1.2.4 양쪽 공개(11-27 확인, 커밋 `8c75972`)** — 다음 판 후보: ① 잠금 화면 [알람 끄기]가 Face ID를 요구(1.2.4에서 opensAppToForeground true) — 안 A: 끄기만 백그라운드로 되돌리고 스누즈는 앞으로 열기 유지 / 안 B: expo-task-manager 백그라운드 응답 태스크, 교대알람과 같이 결정 ② 스누즈 중 상세 배지 '지난 일정 (알림 없음)' ③ 저장한 일정의 달로 달력 이동이 처음부터 연결 안 됨(MonthScroll `firstJumpRef` 미사용 — 요청 있으면). 미니에서 본 달력 '2024년'은 시험 drag 조작으로 판단, 고치지 않음.
  - 내용: 스누즈가 재동기화에 지워지던 버그 31 수정(`lib/snoozeKeep.ts`, 네이티브 `cancelAllKeepSnooze`, AlarmKit `cancelAll(keep, rearm)`), 결과 표시·삭제·시간 변경 시 스누즈도 끔(버그 30), iOS AlarmKit [5분 후 다시] 버튼, iOS 알림 액션 `opensAppToForeground: true`(교대알람과 같게), 재동기화 때 Expo 전체 취소 대신 읽은 목록만 지움(앱 꺼진 채 스누즈 누르면 지워지던 경합).
  - 버전: 1.2.4 / vc11 / iOS 빌드 24(TestFlight 업로드됨 — 22·23은 경합·안내 수정 전). AAB `~/Desktop/세이람-1.2.4-vc11.aab`(11-26 00:56). TestFlight·ASC 스크립트(tf24.sh, v123.mjs 등)와 기기 캡처는 `~/Desktop/세이람-작업도구/`.
  - 확인: tsc·jest 920 통과, verify-fix·alarm-logic 통과, A32 실기기 스누즈 A~E 통과. 미니 실기기에서 앱 종료 상태 [5분 후 다시]·[알람 끄기] 확인(11-26 새벽). **남은 것**: 아이폰에서 AlarmKit [5분 후 다시] 카운트다운·워치, 미니에서 본 저장 직후 달력 '2024년' 잠깐 표시 — 다음 판으로(달력 목록 맨 위=24달 전, 칸 높이 바뀔 때 보던 달로 되돌리기(MonthScroll.tsx keepMonthRef)가 빗나간 것으로 추정, 재현 먼저), 커밋·푸시(사용자 "마무리" 필요). 체크리스트 `docs/checklist-1.2.4.md`.
  - 1.2.4에 넣을지 사용자에게 물은 작은 것: 스누즈 중인데 상세 배지 '지난 일정 (알림 없음)', 일정 저장 때마다 '맨 앞' 안내창 반복. 따로 조사할 것: 오버레이 권한 없을 때 다른 앱 위로 울림 화면이 안 뜸(`알람-맨앞.md`와 어긋남).
  - 제출: iOS 1.2.3(20) 심사 통과 뒤에만, Play도 사용자 "올려" 뒤에만(양쪽 같은 버전).
- **iOS 1.2.0(빌드 13) 심사 대기** — 11-23 제출, 재제출 금지. 9개 로캘 새 기능 입력(`docs/release-1.2.0-notes.md`).
- **Android 1.2.0(vc6) AAB** `~/Desktop/세이람-1.2.0-vc6.aab` — 사용자가 Play 프로덕션에 직접 올림. 새 권한 READ_CONTACTS(말로 보내기) → 데이터 보안 '연락처' 확인.
- 1.2.0 내용: iOS 26 AlarmKit, 일정 보내기(+안내 docs/s), 복사한 것 붙이기·OCR, 상세+수정 한 화면, 알람 소리 6개(`lib/alarmSounds.ts`, Android `AlarmTones.kt`, iOS `plugins/withIosAlarmSounds.js`). '점점 크게'는 사용자 지시로 뺌.
- 커밋 `56bcc48`(푸시 안 됨). 스토어 이미지 폴더(store-assets/appstore-final 등, 수백 MB)는 커밋 안 함.

- **1.2.2 "링크 받기 쉽게"(11-24 밤)** — 받은 링크를 바로 앱에서 열기(iOS associatedDomains applinks:danielpark64.github.io, Android autoVerify /sayram/s/), 새 링크 주소 `https://danielpark64.github.io/sayram/s/#v1…`(공용 저장소 `~/dev/danielpark64.github.io`, 교대알람과 함께 씀 — .well-known 고치기 전 git pull, 교대알람 항목 건드리지 말 것), 옛 주소 `sayram-app.github.io/s/`·`mallo://receive`도 계속 받음, v번호가 더 크면 "업데이트가 필요해요". Play vc8 검토 중, **iOS 1.2.2(15) 11-25 심사 제출(WAITING_FOR_REVIEW — 재제출 금지)**, iOS 1.2.1 판매 중. 안드로이드 App Links verified(11-24 20:37). 체크리스트 `docs/checklist-1.2.2.md`. 남은 확인: 아이폰 실기기 유니버설 링크(앱 꺼진 상태 포함), 카카오톡 안 브라우저에서 동작.
- **Play 1.2.1 vc7 프로덕션 검토로 보냄(11-24 저녁)** — 서비스 계정 키 스크립트 `node ~/.playconsole/play-upload.mjs com.danielpark.sayram`(확인만) / `<aab> <노트.md> --go`. 이제 Play 업로드도 직접 가능.
- **1.2.1 제출(11-24)** — iOS 1.2.1(빌드 14) 심사 대기(재제출 금지), iOS 1.2.0 판매 중. Play는 1.2.0 건너뛰고 1.2.1 vc7 AAB(`~/Desktop/세이람-1.2.1-vc7.aab`, iCloud에도 복사)를 사용자가 직접 업로드. 1.2.1 = 나라별 메신저 보내기 + **Android 알람 화면 항상 맨 앞**(뒤로 가기 막기, 가려지면 2.5초마다 다시 올림, 앱·알림 누르면 울림 화면, '다른 앱 위에 표시' 안내 창 `lib/alarmScreenAsk.ts`) + iOS 시간 민감 알림(엔타이틀먼트). 노트10+에서 확인, 32는 PIN 잠금으로 마지막본 미확인. Android 14·15·플립 실기기 미확인. iOS 시뮬레이터 빌드 링크 오류는 남아 있음(기기 아카이브는 정상).
- **1.2.1 준비(11-24, 제출 대기)** — 일정 보내기 버튼을 나라별 메신저로(`lib/messenger.ts`: KR 카톡, JP·TW·TH LINE, CN WeChat, US·CA 문자, 그 밖 WhatsApp) + 항상 "다른 앱으로 보내기"(교대알람과 같은 공유 창). expo-localization 추가. vc7·빌드 14. AAB `~/Desktop/세이람-1.2.1-vc7.aab`, 문구 `docs/release-1.2.1-notes.md`. **Play는 1.2.0 건너뛰고 1.2.1로만.** 사용자가 iOS 1.2.0 출시 뒤 시험하고 알려 주면 진행. 실제 카톡·LINE·WhatsApp 앱 열림·iOS 실행은 아직 미확인.

## 4. 지금 상태 (2026-11-21 밤)

**스토어**: 1.1.0이 양쪽 공개(Play vc4 13개국, App Store 빌드 6 175개국). 다음 판은 **1.1.1을 Android·iOS 같은 버전으로 함께 제출**(사용자 규칙).

**11-21 끝낸 것 (커밋 `7f8ce80`·`2bdaba4`, 푸시됨)**
- 앱 달력: 근무가 있는 날에도 공휴일 이름(빨강)·음력·절기가 근무 아래 줄에 나온다. 날짜 창에 절기. 음력 표시 설정 저장.
- 위젯(Android `modules/sayram-widget` · iOS `targets/widget`): 3개월치 공휴일(한국어만)·음력·절기. Android 칸 아랫줄 글자 깨알 문제(한글 대체 글꼴 줄 높이) 수정, 크게 위젯 목록은 match_parent + 자투리 아래 여백(`fitList`, **고정 높이로 되돌리지 말 것** — 스크롤이 막힘). iOS 크게 위젯 목록은 남은 높이만큼 줄 수. 위젯 목록은 원래 30일 안 일정만.
- 확인: tsc·jest 559, verify-fix 두 번, 에뮬레이터·시뮬레이터, **노트10+ 실기기**(앱 달력 12/25 "주간+성탄절", 설 연휴, 크게 위젯 9줄 안 잘림). 아이폰 실기기는 아직.
- 스토어 이미지: **파란 바탕 큰 글씨(`tools/store-shot.py --style bold`)로 확정**, 한국어 Play 7장·App Store 7장 완성(App Store 1번은 사용자가 찍은 실제 아이폰 말하기 화면). 시안 페이지 https://claude.ai/artifact/8EnaTh6zQmfAw76nozabvu . 원본 캡처는 `store-assets/screenshots/`, `store-assets/appstore-copy/_src-ios/`. 결과 폴더 `store-assets/*-copy*/`는 커밋하지 않는다.

**진행 중 (이 세션을 비울 때 돌고 있던 일)**
- **Play 스크린샷 9개 언어 최종본 완성(2026-11-22, 커밋함)** — 사용자가 B안(손글씨 제목 -3° 기울임, 1·2번은 두 장이 한 장처럼 이어짐 "말한 그대로 [일정]이 돼요")을 골랐다. 결과 `store-assets/play-copy-final/<lang>/` 7장×9개 언어, 원본 캡처 `store-assets/screenshots/<lang>/`. 다시 만들기: `python3 tools/store-shot.py --style bold --font-variant H --pano-merged --lang <lang> --out store-assets/play-copy-final/<lang>`. 글꼴: ko 나눔손글씨 붓(“돼”만 가로 0.76배), 라틴 Noteworthy Bold, ja Klee, zh Hannotate SC/TC; 작은 줄은 고딕. 시안 페이지 https://claude.ai/artifact/F6GEsxJzkfYJJu7wtvs52b . 8개 언어 문구 원어민 검토 안 함. 1번 장은 소리 없이 임시 코드(되돌림)로 에뮬레이터에서 찍음. 에뮬레이터 일정은 포르투갈어 시연 16건으로 남음(한국어 시연 원본 없음). 옛 결과(play-copy, play-copy-bold, play-copy-draft, appstore-copy-bold, appstore-copy/ko)는 커밋 안 하고 로컬에만 둠.
- **다음: App Store 아이폰(1206×2622)·아이패드 13인치(2064×2752) 9개 언어를 같은 B안으로** (iOS 원본 캡처 `store-assets/appstore-copy/_src-ios/`는 한국어뿐 — 다른 언어는 시뮬레이터 캡처 필요). 그 뒤 1.1.1 양쪽 같은 날 제출.
- 그다음: App Store 아이폰(1206×2622) 8개 언어 + **아이패드 13인치(2064×2752) 9개 언어**(세이람은 iPad 지원).

**다음 판(1.1.1)에 함께 넣을 것**
- 위 달력·위젯 수정, 새 스토어 이미지(**Play·App Store 같은 날 함께 — Play 이미지만 먼저 바꾸지 않음**, 사용자 결정 11-21), Android 출시 국가를 iOS와 같게 전체로, App Store 키워드(`store-assets/appstore-keywords.md`). 제출 전 반드시 사용자 확인. 이미지는 Claude가 직접 올린다(Play 서비스 계정·App Store 관리자 API 키) — 11-25 확인: 스크린샷 9개 언어 양쪽 다 올라가 있음, Play 대표 이미지도 9개 언어 올림(11-25).

**사용자 결정 (2026-11-21 밤)**
- 고치기로 함 → **수정·커밋함**: 날짜 옆 "설날 연휴"·"추석 연휴"를 "연휴"로(`lib/calendarKit/holidays.ts` HOLIDAY_SHORT — 위젯 칸도 "연휴"로 바뀜), 근무 있는 날 아랫줄 공휴일 글씨 9→10(`components/MonthScroll.tsx` holBelow). verify-fix WARN(가벼움)·tsc·jest 통과, 아이폰(17 Pro Max)·노트10+ 2027-02 화면 직접 확인(연휴·설날·연휴·대체휴일, 입춘·우수·음력 맞음). 두 기기 모두 지금 작업본 Release가 설치돼 있음.
  - 남은 가벼운 확인: 글자 크기 '작게'에서 근무 있는 공휴일(예: 2026-12-25) 아랫줄이 세로 1px쯤 빠듯할 수 있음(verify-fix 지적, 미확인).
- **1.1.1 제출 승인 받음.** 단, 아직 8개 언어 Play 이미지(지금 ko만 있음, en 캡처 일부)·App Store 아이폰 8개 언어·아이패드 9개 언어가 안 만들어졌다. 이미지 다 만든 뒤 시안 확인 → 버전 올려 양쪽 같은 날 제출.

**기기 상태**
- 노트10+(`R3CM909QRGK`): Play 설치본을 지우고(사용자 승인) **작업 트리 Release 시험판** 설치. 시험 근무표(주간·주간·야간·야간·비번·휴무, ~2027-03-30)·음력 켬·시험 일정 13개(`widgettest-*`, 시간 미정·알람 없음 — 사용자가 그대로 두라 함). 홈에 세이람 중간·크게 위젯(사용자가 올림).
- 32(`RF9R3049REV`): Play 설치본, **건드리지 않는다**.
- 에뮬레이터 Pixel_9(`emulator-5554`): 시연 자료(일정 29건), 크게 위젯 4×4, 중간 위젯은 홈 2쪽.

**나중 일**: Play "판매자 상태 선언"(2027-02-01까지, 사용자), App Store 연령 등급 질문, Play Developer API 키, 말하는 사진첩 Play 정식 출시 연락 오면 Android 홍보 슬라이드 켜기(`lib/promo.ts`), 1.2.0 "일정 보내기"(교대알람 1.6.0과 함께, 기획 단계).

## 5. 일하는 방식 (사용자가 원하는 것)

- 사용자는 한국어로, 짧게 지시합니다. 답도 한국어로, 결과부터.
- 수정 → `npx tsc --noEmit` + `npx jest` → **verify-fix 에이전트** → 지적 반영 → **32에서 확인** → 사용자 승인 후 커밋·푸시 → 네 기기에 설치.
- 폰은 사용자가 iPhone 미러링을 켜 주면 화면을 볼 수 있지만, 미러링 창으로는 클릭이 폰에 전달되지 않았습니다. 폰 조작이 필요한 확인은 사용자에게 부탁합니다.
- 세션 한도로 끊겨도, 한도가 풀리면 따로 말이 없어도 이어서 끝까지 진행합니다(커밋은 확인).

## 6. 다른 계정의 Claude 채팅창에 붙여 넣을 문장

새 계정의 Claude 앱(Code 탭) 채팅창에 아래를 그대로 붙여 넣으면, 저장소 받기부터 인계 자료 읽기까지 이어서 합니다.

```text
세이람(SayRam) 앱 작업을 이어서 해줘. 모든 답과 커밋 메시지는 한국어로 해줘.

1. ~/dev/sayram 폴더가 없으면 https://github.com/danielpark64/mallo-ios.git 를 ~/dev/sayram 에 git clone 하고, 이미 있으면 git pull 로 최신으로 맞춘 뒤 main 브랜치로 바꿔. (iCloud 동기화 폴더인 Desktop·Documents 에는 두지 마.)
2. ~/dev/sayram 안의 CLAUDE.md, docs/HANDOFF.md, .claude/memory/project_mallo_progress.md, .claude/bugs.md, docs/handoff/memory 폴더의 파일을 모두 읽어.
3. docs/handoff/memory 의 주의사항은 이 계정의 메모리로 옮겨 저장하고, CLAUDE.md 의 규칙을 그대로 따라. (한국어로 답하기, 커밋·푸시 전에 나에게 확인, 코드를 고칠 때마다 verify-fix 에이전트로 점검, Android 알람은 Expo와 네이티브 두 경로 모두 처리)
4. HANDOFF 2장 "새 계정 준비" 항목(npm install, npx expo prebuild, pod install, Xcode 로그인, adb 기기 연결)이 이 계정에서 되어 있는지 점검만 하고 표로 보고해. 설치나 로그인처럼 내 승인이 필요한 일은 하기 전에 물어봐.
5. 지금 상태와 남은 일을 짧게 요약하고, 다음에 무엇을 할지 물어봐.
6. 앞으로 작업은 ~/dev/sayram 폴더에서 해. 이 세션의 작업 폴더가 다르면 그 폴더로 다시 열라고 알려줘.
```

터미널에서 한 번에 하려면(새 계정에 `claude` 명령이 설치돼 있을 때):

```bash
mkdir -p ~/dev && (git clone https://github.com/danielpark64/mallo-ios.git ~/dev/sayram 2>/dev/null || git -C ~/dev/sayram pull) && cd ~/dev/sayram && git checkout main && claude 'docs/HANDOFF.md 6장의 문장대로 세이람(SayRam) 작업을 이어서 해줘. 모든 답은 한국어로.'
```
