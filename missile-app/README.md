# 횃불 기사단 앱
- `game/` 게임 코드. 고친 뒤 `python3 game/build.py` → `../missile/index.html`
- `art3d/` 그림을 만드는 Blender 스크립트. `pack.py`가 도트 그림으로 묶습니다.
- `missile/` 묶은 게임, `missile-app/` 앱 프로젝트
- 다시 만들기: `npm i` → `npm run sync` → `cd android && gradle assembleRelease bundleRelease` (Node 22 이상, JDK 21, Android SDK 36)
- 업데이트할 때마다 `android/app/build.gradle`의 versionCode를 1씩 올립니다.
- `signing/` 폴더는 앱 서명 키입니다. 잃어버리면 같은 앱으로 업데이트할 수 없고, 남에게 주면 안 됩니다.
