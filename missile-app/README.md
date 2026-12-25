# 미사일 키우기 안드로이드 앱
- `missile/` 게임 원본, `missile-app/` 앱 프로젝트
- 다시 만들기: `npm i` → `npm run sync` → `cd android && gradle assembleRelease bundleRelease` (Node 22 이상, JDK 21, Android SDK 36)
- 업데이트할 때마다 `android/app/build.gradle`의 versionCode를 1씩 올립니다.
- `signing/` 폴더는 앱 서명 키입니다. 잃어버리면 같은 앱으로 업데이트할 수 없고, 남에게 주면 안 됩니다.
