# 비둘기 월드

비둘기들이 주인공인 미니게임 모음입니다. https://sn486-cmd.github.io/aya-game/

| 게임 | 파일 | 점수 |
|---|---|---|
| 일둘기의 모험 | `games/pigeon.html` | 버틴 시간(초) |
| 랜덤 북카페 | `games/bookcafe.html` | 10문제 점수(틀리면 -50점) |
| 인지의 제왕 | `games/ring.html` | 통과한 서류 더미 + 반지(연속으로 먹으면 콤보로 +3~+15) |
| 동아리 운영 게임 | `games/club.html` | 심부름 점수(주문과 다른 것을 전달하면 -50점, 0점 아래로 가면 라이프 1개) |
| 상둘기의 주차전쟁 | `games/parking.html` | 해결한 민원 + 남은 시간 |
| 찬둘기의 위태위태 후원품 상자 쌓기 | `games/boxes.html` | 쌓은 상자 수 + 딱 맞춤 콤보 보너스(+2~+5) |
| 장둘기의 꿈 | `games/dream.html` | 부순 양 + 층 클리어, 층별 보스(슈팅), 시간, 라이프 보너스 |
| 까치와의 전쟁 | `games/magpie.html` (포스터 `games/magpie-poster.svg`) | 떠넘긴 의뢰 + 속도, 콤보, 승리 보너스 |

- `index.html`: 첫 화면 (게임 선택, 게임별 TOP 10)
- `common.js`: 게임 목록, 공용 랭킹(구글 시트), 게임오버/랭킹 등록 화면
- `bgm.js`: 배경음악. 음원 파일 없이 `SONGS`의 악보를 브라우저가 연주하고, 켜고 끄는 버튼도 여기서 만듭니다. 게임마다 `BGM.play('곡 이름')`으로 단계에 맞는 곡을 고릅니다.
- `sfx.js`: 효과음. 게임마다 다른 소리 모음(`SOUNDS`)을 브라우저가 바로 만들어 내고, 켜고 끄는 스피커 버튼도 여기서 만듭니다. 게임에서는 `const sfx=SFX.use('게임 id')` 뒤 `sfx('소리 이름')`으로 냅니다.
- `apps-script/Code.gs`: 랭킹을 구글 시트에 저장하는 Apps Script. 고치면 Apps Script에서 **배포 관리 > 수정 > 새 버전**으로 다시 배포해야 반영됩니다.

iOS 16 사파리에서도 돌아가도록 최신 CSS/JS 기능(light-dark, :has, 캔버스 roundRect 등)은 쓰지 않거나 대체 코드를 넣었습니다.
