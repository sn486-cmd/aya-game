/* 비둘기 월드 효과음: 음원 파일 없이 브라우저가 소리를 바로 만들어 냄 (배경음악은 bgm.js)
   var sfx = SFX.use('게임 id');  sfx('소리 이름', 음높이 배율);  sfx.stop('소리 이름');
   iOS 16 사파리에서도 돌도록 최신 문법/기능은 쓰지 않음 */
(function () {
  'use strict';

  // ---- 소리 재료 ----
  // 소리 하나는 층(layer)을 겹친 것. 층: [종류, 높이(Hz), 길이(초), 크기, 시작(초), 옵션]
  // 종류: sin, tri, sq, saw는 음. lp, bp, hp는 잡음을 거른 소리(높이는 거르는 주파수)
  // 높이를 배열로 쓰면 그 길이 동안 차례로 미끄러짐. 옵션: a 커지는 시간, h 1이면 끝까지 유지, q 거르는 폭, f 음을 거르는 주파수(목소리 느낌), v [떨림 빠르기, 폭]
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  // 음 여러 개를 gap초 간격으로. 음은 MIDI 번호, 0은 쉼
  function notes(type, list, gap, dur, vol, at, o) {
    return list.split(' ').map(function (n, i) { return +n ? [type, hz(+n), dur, vol, (at || 0) + i * gap, o] : null; }).filter(Boolean);
  }
  // 같은 층을 times초마다 되풀이
  function rep(layer, times) {
    return times.map(function (t) { return [layer[0], layer[1], layer[2], layer[3], (layer[4] || 0) + t, layer[5]]; });
  }
  function mix() { return Array.prototype.concat.apply([], arguments); }

  // ---- 게임별 효과음 ----
  var coo = function (k, at) { // 비둘기 구구
    return [['tri', [300 * k, 420 * k, 330 * k], .16, .34, at || 0, { a: .03, v: [28, .05] }], ['tri', [330 * k, 460 * k, 300 * k], .3, .36, (at || 0) + .2, { a: .04, v: [28, .06] }]];
  };
  var caw = function (k, at, v) { // 까치 까악
    return [['saw', [760 * k, 980 * k, 620 * k], .2, .3 * (v || 1), at || 0, { a: .015, f: [1500, 2300, 1200], q: 2, v: [70, .09] }], ['bp', [2400, 1500], .18, .16 * (v || 1), at || 0, { a: .01, q: 1.5 }]];
  };
  var bell = function (n, d, v, at) { // 맑은 종
    return [['sin', hz(n), d, v, at || 0], ['sin', hz(n) * 2.76, d * .45, v * .4, at || 0], ['sin', hz(n) * 5.4, d * .2, v * .18, at || 0]];
  };
  var knock = function (f, v, at) { return [['sin', [f, f * .45], .14, v, at || 0], ['lp', [f * 7, f * 2], .07, v * .6, at || 0]]; };

  var SOUNDS = {
    // 일둘기의 모험: 과장님의 목소리와 메신저 알림
    pigeon: {
      start: coo(1.15),
      shout1: [['saw', [310, 420, 350, 260], .32, .2, 0, { a: .03, f: [600, 1900, 900], q: 3 }]],            // 에이야..
      shout2: [['saw', [300, 330, 290], .13, .2, 0, { a: .02, f: [900, 1300], q: 3 }], ['saw', [330, 520], .2, .2, .16, { a: .02, f: [900, 2200], q: 3 }]], // 바쁘니??
      shout3: mix(rep(['bp', [3200, 1500], .09, .3, 0, { q: .8 }], [0, .1, .2]), knock(130, .4, .3)),       // 결과보고서 더미
      shout4: notes('sin', '76 79 83 88', .09, .35, .2, 0, { a: .01, v: [6, .01] }),                        // Love win all
      shout5: rep(['saw', [520, 360], .075, .17, 0, { a: .008, f: [1700, 1100], q: 2.5 }], [0, .1, .2, .3, .4]), // ㅋㅋㅋㅋㅋ
      alert: rep(['sq', [880, 1240], .13, .13, 0, { h: 1, a: .01 }], [0, .18, .36]),
      chick: [['saw', [520, 880, 700], .12, .2, 0, { a: .02, f: [1500, 2400], q: 2 }], ['saw', [700, 1150, 1050, 560], .42, .22, .15, { a: .03, f: [1700, 2800, 1300], q: 2, v: [22, .05] }]], // 꼬끼오
      absent: mix(bell(88, .25, .2), bell(84, .4, .2, .13), [['bp', [500, 1800], .35, .16, .2, { a: .1 }]]), // 메신저 알림
      stage: notes('sq', '67 72 76 79', .075, .16, .13),
      hit: [['saw', [900, 420, 240], .2, .26, 0, { f: [2200, 900], q: 1.5, v: [45, .1] }], ['lp', [900, 200], .14, .5, 0]],
      over: mix([['tri', [520, 470, 300, 150], .8, .36, 0, { a: .02, v: [9, .05] }]], knock(95, .6, .78))
    },
    // 랜덤 북카페: 문 종, 찻잔, 계산대
    bookcafe: {
      start: mix(bell(79, .5, .24), bell(83, .6, .24, .14), bell(86, .8, .22, .28)),
      guest: mix(bell(88, .3, .16), bell(84, .45, .16, .11), rep(['bp', [2600, 1400], .06, .12, 0, { q: 1 }], [.02, .09])),
      hot: mix(bell(84, .3, .2), bell(91, .5, .22, .09), [['hp', [3000, 6000], .5, .13, .12, { a: .12 }]]),   // 김이 모락모락
      ice: mix(bell(84, .3, .18), bell(91, .5, .2, .09), rep(['tri', [3100, 2700], .06, .2, .16], [0, .07, .12, .21])), // 얼음 달그락
      wrong: [['saw', [196, 185], .16, .22, 0, { h: 1, f: 900, q: 1 }], ['saw', [147, 139], .32, .24, .19, { h: 1, f: 800, q: 1 }]],
      late: mix(rep(['sin', 1050, .07, .28, 0], [0, .11, .22, .33]), [['tri', [330, 165], .4, .3, .42]]),
      tick: [['tri', [1500, 1100], .035, .3, 0]],
      good: mix([['hp', 5000, .07, .2, 0]], bell(91, .5, .24, .05), bell(96, .9, .24, .13), notes('tri', '72 76 79 84', .09, .3, .2, .2)), // 계산대 칭
      end: notes('tri', '76 74 72 67', .15, .35, .28)
    },
    // 인지의 제왕: 날갯짓과 반지
    ring: {
      start: notes('tri', '67 74 79', .08, .2, .26),
      flap: [['bp', [500, 1300, 420], .13, .5, 0, { a: .025, q: .9 }], ['sin', [210, 330], .09, .16, 0, { a: .01 }]],
      pass: [['sin', [620, 830], .06, .16, 0]],
      ring: mix(bell(86, .35, .24), bell(93, .5, .2, .06)),
      big: mix(bell(86, .3, .2), bell(90, .3, .2, .07), bell(93, .3, .2, .14), bell(98, .8, .24, .21)),
      lost: [['tri', [700, 440], .11, .24, 0], ['tri', [520, 300], .16, .24, .11]],
      hit: mix(knock(170, .7), [['bp', [2600, 900], .3, .4, .02, { q: .7 }]], rep(['bp', [3400, 2000], .06, .18, 0, { q: 1 }], [.18, .3, .44, .6])), // 서류 더미가 후드득
      over: [['sin', [900, 700, 330, 140], .6, .26, 0, { a: .02 }], ['tri', [180, 90], .22, .5, .6]]
    },
    // 동아리 운영 게임: 호출 벨과 동아리마다 다른 작업 소리
    club: {
      start: [['sq', [2100, 2300], .12, .1, 0, { h: 1, v: [38, .04] }], ['sq', [2150, 2350, 2000], .4, .11, .18, { h: 1, v: [38, .04] }]], // 호루라기
      order: bell(93, .5, .26),
      ramen: mix(rep(['sin', [260, 620], .07, .3, 0], [0, .09, .15, .25, .32]), [['lp', [500, 900], .4, .22, 0, { a: .08 }]]), // 보글보글
      pay: rep(['tri', [1900, 1300], .035, .36, 0], [0, .08, .15, .24, .31]),                             // 계산기
      snack: rep(['hp', [4200, 6500], .05, .26, 0], [0, .06, .1, .19, .24]),                              // 과자 봉지
      monitor: mix(rep(['sin', 770, .08, .16, 0, { h: 1 }], [0, .12, .24]), rep(['sin', 1336, .08, .16, 0, { h: 1 }], [0, .12, .24])), // 전화 버튼
      tteok: [['saw', [70, 95, 150, 120], .5, .34, 0, { a: .04, f: [400, 1100, 700], q: 1, v: [30, .1] }]], // 배달 오토바이
      alba: mix([['sq', 1000, .09, .14, 0, { h: 1 }]], knock(210, .5, .13), [['bp', 2800, .04, .3, .2]]),  // 출근 카드 찍기
      done: mix(bell(84, .6, .22), [['tri', hz(96), .12, .12, .02]]),
      deliver: mix([['hp', 6000, .04, .16, 0]], bell(88, .16, .2), bell(93, .45, .24, .07)),
      wrong: [['sq', [233, 220], .13, .15, 0, { h: 1 }], ['sq', [175, 165], .26, .16, .16, { h: 1 }]],
      late: [['tri', [460, 520, 260], .4, .34, 0, { a: .03, v: [11, .06] }], ['lp', [500, 120], .2, .4, .3]],
      busy: knock(300, .34),
      open: mix(notes('sq', '72 72 72 79', .09, .16, .13), notes('tri', '64 64 64 71', .09, .2, .2)),
      hot: mix(bell(93, .3, .26), bell(93, .3, .26, .12), bell(93, .5, .26, .24)),                         // 급한 주문: 벨을 세 번
      swap: [['tri', [420, 900], .13, .3, 0], ['tri', [900, 380], .2, .3, .14]],                           // 변덕
      skip: [['sin', [1500, 700], .32, .26, 0, { a: .03, v: [9, .05] }]],                                  // 슬쩍 빠져나가는 휘파람
      clear: mix(notes('sq', '72 76 79 84', .1, .15, .11), notes('tri', '60 64 67 72', .12, .2, .11)),
      win: mix(notes('sq', '72 72 72 76 79 84', .13, .15, .14), notes('tri', '60 60 60 64 67 72', .15, .2, .14), bell(96, .8, .2, .84)),
      over: mix(knock(85, .8), knock(80, .8, .26), knock(70, .95, .52), [['saw', [240, 190, 130], .5, .24, .55, { f: [900, 500], q: 2, v: [24, .08] }]])
    },
    // 상둘기의 주차전쟁: 민원 전화, 경적, 엔진
    parking: {
      phone: mix.apply(null, [0, .62].map(function (t) { return [['sq', 1180, .44, .07, t, { h: 1, v: [22, .13] }], ['sin', 1480, .44, .15, t, { h: 1, v: [22, .13] }]]; })),
      go: [['bp', [900, 1500], .22, .22, 0, { a: .02, q: 3 }], ['saw', [60, 130, 95], .5, .36, .2, { a: .03, f: [300, 900, 500], q: 1, v: [27, .08] }]], // 시동
      step: [['lp', [900, 400], .04, .2, 0]],
      bump: mix(knock(150, .6), [['saw', [330, 230], .22, .22, .06, { f: [1300, 700], q: 2.5, v: [18, .08] }]]),
      chase: [['sq', [620, 930], .14, .13, 0, { h: 1 }], ['sq', [620, 930], .14, .13, .17, { h: 1 }], ['saw', [330, 470, 390, 280], .34, .24, .36, { a: .03, f: [600, 2000, 900], q: 3 }]], // 에이야~
      caught: mix(knock(120, .7), rep(['sq', [420, 300], .11, .15, 0, { h: 1 }], [.08, .22, .36])),
      select: [['tri', [720, 960], .06, .3, 0]],
      slide: [['lp', [260, 600, 300], .2, .55, 0, { a: .04 }], ['saw', [75, 105, 80], .2, .16, 0, { a: .03, f: 500, q: 1 }]],
      honk: [['sq', 392, .2, .1, 0, { h: 1, a: .01 }], ['sq', 494, .2, .1, 0, { h: 1, a: .01 }]],
      warm: [['sin', 880, .12, .22, 0], ['sin', 1175, .16, .22, .1]],
      found: mix(bell(88, .35, .24), bell(84, .6, .24, .2)),                                               // 인터폰 딩동
      keys: rep(['tri', [4300, 3600], .05, .24, 0], [0, .06, .11, .2, .27, .33]),
      drive: [['saw', [65, 120, 95, 190], .9, .36, 0, { a: .04, f: [300, 900, 600, 1400], q: 1, v: [31, .07] }], ['lp', [300, 900], .8, .2, .1, { a: .2 }]],
      clear: mix([['sq', 392, .09, .09, 0, { h: 1 }], ['sq', 494, .09, .09, 0, { h: 1 }], ['sq', 392, .2, .09, .13, { h: 1 }], ['sq', 494, .2, .09, .13, { h: 1 }]], notes('tri', '72 76 79 84', .08, .25, .28, .38)), // 빵빵
      tick: [['sin', 990, .05, .26, 0]],
      over: [['saw', [130, 110, 45], .8, .36, 0, { f: [700, 200], q: 1, v: [14, .15] }], ['lp', [800, 200], .18, .5, .82]]                                // 시동 꺼짐
    },
    // 찬둘기의 상자 쌓기: 종이 상자와 리프트
    boxes: {
      start: mix(bell(76, .4, .22), bell(72, .6, .22, .18)),
      drop: [['bp', 2600, .03, .3, 0], ['sin', [760, 330], .24, .14, .02, { a: .02 }]],
      land: mix(knock(125, .8), [['bp', [900, 500], .09, .4, 0, { q: .8 }]]),
      fit: mix(knock(150, .5), [['tri', hz(79), .14, .3, .02], ['tri', hz(84), .3, .32, .1]]),             // 나무 실로폰
      shaky: [['saw', [150, 185, 140, 170], .42, .2, .05, { a: .08, f: [900, 1500, 800], q: 5 }]],         // 삐걱
      lost: [['tri', [560, 370], .18, .26, .05]],
      say: coo(.85, .1),
      tick: [['tri', [1250, 900], .04, .32, 0]],
      crash: mix.apply(null, [[['bp', [1800, 400], .7, .3, 0, { a: .02, q: .5 }]]].concat([[0, 150], [.1, 120], [.19, 165], [.33, 105], [.45, 140], [.64, 95], [.9, 85]].map(function (q) { return knock(q[1], .62, q[0]); })))
    },
    // 장둘기의 꿈: 도구마다 다른 파는 소리, 보스전
    dream: {
      start: [['tri', [2300, 2100], .22, .26, 0], ['sin', [3450, 3300], .3, .12, 0], ['tri', [2300, 2100], .3, .22, .16]],
      dig0: [['tri', [2500, 2250], .07, .22, 0], ['bp', 3200, .03, .24, 0]],                               // 숟가락 짤랑
      dig1: [['bp', [2200, 900], .1, .5, 0, { q: .8 }], ['tri', [900, 700], .05, .14, 0]],                 // 삽 푹
      dig2: [['tri', [1500, 1300], .07, .26, 0], ['bp', [2800, 1200], .06, .36, 0]],                       // 곡괭이 챙
      dig3: mix(knock(170, .6), [['bp', 1500, .05, .3, 0]]),                                               // 해머 쾅
      dig4: [['saw', [150, 175], .11, .24, 0, { h: 1, f: 1500, q: 1, v: [55, .2] }], ['bp', 2600, .1, .18, 0]], // 드릴 드르륵
      dig5: [['saw', [85, 120, 80], .15, .3, 0, { a: .02, f: 700, q: 1 }], ['lp', [1200, 300], .14, .6, .01]], // 포크레인
      dig6: [['saw', [58, 74], .17, .34, 0, { a: .02, f: 600, q: 1, v: [26, .1] }], ['lp', [900, 250], .17, .7, 0, { a: .02 }]], // 불도저
      dig7: mix(knock(85, 1), [['lp', [2200, 300], .2, .6, 0]]),                                           // 쇠공 쿠궁
      warn: [['sin', [520, 700], .1, .24, 0, { a: .015 }]],                                                // 음?
      look: [['tri', [420, 300], .08, .34, 0], ['tri', [420, 300], .12, .34, .1]],
      ask: [['saw', [340, 400, 330], .1, .22, 0, { f: 1500, q: 2.5 }], ['saw', [360, 420, 330], .1, .22, .13, { f: 1800, q: 2.5 }], ['saw', [380, 540], .18, .22, .26, { f: [1400, 2300], q: 2.5 }]],
      fixer: coo(1.45),                                                                                    // 아이작둘기 등장
      fix: [['tri', [980, 760], .05, .3, 0], ['bp', 2100, .03, .3, 0], ['tri', [1240, 960], .04, .16, .09]], // 뚝딱
      flee: [['tri', [700, 1250, 900], .16, .3, 0, { a: .01, v: [30, .06] }], ['hp', [1500, 4000], .22, .14, .05, { a: .05 }]], // 푸드덕
      caught: [['sq', [2300, 2500], .1, .1, 0, { h: 1, v: [36, .05] }], ['sq', [2300, 2600, 2200], .34, .11, .14, { h: 1, v: [36, .05] }], ['tri', [330, 150], .3, .36, .1]],
      up: mix(rep(['bp', 3400, .03, .32, 0, { q: 3 }], [0, .06, .12]), notes('sq', '67 74 79', .07, .16, .13, .18)), // 렌치 드르륵 뒤 장착
      late: rep(['sq', 830, .1, .13, 0, { h: 1 }], [0, .15, .3]),
      wall: [['lp', [1400, 160], 1.3, .8, 0, { a: .05 }], ['sin', [80, 38], .9, .6, 0], ['bp', [2200, 700], .5, .3, .15, { a: .1 }], ['lp', [700, 120], .5, .5, .6]], // 와르르
      reveal: [['saw', hz(38), 1.1, .2, 0, { a: .02, f: [1200, 300], q: 1 }], ['saw', hz(41), 1.1, .18, 0, { a: .02, f: [1200, 300], q: 1 }], ['saw', hz(44), 1.1, .18, 0, { a: .02, f: [1200, 300], q: 1 }], ['sin', [70, 40], .7, .5, 0]], // 두둥
      morph: [['saw', [70, 420], 1.15, .22, 0, { a: .5, f: [300, 2400], q: 1.5, v: [18, .08] }], ['bp', [400, 3200], 1.15, .3, 0, { a: .9 }]], // 일둘기가 떠오름
      slam: mix([['sin', [130, 34], .9, .8, 0], ['lp', [2600, 160], .7, .7, 0]], notes('saw', '36 42 48 54', 0, 1.2, .14, .02, { f: [1800, 300], q: 1 })), // '번'이 꽂힘
      boss: [['sq', [196, 392], .3, .14, 0, { a: .02 }], ['sin', [120, 50], .4, .6, .26], ['bp', [900, 2600], .28, .24, 0, { a: .2 }]],
      say: rep(['sq', [250, 330, 270], .055, .11, 0], [0, .075, .15, .225]),                                // 보스 대사
      hit: [['tri', [1300, 800], .035, .15, 0]],
      hurt: [['saw', [620, 300, 170], .24, .26, 0, { f: [1800, 700], q: 1.5, v: [40, .1] }], ['lp', [900, 200], .15, .5, 0]],
      full: notes('sin', '79 83 86 91', .07, .3, .2),
      ult: mix(notes('tri', '67 71 74 79 83 86 91', .045, .3, .18), [['hp', [2500, 7000], .7, .18, 0, { a: .25 }], ['sin', [110, 55], .5, .5, 0]]),
      beam: [['saw', [180, 900], .5, .09, 0, { a: .3, f: [600, 2600], q: 2 }]],
      down: mix([['lp', [1800, 200], .9, .6, 0]], rep(['lp', [1500, 200], .25, .5, 0], [.25, .5, .8, 1.15]), notes('sq', '72 76 79 84', .1, .25, .13, 1.1)),
      over: [['tri', [392, 370, 349], .24, .34, 0], ['tri', [330, 311], .24, .34, .28], ['tri', [262, 247, 165], .7, .36, .56, { v: [7, .03] }]],
      win: mix([['lp', [1400, 160], 1.2, .6, 0]], notes('sq', '72 76 79 84 0 79 84', .11, .24, .14, .2))
    },
    // 까치와의 전쟁: 사무실 전화와 까치 울음
    magpie: {
      start: caw(1),
      ring: mix.apply(null, [0, .34].map(function (t) { return [['sin', 1400, .27, .2, t, { h: 1, v: [26, .16] }], ['tri', 1760, .27, .14, t, { h: 1, v: [26, .16] }]]; })), // 따르릉
      ding: notes('sin', '84 88 91 88', .13, .24, .2),                                                      // 띠링~ (광고 전화)
      pick: [['bp', 1700, .035, .5, 0], ['tri', [420, 300], .05, .3, 0], ['bp', 2300, .03, .3, .07]],
      empty: [['bp', [700, 1700], .09, .34, 0, { a: .03 }], ['lp', [1700, 500], .06, .6, .09]],
      ad: rep(['sin', 480, .14, .24, 0, { h: 1 }], [.05, .28, .51]),                                       // 뚜뚜뚜
      steal: mix([['bp', 1700, .035, .4, 0]], caw(1, .06), caw(1.1, .3)),
      fool: mix([['bp', 1700, .035, .4, 0]], caw(1.35, .06, .8), [['tri', [500, 900], .16, .22, .3]]),
      pass: mix([['bp', [600, 3000], .22, .34, 0, { a: .1 }]], knock(140, .6, .24), notes('tri', '79 84', .08, .22, .26, .3)), // 의뢰서 휙, 도장 쾅
      aya: [['saw', [320, 440, 360, 270], .36, .28, 0, { a: .03, f: [600, 2000, 900], q: 3 }], ['sin', [110, 60], .3, .5, 0]],
      eagle: [['saw', [1500, 2300, 2000, 1300], .5, .15, 0, { a: .03, f: [2200, 3300, 2000], q: 1.5, v: [17, .04] }]],  // 끼이익
      ok: notes('tri', '72 79', .1, .25, .3),
      stamp: mix(knock(115, .85), [['sq', [330, 247], .16, .12, .12, { h: 1 }]]),                          // 반려 도장
      whim: [['tri', [523, 587], .11, .28, 0], ['tri', [698, 1047], .22, .28, .15, { v: [9, .04] }]],
      bad: [['tri', [330, 311], .15, .34, 0], ['tri', [262, 196], .32, .36, .17, { v: [8, .04] }], ['lp', [1200, 400], .08, .4, 0]],
      jelly: [['sin', [280, 720, 340], .13, .4, .08, { a: .02 }]],                                         // 젤리 말캉
      tick: [['tri', [1700, 1250], .035, .28, 0]],
      clear: mix(caw(1.25, 0, .7), notes('sq', '67 72 76 79 84', .08, .22, .13, .25)),
      over: mix([['tri', [300, 280, 200], .5, .36, 0, { a: .03, v: [8, .05] }]], caw(.9, .5), caw(1, .75), caw(.95, 1)),
      win: mix(notes('sq', '72 72 72 76 79 84', .1, .26, .14), coo(1.2, .7))
    }
  };

  // 소리마다 재료가 달라 크기도 들쭉날쭉해서, 휴대폰 스피커에서 들리는 크기를 재서 고르게 맞춘 배율.
  // 자주 나는 소리(발소리, 날갯짓, 파는 소리)는 일부러 작게. 소리를 새로 넣거나 고치면 여기 배율도 같이 볼 것 (없으면 1)
  var LOUD = {
    pigeon: { start: 1.6, shout1: 5.4, shout2: 8.2, shout3: 3.4, shout4: 1.8, shout5: 13, alert: 2.1, chick: 7.8, absent: 2.6, stage: 4, hit: 6.1, over: 1.4 },
    bookcafe: { start: 1.9, guest: 3.1, hot: 2.3, ice: 2.5, wrong: 5.7, late: 2, tick: 3.4, good: 1.8, end: 2.1 },
    ring: { start: 2.7, flap: 3.6, pass: 2.6, ring: 2.3, big: 1.9, lost: 3.4, hit: 2.4, over: 1.8 },
    club: { start: 3.2, order: 1.6, ramen: 2.4, pay: 3.6, snack: 5.6, monitor: 1.1, tteok: 4, alba: 1.7, done: 2.1, deliver: 2.2, wrong: 2.6, late: 1.6, busy: 1.2, open: 2.7, hot: 1.6, swap: 2.4, skip: 1.8, clear: 4.2, win: 2.2, over: 1.8 },
    parking: { phone: 2.1, go: 5.3, step: 9.9, bump: 2.9, chase: 2.5, caught: 1.9, select: 2.6, slide: 5.6, honk: 2.1, warm: 2.4, found: 2, keys: 6.5, drive: 4.9, clear: 2.3, tick: 3.4, over: 4.7 },
    boxes: { start: 1.9, drop: 2.2, land: 2.2, fit: 2.3, shaky: 14, lost: 3, say: 1.6, tick: 3.4, crash: 2.4 },
    dream: { start: 2.7, dig0: 4.3, dig1: 4.3, dig2: 3.6, dig3: 2.2, dig4: 5, dig5: 5, dig6: 3.3, dig7: 1.4, warn: 1.9, look: 2.6, ask: 15, fixer: 1.1, fix: 2.2, flee: 1.8, caught: 1.8, up: 4, late: 2.6, wall: 2.3, reveal: 2.1, boss: 2, say: 4.6, hit: 2.3, hurt: 5.9, full: 2.8, ult: 2.2, beam: 7.9, down: 3.9, over: 1.6, win: 3, morph: 2.4, slam: 2.3 },
    magpie: { start: 6.3, ring: 1.6, ding: 2.5, pick: 4.1, empty: 6.3, ad: 1.5, steal: 6.1, fool: 3.7, pass: 2, aya: 2.6, eagle: 8.1, ok: 2.3, stamp: 2.1, whim: 2.8, bad: 2, jelly: 1.5, tick: 4.1, clear: 3.5, over: 1.5, win: 1.6 }
  };

  // ---- 소리 내기 ----
  var WAVE = { sin: 'sine', tri: 'triangle', sq: 'square', saw: 'sawtooth' }, FILTER = { lp: 'lowpass', bp: 'bandpass', hp: 'highpass' };
  function slide(param, f, t, d, k) { // 배열이면 차례로 미끄러짐
    if (typeof f === 'number') { param.setValueAtTime(f * k, t); return; }
    param.setValueAtTime(f[0] * k, t);
    for (var i = 1; i < f.length; i++) param.exponentialRampToValueAtTime(f[i] * k, t + d * i / (f.length - 1));
  }
  function noise(x) {
    if (!x.pwSfxNoise) {
      var b = x.createBuffer(1, x.sampleRate, x.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      x.pwSfxNoise = b;
    }
    return x.pwSfxNoise;
  }
  // 층들을 at 시각부터 예약하고, 끝나는 시각을 돌려줌
  function render(x, out, layers, at, k) {
    var end = at;
    layers.forEach(function (l) {
      var o = l[5] || {}, d = l[2], vol = l[3], t = at + (l[4] || 0), a = Math.min(o.a || .003, d * .8), g = x.createGain(), src, f = null;
      if (WAVE[l[0]]) {
        src = x.createOscillator(); src.type = WAVE[l[0]]; slide(src.frequency, l[1], t, d, k);
        if (o.v) { // 떨림
          var lfo = x.createOscillator(), dep = x.createGain();
          lfo.frequency.value = o.v[0]; dep.gain.value = (typeof l[1] === 'number' ? l[1] : l[1][0]) * k * o.v[1];
          lfo.connect(dep); dep.connect(src.frequency); lfo.start(t); lfo.stop(t + d + .02);
        }
        if (o.f) { f = x.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = o.q || 1; slide(f.frequency, o.f, t, d, 1); }
      } else {
        src = x.createBufferSource(); src.buffer = noise(x); src.loop = true;
        f = x.createBiquadFilter(); f.type = FILTER[l[0]]; f.Q.value = o.q || .7; slide(f.frequency, l[1], t, d, k);
      }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
      if (o.h) g.gain.setValueAtTime(vol, t + Math.max(a, d - .03));
      g.gain.exponentialRampToValueAtTime(.001, t + d);
      if (f) { src.connect(f); f.connect(g); } else src.connect(g);
      g.connect(out);
      if (src.loop) src.start(t, Math.random() * .5); else src.start(t);
      src.stop(t + d + .02);
      end = Math.max(end, t + d + .02);
    });
    return end;
  }

  var AC = window.AudioContext || window.webkitAudioContext, KEY = 'pw-sfx', LEVEL = .6;
  var on = true, ctx = null, master = null, live = {}, btn = null;
  // 효과음을 따로 고른 적이 없으면 배경음악 설정을 따라감 (음악을 꺼 둔 사람에게 갑자기 소리가 나지 않게)
  try { var saved = localStorage.getItem(KEY); on = (saved === null ? localStorage.getItem('pw-bgm') : saved) !== '0'; } catch (e) {}

  function chain(x) { // 여러 소리가 겹쳐도 찢어지지 않게 누름
    var m = x.createGain(), c = x.createDynamicsCompressor();
    m.gain.value = LEVEL; c.threshold.value = -12; c.ratio.value = 8; c.attack.value = .002; c.release.value = .12;
    m.connect(c); c.connect(x.destination);
    return m;
  }
  function wake() { // 브라우저는 화면을 한 번 누른 뒤에야 소리를 허락함
    if (!AC || !on || document.hidden) return null;
    if (!ctx) { try { ctx = new AC(); master = chain(ctx); } catch (e) { ctx = null; AC = null; return null; } }
    if (ctx.state === 'running') return null;
    var p = ctx.resume();
    if (p && p['catch']) p['catch'](function () {});
    return p || null;
  }
  function stop(id) {
    var h = live[id];
    if (!h) return;
    delete live[id];
    if (!ctx || h.end < ctx.currentTime) return;
    h.g.gain.setTargetAtTime(0, ctx.currentTime, .015);
  }
  function play(id, layers, k, loud) {
    if (!on || !AC || document.hidden) return;
    if (!ctx || ctx.state !== 'running') { // 첫 터치에서 소리가 켜지는 중이면 켜지자마자 냄. 늦으면 버림
      var asked = Date.now(), p = wake();
      if (p) p.then(function () { if (Date.now() - asked < 250 && ctx.state === 'running') play(id, layers, k, loud); }, function () {});
      return;
    }
    var t = ctx.currentTime, h = live[id];
    if (h && t - h.at < .04) return; // 같은 소리가 한순간에 겹치면 한 번만
    var g = ctx.createGain(); g.gain.value = loud; g.connect(master);
    h = live[id] = { g: g, at: t, end: render(ctx, g, layers, t + .005, k || 1) };
    setTimeout(function () { g.disconnect(); }, (h.end - t) * 1000 + 300);
  }
  function use(game) {
    var set = SOUNDS[game], vol = LOUD[game] || {}, f = function (name, k) { if (set[name]) play(game + '.' + name, set[name], k, vol[name] || 1); };
    f.stop = function (name) { stop(game + '.' + name); };
    return f;
  }
  function set(v) {
    on = v;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
    if (!on) Object.keys(live).forEach(stop);
    paint(); wake();
  }

  // ---- 켜고 끄는 버튼 (배경음악 버튼 옆, 모양은 bgm.js의 .pw-bgm을 같이 씀) ----
  function paint() {
    if (!btn) return;
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/>' +
      (on ? '<path d="M16.500 8.500q3 3.500 0 7M19 5.500q5.500 6.500 0 13" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>' : '<path d="M3 3l18 18" stroke="#e63946" stroke-width="3.400" stroke-linecap="round"/>') + '</svg>';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? '효과음 끄기' : '효과음 켜기';
    btn.className = 'pw-bgm' + (on ? '' : ' off');
  }
  var music = document.querySelector('button.pw-bgm');
  if (AC && music) {
    btn = document.createElement('button');
    btn.type = 'button'; btn.setAttribute('aria-label', '효과음'); paint();
    btn.addEventListener('click', function (e) {
      e.stopPropagation(); set(!on);
      if (e.detail) btn.blur(); // 스페이스바가 게임 대신 이 버튼을 누르지 않게
    });
    music.parentNode.insertBefore(btn, music.nextSibling);
  }
  if (AC) {
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (e) { addEventListener(e, wake, true); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (ctx && ctx.state === 'running') ctx.suspend(); } else if (ctx) wake();
    });
    addEventListener('pageshow', function () { if (ctx) wake(); });
    addEventListener('pagehide', function () { if (ctx && ctx.state === 'running') ctx.suspend(); });
  }

  window.SFX = { use: use, set: set, isOn: function () { return on; }, SOUNDS: SOUNDS, LOUD: LOUD, render: render, chain: chain, ctx: function () { return ctx; } };
})();
