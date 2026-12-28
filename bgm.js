/* 비둘기 월드 배경음악: 음원 파일 없이 브라우저가 악보(SONGS)를 바로 연주함
   BGM.play('이름', 빠르기): 곡 바꾸기(같은 곡이면 그대로 이어짐, null이면 멈춤). 매 프레임 불러도 됨
   iOS 16 사파리에서도 돌도록 최신 문법/기능은 쓰지 않음 */
(function () {
  'use strict';

  // ---- 악보 ----
  // b: 빠르기(BPM), k: 으뜸음(MIDI 번호), m: 1이면 단조, sw: 스윙(0.5가 정박)
  // c: 마디마다 화음(으뜸음부터 센 번호. M을 붙이면 장화음, 7을 붙이면 7화음)
  // n: 가락. 한 마디를 8칸(왈츠는 6칸)이나 그 두 배로 나눔. 숫자는 계이름, '는 한 옥타브 위, ,는 아래, -는 끌기, .은 쉼
  // i: 가락 악기, j: 두 번째 돌 때의 악기, s: 반주 모양(STYLES)
  var SONGS = {
    // 첫 화면
    home: { b: 112, k: 67, sw: .6, s: 'strut', i: 'pluck', j: 'flute', c: '1 6 4 5 1 6 2 57',
      n: "3.5.1'.5. 3.1.6,.1. 4.6.1'.6. 5.4.2--- 3.5.1'.5. 6.1'.3'.1'. 2'.1'.6.4. 5.7.5---" },

    // 공통: 층/스테이지 클리어, 엔딩, 게임오버, 에이야 과장 등장
    clear: { b: 132, k: 72, s: 'pop', i: 'pulse', j: 'bell', c: '1 4 5 1',
      n: "1.1.3.5. 6-5-4-6- 5.5.7.2'. 1'---5---" },
    win: { b: 126, k: 72, s: 'parade', i: 'brass', j: 'pulse', c: '1 5 6 3 4 1 2 5',
      n: "5--51'-3'- 2'-7-5--- 6--61'-3'- 7-5-3--- 4-6-1'-6- 5-3-1--- 2-4-6-4- 5---7---" },
    lose: { b: 76, k: 69, m: 1, s: 'slow', i: 'flute', j: 'pluck', c: '1 6 4 5M',
      n: "5---3-1- 6---3-1- 4---3-1- 2---#7,---" },
    aya: { b: 168, k: 69, m: 1, s: 'chase', i: 'brass', j: 'pulse', c: '1 1 6 5M',
      n: "1.1.1.35 1'.5.3.1. 6.6.6.1'6 5.#7.2'.#7." },

    // 일둘기의 모험: 살금살금에서 시작해 단계마다 더 급해짐
    pg0: { b: 96, k: 69, m: 1, sw: .64, s: 'sneak', i: 'pluck', j: 'mar', c: '1 1 4 1 6 4 5M 5M',
      n: "1.3.5.3. 1.3.5--- 4.6.1'.6. 5.3.1--- 6.3.1.3. 4.3.1--- 5.#7.2'.#7. 5-------" },
    pg1: { b: 118, k: 69, m: 1, s: 'walk', i: 'pulse', j: 'pluck', c: '1 1 4 1 6 7 1 5M',
      n: "1.1.3.5. 5-3-1--- 4.4.6.1'. 5-3-1--- 6.6.1'.6. 7.7.2'.7. 1'.5.3.1. 2-5-#7---" },
    pg2: { b: 130, k: 71, m: 1, s: 'gallop', i: 'mar', j: 'pulse', c: '1 7 6 5M 1 7 4 5M',
      n: "1'.5.1'.5. 7.4.7.4. 6.3.6.3. 5.2.#7,--- 1'.5.3'.1'. 2'.7.4.7. 6.4.1.4. 5-5-#7-2'-" },
    pg3: { b: 140, k: 64, m: 1, s: 'march', i: 'brass', j: 'pulse', c: '1 1 6 7 4 1 5M 1',
      n: "1--13-5- 1'-5-3--- 6--61'-6- 7-5-2--- 4--46-1'- 5-3-1--- 5--5#7-2'- 1'---5---" },
    pg4: { b: 146, k: 65, s: 'disco', i: 'pulse', j: 'flute', c: '1 5 6 4 1 5 4 57',
      n: "3'-1'-5-3- 2'-7-5--- 1'-6-3-6- 6-4-1--- 5-1'-3'-1'- 2'-5-7-2'- 1'-6-4-6- 5-7-4---" },
    pg5: { b: 172, k: 62, m: 1, s: 'rock', i: 'saw', j: 'pulse', c: '1 1 6 7 1 4 5M 5M',
      n: "11.11.31 5531531. 66.66.1'6 7752752. 1'1'51'3'1'53 4461'6431 55#75#72'#75 2'-#7-5---" },

    // 랜덤 북카페: 느긋한 카페 음악, 손님이 줄어들수록 바빠짐
    bc0: { b: 88, k: 65, s: 'bossa', i: 'flute', j: 'bell', c: '1 6 27 57 1 6 27 57',
      n: "5--3--5- 1'---6--- 4--6--4- 2---5--- 3--5--1'- 3'---1'--- 6--4--2- 7,---5,---" },
    bc1: { b: 104, k: 67, sw: .62, s: 'lounge', i: 'mar', j: 'flute', c: '1 6 2 57 3 6 2 57',
      n: "1.3.5.6. 6-3-1--- 2.4.6.1'. 7-5-4--- 5.7.5.3. 1'-6-3--- 4.6.4.2. 5---7,---" },
    bc2: { b: 118, k: 69, sw: .64, s: 'lounge', i: 'pluck', j: 'mar', c: '1 1 4 4 1 6 27 57',
      n: "5.5.3.5. 1'.5.3--- 6.6.4.6. 1'.6.4--- 3.5.1'.3'. 1'.6.3--- 2.4.6.4. 5.4.2.7,." },
    bc3: { b: 142, k: 72, sw: .58, s: 'strut', i: 'mar', j: 'pulse', c: '1 5 1 5 4 1 27 57',
      n: "1.3.5.3. 2.5.7.5. 3.5.1'.5. 7.5.2--- 6.4.1.4. 5.3.1.3. 2.4.6.4. 5.7.2'---" },

    // 인지의 제왕: 반지를 찾아 떠나는 모험 (왈츠에서 웅장한 행진으로)
    rg0: { b: 100, k: 62, m: 1, s: 'waltz', i: 'flute', j: 'bell', c: '1 7 6 5M 1 7 6 1',
      n: "1-5-3- 2-7-5- 1'-6-3- 5-2-#7,- 1-3-5- 7-4-2- 3-6-1'- 5-----" },
    rg1: { b: 138, k: 67, s: 'waltz', i: 'flute', j: 'pluck', c: '1 4 1 5 6 4 57 1',
      n: "5-3-5- 1'---6- 5-3-1- 2---5- 6-1'-3'- 1'---6- 5-7-4- 3-----" },
    rg2: { b: 126, k: 69, s: 'gallop', i: 'pulse', j: 'flute', c: '1 5 4 1 6 3 4 5',
      n: "1--35-1'- 7-5-2--- 6--46-1'- 5-3-1--- 6--1'3'-1'- 7-5-3--- 4--61'-6- 5---7---" },
    rg3: { b: 144, k: 64, m: 1, s: 'epic', i: 'brass', j: 'saw', c: '1 6 7 1 4 6 7 5M',
      n: "1--15-3- 6--61'-6- 7--72'-7- 5-3-1--- 4--46-1'- 3'-1'-6--- 2'-7-5-2- #7---2'---" },

    // 동아리 운영 게임: 분주한 심부름
    cl0: { b: 104, k: 70, sw: .6, s: 'strut', i: 'mar', j: 'pluck', c: '1 4 1 5 1 4 5 1',
      n: "1.1.5.3. 4.6.4.1. 3.3.5.1'. 7.5.2--- 1.1.5.3. 4.6.1'.6. 5.7.2'.7. 1'---5---" },
    cl1: { b: 124, k: 72, s: 'pop', i: 'mar', j: 'pulse', c: '1 1 4 5 1 6 4 5',
      n: "5.3.5.3. 1'.5.3--- 4.6.1'.6. 7.5.2--- 3.5.1'.5. 6.3.1.3. 4.6.4.1. 2-5-7---" },
    cl2: { b: 138, k: 69, s: 'polka', i: 'pulse', j: 'pluck', c: '1 5 1 5 4 1 5 1',
      n: "1'.5.3.5. 7.5.2.5. 1'.5.3.5. 2'.7.5--- 6.4.6.1'. 5.3.5.1'. 7.5.7.2'. 1'---1---" },
    cl3: { b: 158, k: 71, s: 'polka', i: 'brass', j: 'mar', c: '1 6 4 5 1 6 2 5',
      n: "3355313. 1'1'66313. 446641'6. 77552'75. 551'1'535. 3'1'636--- 22446424 5-7-2'---" },

    // 상둘기의 주차전쟁: 미로 / 퍼즐 / 어두운 주차장
    pk0: { b: 108, k: 65, sw: .62, s: 'walk', i: 'pluck', j: 'mar', c: '1 1 4 4 5 4 1 5',
      n: "1.3.5.6. 5.3.1--- 4.6.1'.6. 4.6.4--- 7.5.2.5. 6.4.1--- 3.5.3.1. 2-5-----" },
    pk1: { b: 152, k: 67, s: 'polka', i: 'pulse', j: 'mar', c: '1 1 5 5 4 1 5 1',
      n: "5.1'.5.3. 5.3.1.3. 2.5.7.5. 2'.7.5.2. 4.6.1'.6. 5.1'.3'.1'. 7.5.2.7,. 1-3-5---" },
    pk2: { b: 100, k: 69, sw: .6, s: 'think', i: 'mar', j: 'bell', c: '1 3 4 57 1 3 27 57',
      n: "1...5.3. ..5.7... 6...4.1. ..2.5... 3...1'.5. ..7.5... 4...6.4. 5.7,.2..." },
    pk3: { b: 82, k: 64, m: 1, s: 'dark', i: 'bell', j: 'flute', c: '1 1 6 5M 1 4 6 5M',
      n: "1---5--- 3---...1 6---3--- 2---#7,--- 5---1'--- 6---4--- 3---1--- #7,------." },

    // 후원품 상자 쌓기: 높아질수록 위태위태
    bx0: { b: 98, k: 67, sw: .6, s: 'lounge', i: 'pluck', j: 'flute', c: '1 6 4 5 1 6 4 1',
      n: "3.3.5.1'. 6.3.1--- 4.1.4.6. 5.2.7,--- 3.3.5.1'. 3'.1'.6--- 6.4.1.4. 3---1---" },
    bx1: { b: 110, k: 65, s: 'walk', i: 'mar', j: 'pluck', c: '1 5 1 5 4 1 5 1',
      n: "1.3.1.5. 2.5.2.7. 3.5.3.1'. 7.5.2--- 4.6.4.1'. 5.3.5.1'. 7.5.2.5. 1-3-1---" },
    bx2: { b: 124, k: 67, s: 'walk', i: 'pulse', j: 'mar', c: '1 5 1 5 4 1 27 57',
      n: "1.3.5.1'. 7.5.2.5. 3.5.1'.3'. 2'.7.5--- 4.6.1'.6. 5.3.1.3. 2.4.6.1'. 7-5-4---" },
    bx3: { b: 138, k: 69, m: 1, s: 'gallop', i: 'mar', j: 'pulse', c: '1 1 4 4 6 6 5M 5M',
      n: "1.5.3.5. 1'.5.3.5. 4.1'.6.1'. 4'.1'.6--- 3.6.1'.6. 3'.1'.6.3. 2.5.#7.5. 2'.#7.5---" },
    bx4: { b: 156, k: 71, m: 1, s: 'chase', i: 'pulse', j: 'saw', c: '1 6 4 5M 1 6 7 5M',
      n: "1'51'51'53. 6363631. 4141463. 5252#752. 1'53'51'53. 61'3'1'631. 2'757425. #7-2'-#7-5-" },

    // 장둘기의 꿈: 층마다 다른 분위기
    dr0: { b: 84, k: 65, s: 'waltz', i: 'bell', j: 'flute', c: '1 6 4 5 1 6 57 1',
      n: "3-5-1'- 6---3- 4-6-1'- 7---5- 3-5-1'- 3'---1'- 7-5-4- 3-----" },
    dr1: { b: 100, k: 62, m: 1, s: 'machine', i: 'pluck', j: 'pulse', c: '1 1 7 1 1 6 7 1',
      n: "1.1...3. 5.3.1--- 2.7,...2. 1---.... 1.1...5. 3.1.6,--- 7,.2.4.2. 1-------" },
    dr2: { b: 112, k: 67, s: 'walk', i: 'pluck', j: 'mar', c: '1 4 1 5 1 4 5 1',
      n: "5.3.1.3. 4.6.4--- 5.3.1.3. 2.5.2--- 3.5.1'.5. 6.4.1.4. 5.7.5.2. 1---1..." },
    dr3: { b: 120, k: 69, sw: .6, s: 'strut', i: 'pulse', j: 'pluck', c: '1 6 2 5 3 6 27 57',
      n: "1.3.5.3. 6.3.1.3. 2.4.6.4. 5.7.5--- 7.5.3.5. 1'.6.3--- 4.2.4.6. 5.4.2.7,." },
    dr4: { b: 128, k: 67, m: 1, s: 'sneakfast', i: 'mar', j: 'pulse', c: '1 4 1 5M 6 4 5M 1',
      n: "1.5.3.5. 4.1'.6.1'. 5.3.1.3. 2.5.#7--- 6.3.6.1'. 6.4.1--- #7,.2.5.2. 1-------" },
    dr5: { b: 136, k: 62, m: 1, s: 'gallop', i: 'pulse', j: 'brass', c: '1 7 6 7 1 7 4 5M',
      n: "1'-5-3-5- 7-4-2-4- 6-3-1-3- 7-2'-4'--- 5.1'.3'.1'. 2'.7.4.7. 6.4.6.1'. #7-5-2---" },
    dr6: { b: 116, k: 65, sw: .62, s: 'lounge', i: 'flute', j: 'pulse', c: '1 6 27 57 3 6 27 57',
      n: "5.3.5.1'. 6.1'.3'--- 2'.1'.6.4. 5-7-2'--- 7.5.3.5. 6.3.1'--- 4.6.4.2. 7,-2-5---" },
    // 층별 보스
    db1: { b: 140, k: 67, m: 1, s: 'polka', i: 'mar', j: 'brass', c: '1 1 5M 5M 4 1 5M 1',
      n: "1.3.5.3. 1'.5.3--- 2.5.#7.5. 2'.#7.5--- 4.6.1'.6. 5.3.1.3. 5.#7.2.5. 1-1-1---" },
    db2: { b: 150, k: 72, s: 'pop', i: 'pulse', j: 'mar', c: '1 6 4 5 1 6 2 57',
      n: "1'1'5.3.5. 1'1'6.3.6. 446.1'.6. 5-7-2'--- 3'3'1'.5.1'. 1'1'6.3.1. 2.4.6.4. 5-4-2---" },
    db3: { b: 132, k: 62, m: 1, s: 'march', i: 'brass', j: 'saw', c: '1 1 4 1 6 7 5M 1',
      n: "1-1-5--- 3-3-1--- 4-4-1'--- 5-3-1--- 6-61'3'--- 2'-7-4--- 5-5-#7-2'- 1'-------" },
    db4: { b: 152, k: 64, m: 1, s: 'chase', i: 'pulse', j: 'saw', c: '1 6 1 7 1 6 4 5M',
      n: "1.1.5--- 6.6.3--- 1'.1'.5--- 7.7.4--- 1'.5.3.5. 6.3.1.3. 4.6.1'.4'. 2'-#7-5---" },
    db5: { b: 164, k: 64, m: 1, s: 'rock', i: 'saw', j: 'brass', c: '1 1 7 7 6 6 5M 5M',
      n: "1.1131.5 5.5353.1 7,.7,7,27,.4 7.7474.2 6,.6,6,16,.3 6.6363.1 5.5525.#7 2'#752'#75.." },
    db6: { b: 176, k: 62, m: 1, s: 'rock', i: 'pulse', j: 'saw', c: '1 6 7 5M 1 6 4 5M',
      n: "1'51'3'1'535 6361'631. 7472'747. 52#75#72'#7. 1'1'51'3'1'5. 3'3'1'63631 4'1'61'4'1'6. 2'#75#72'---" },
    // 진짜 최종 보스
    db7: { b: 172, k: 60, m: 1, s: 'epic', i: 'saw', j: 'brass', c: '1 6 7 5M 1 4 6 5M',
      n: "1.1'.1.1'. 6.3'.6.3'. 7.4'.7.4'. 5.2'.#7.2'. 1'-3'-5'--- 4'-3'-1'-6- 3'-1'-6-3'- 5-#7-2'-4'-" },

    // 까치와의 전쟁: 영화 같은 대결 음악, 직급이 오를수록 묵직해짐
    mg0: { b: 92, k: 64, m: 1, sw: .6, s: 'noir', i: 'brass', j: 'pluck', c: '1 1 6 5M 1 4 6 5M',
      n: "1--3--5- 3-1----- 6--5--3- 2---#7,--- 1--3--5- 6-4----- 3--1--6,- 5,---#7,---" },
    mg1: { b: 112, k: 69, sw: .6, s: 'strut', i: 'pluck', j: 'pulse', c: '1 1 5 5 4 1 5 1',
      n: "1.3.1.3. 5.3.1--- 2.5.2.5. 7.5.2--- 4.6.4.1'. 5.3.1.3. 2.5.7.2. 1---5..." },
    mg2: { b: 120, k: 67, m: 1, sw: .6, s: 'walk', i: 'mar', j: 'brass', c: '1 4 1 5M 1 4 5M 1',
      n: "5.3.1.3. 4.6.1'.6. 5.3.1.3. 2-5-#7--- 1'.5.3.5. 6.4.1.4. 5.2.#7,.2. 1-------" },
    mg3: { b: 128, k: 65, m: 1, s: 'funk', i: 'pulse', j: 'mar', c: '1 7 1 7 6 7 1 5M',
      n: "1..1..3. 2..7,..2. 5..3..1. 4..2..7. 6..6..1'. 7..5..2. 1'..5..3. 2-5-#7---" },
    mg4: { b: 134, k: 64, m: 1, s: 'march', i: 'brass', j: 'pulse', c: '1 6 4 5M 1 6 7 1',
      n: "5--53-1- 6--63-1- 4--46-1'- #7-5-2--- 1'--1'5-3- 6--63-6- 7--72'-7- 1'-------" },
    mg5: { b: 144, k: 62, m: 1, s: 'gallop', i: 'saw', j: 'brass', c: '1 1 7 7 6 4 5M 5M',
      n: "1.1.5.3. 1'-5-3--- 7,.7,.4.2. 7-4-2--- 6.6.1'.6. 4-6-1'--- 5.5.#7.5. 2'-#7-5---" },
    mg6: { b: 156, k: 60, m: 1, s: 'epic', i: 'brass', j: 'saw', c: '1 6 4 5M 1 6 7 5M',
      n: "1-5-1'--5 6-3'-1'--6 4-1'-6--4 5-#7-2'--- 3'-1'-5-1'- 3'-1'-6-1'- 4'-2'-7-2'- #7-2'-5---" }
  };

  // ---- 반주 모양 (한 칸이 16분음표) ----
  // b: 베이스(r 으뜸, R 한 옥타브 위, t 3음, f 5음), h: 화음 짧게, p: 화음 길게(숫자는 칸 수), a: 화음을 한 음씩
  // K 큰북, S 작은북, H 하이햇, v: 음량 보정
  var STYLES = {
    strut:   { b: 'r...f...r...f...', h: '....x.......x...', K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
    pop:     { b: 'r..r..r.r..r..f.', h: '..x...x...x...x.', K: 'x.......x.x.....', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
    parade:  { b: 'r...f...r...f...', h: '..x...x...x...x.', K: 'x.......x.......', S: '....x.xx....x.xx', H: '..x...x...x...x.' },
    slow:    { b: 'r.......f.......', p: 16, a: 'x...x...x...x...' },
    chase:   { b: 'r.r.R.r.r.r.R.r.', h: '..x...x...x...x.', K: 'x...x...x...x...', S: '....x.......x..x', H: 'x.xxx.xxx.xxx.xx' },
    sneak:   { b: 'r.......f.......', h: '....x.......x...', H: 'x...x.x.x...x.x.' },
    sneakfast: { b: 'r...f...r...f...', h: '..x...x...x...x.', K: 'x.......x.......', H: 'x.x.x.x.x.x.x.x.' },
    walk:    { b: 'r...t...f...t...', h: '..x...x...x...x.', K: 'x.......x.......', S: '....x.......x...', H: '..x...x...x...x.' },
    gallop:  { b: 'r.rrr.rrr.rrf.rr', p: 16, K: 'x...x...x...x...', S: '....x.......x...', H: '..x...x...x...x.', v: .7 },
    march:   { b: 'r...f...r...f...', p: 16, K: 'x...x...x...x...', S: '..xxx.x...xxx.xx' },
    disco:   { b: 'r.R.r.R.r.R.r.R.', p: 16, K: 'x...x...x...x...', S: '....x.......x...', H: '..x...x...x...x.' },
    rock:    { b: 'r.r.r.r.r.r.r.r.', h: 'x..x..x.x..x..x.', K: 'x.x...x.x.x...x.', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
    bossa:   { b: 'r.....f.f.....r.', h: 'x..x......x..x..', K: 'x.....x.x.....x.', H: 'x.x.x.x.x.x.x.x.' },
    lounge:  { b: 'r...t...f...t...', h: '......x.......x.', H: 'x...x.x.x...x.x.', S: '....q.......q...' },
    waltz:   { b: 'r...........', h: '....x...x...', K: 'x...........', H: '....x...x...' },
    epic:    { b: 'r.rrr.r.r.rrr.r.', p: 16, a: 'x.x.x.x.x.x.x.x.', K: 'x...x...x...x.x.', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.', v: .8 },
    polka:   { b: 'r...f...r...f...', h: '..x...x...x...x.', K: 'x...x...x...x...', S: '..x...x...x...x.' },
    think:   { b: 'r.......f.......', a: '..x...x...x...x.', H: '....x.......x...' },
    dark:    { b: 'r...............', p: 16, a: '......x.......x.', K: 'x.x.............' },
    machine: { b: 'r..r..r...r.f...', h: '....x.......x...', K: 'x.......x.......', S: '....q.q.....q.qq', H: 'x.xxx.xxx.xxx.xx' },
    noir:    { b: 'r...f...R...f...', p: 16, S: '....q.......q...', H: 'x...x.x.x...x.x.' },
    funk:    { b: 'r..r..R.r.r...f.', h: '....x..x....x...', K: 'x..x..x...x.....', S: '....x.......x..q', H: 'x.x.x.x.x.x.x.x.' }
  };

  // 악기. w: 파형, a: 소리가 나는 시간, d: 줄어드는 빠르기, s: 끝까지 남는 크기, g: 음량, x: 덧붙이는 배음
  var VOICES = {
    pulse: { w: 'pulse', a: .005, d: .12, s: .45, g: .10 },
    pluck: { w: 'triangle', a: .004, d: .13, s: .12, g: .26 },
    mar:   { w: 'sine', a: .003, d: .1, s: .06, g: .27, x: 4 },
    bell:  { w: 'sine', a: .003, d: .5, s: .15, g: .19, x: 3 },
    flute: { w: 'triangle', a: .03, d: .2, s: .75, g: .19 },
    brass: { w: 'sawtooth', a: .02, d: .16, s: .5, g: .11 },
    saw:   { w: 'sawtooth', a: .004, d: .14, s: .5, g: .10 },
    bass:  { w: 'triangle', a: .005, d: .16, s: .35, g: .32 },
    stab:  { w: 'triangle', a: .004, d: .07, s: .05, g: .085 },
    pad:   { w: 'triangle', a: .08, d: .4, s: .7, g: .038 },
    arp:   { w: 'sine', a: .004, d: .12, s: .1, g: .10 }
  };

  // ---- 악보 읽기 ----
  var MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10];
  function pitch(scale, deg) { return scale[(deg % 7 + 7) % 7] + 12 * Math.floor(deg / 7); }
  function parse(s) {
    if (s.parsed) return s.parsed;
    var scale = s.m ? MINOR : MAJOR, st = STYLES[s.s], len = (st.b).length, notes = {}, last = null;
    var chords = s.c.split(' ').map(function (c) {
      var r = +c.charAt(0) - 1, t = [0, 2, 4].map(function (o) { return pitch(scale, r + o); });
      if (c.indexOf('M') > 0) t[1] = t[0] + 4;
      if (c.indexOf('7', 1) > 0) t.push(pitch(scale, r + 6));
      return t;
    });
    s.n.split(' ').forEach(function (bar, bi) {
      var tk = bar.match(/[#b]?[1-7][',]*|-|\./g), step = len / tk.length;
      tk.forEach(function (x, i) {
        var at = bi * len + i * step;
        if (x === '-') { if (last) last.len += step; return; }
        if (x === '.') { last = null; return; }
        var m = /([#b]?)([1-7])([',]*)/.exec(x), p = pitch(scale, +m[2] - 1) + (m[1] === '#' ? 1 : m[1] ? -1 : 0);
        for (var j = 0; j < m[3].length; j++) p += m[3].charAt(j) === "'" ? 12 : -12;
        last = { p: s.k + p, len: step };
        notes[at] = last;
      });
    });
    s.parsed = { len: len, bars: chords.length, chords: chords, notes: notes };
    return s.parsed;
  }

  // ---- 연주 ----
  function freq(p) { return 440 * Math.pow(2, (p - 69) / 12); }
  // 한 곡을 맡는 연주자. fill(까지)을 부르면 그 시각까지의 소리를 미리 예약함
  function Player(ctx, out, name, from, at) {
    var s = SONGS[name], c = this;
    c.ctx = ctx; c.song = s; c.d = parse(s); c.st = STYLES[s.s];
    c.pos = from || 0; c.rate = 1; c.t = at; // t: 다음 박(16분음표 4칸)이 시작하는 시각
    c.bus = ctx.createGain(); c.bus.gain.value = c.st.v || 1; c.bus.connect(out);
    function filter(type, f) { var n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.connect(c.bus); return n; }
    c.soft = filter('lowpass', 2600); // 톱니파, 사각파의 날카로운 소리를 깎음
    c.sn = filter('bandpass', 1900); c.hh = filter('highpass', 7500);
    if (!ctx.pwPulse) {
      var n = 24, re = new Float32Array(n), im = new Float32Array(n), i;
      for (i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * .25); // 25% 펄스파 (게임기 소리)
      ctx.pwPulse = ctx.createPeriodicWave(re, im);
      var b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .25), ctx.sampleRate), data = b.getChannelData(0);
      for (i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      ctx.pwNoise = b;
    }
  }
  Player.prototype = {
    tone: function (voice, p, t, dur, vol, mult) {
      var v = VOICES[voice], x = this.ctx, o = x.createOscillator(), g = x.createGain(), top = v.g * (vol || 1);
      if (v.w === 'pulse') o.setPeriodicWave(x.pwPulse); else o.type = v.w;
      o.frequency.value = freq(p) * (mult || 1);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(top, t + v.a);
      g.gain.setTargetAtTime(top * v.s, t + v.a, v.d);
      g.gain.setTargetAtTime(0, t + Math.max(dur, v.a), .03);
      o.connect(g); g.connect(v.w === 'pulse' || v.w === 'sawtooth' ? this.soft : this.bus);
      o.start(t); o.stop(t + Math.max(dur, v.a) + .2);
      if (v.x && !mult) this.tone(voice, p, t, Math.min(dur, .08), .22 * (vol || 1), v.x);
    },
    noise: function (to, t, d, vol) {
      var x = this.ctx, n = x.createBufferSource(), g = x.createGain();
      n.buffer = x.pwNoise; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      n.connect(g); g.connect(to); n.start(t); n.stop(t + d + .01);
    },
    kick: function (t) {
      var x = this.ctx, o = x.createOscillator(), g = x.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + .09);
      g.gain.setValueAtTime(.42, t); g.gain.exponentialRampToValueAtTime(.001, t + .16);
      o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + .18);
    },
    step: function (pos, t, q) { // q: 한 칸의 길이(초)
      var d = this.d, st = this.st, s = this.song, i = pos % d.len, bar = Math.floor(pos / d.len) % d.bars, ch = d.chords[bar];
      var odd = Math.floor(pos / (d.len * d.bars)) % 2, note = d.notes[pos % (d.len * d.bars)], c = this;
      var low = s.k - 24, mid = s.k - 12;
      function on(k) { var p = st[k]; return p ? p.charAt(i) : '.'; }
      function near(p) { while (p > 62) p -= 12; while (p < 50) p += 12; return p; } // 화음은 가락 아래 한 옥타브 안에
      if (note) this.tone(odd ? s.j : s.i, note.p, t, note.len * q * .92);
      var b = on('b');
      if (b !== '.') {
        var root = low + ch[0], bp = b === 'R' ? root + 12 : b === 't' ? low + ch[1] : b === 'f' ? low + ch[2] : root;
        while (root < 34) { root += 12; bp += 12; } while (root > 47) { root -= 12; bp -= 12; }
        this.tone('bass', bp, t, q * 1.7);
      }
      if (on('h') === 'x') ch.forEach(function (n) { c.tone('stab', near(mid + n), t, q * 1.2); });
      if (st.p && i === 0) ch.forEach(function (n) { c.tone('pad', near(mid + n), t, q * st.p * .95); });
      if (on('a') === 'x') this.tone('arp', near(mid + ch[Math.floor(i / 2) % ch.length]) + 12, t, q * 2);
      if (on('K') === 'x') this.kick(t);
      var sn = on('S');
      if (sn !== '.') this.noise(this.sn, t, sn === 'q' ? .06 : .13, sn === 'q' ? .1 : .3);
      if (on('H') === 'x') this.noise(this.hh, t, .035, i % 4 ? .07 : .11);
    },
    fill: function (until) {
      while (this.t < until) {
        var beat = 60 / (this.song.b * this.rate), sw = this.song.sw || .5, k;
        for (k = 0; k < 4; k++) this.step(this.pos + k, this.t + beat * (k < 2 ? k / 2 * sw : sw + (k - 2) / 2 * (1 - sw)), beat / 4);
        this.pos += 4; this.t += beat;
      }
    },
    stop: function (t) {
      var b = this.bus, g = b.gain;
      g.setValueAtTime(this.st.v || 1, t); g.linearRampToValueAtTime(0, t + .18);
      setTimeout(function () { b.disconnect(); }, 1500);
    }
  };

  // ---- 켜고 끄기 ----
  var AC = window.AudioContext || window.webkitAudioContext, KEY = 'pw-bgm';
  var on = true, ctx = null, master = null, now = null, want = null, rate = 1, left = {}, buttons = [], quiet = false, watchers = [];
  try { on = localStorage.getItem(KEY) !== '0'; } catch (e) {}

  function make() {
    if (ctx || !AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = .55;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 5;
      master.connect(comp); comp.connect(ctx.destination);
    } catch (e) { ctx = null; AC = null; }
  }
  // 켜져 있고 화면이 보일 때만 소리를 냄. 브라우저는 화면을 한 번 누른 뒤에야 소리를 허락함
  function sync() {
    var go = on && !document.hidden, p = null;
    if (go) make();
    if (!ctx) return;
    if (go && ctx.state !== 'running') p = ctx.resume();
    else if (!go && ctx.state === 'running') p = ctx.suspend();
    if (p && p['catch']) p['catch'](function () {});
  }
  function tick() {
    if (!ctx || !on || ctx.state !== 'running') return;
    var t = ctx.currentTime;
    var next = quiet ? null : want;
    if ((now ? now.name : null) !== next) {
      if (now) { left[now.name] = { pos: now.p.pos, t: t }; now.p.stop(t); now = null; }
      if (next) {
        var l = left[next]; // 잠깐 다른 곡이 끼어들었던 것이면 멈춘 마디부터 이어서
        var from = l && t - l.t < 20 ? l.pos - l.pos % parse(SONGS[next]).len : 0;
        now = { name: next, p: new Player(ctx, master, next, from, t + .12) };
      }
    }
    if (!now) return;
    now.p.rate = rate;
    if (now.p.t < t) now.p.t = t + .05; // 화면이 오래 멈췄다 돌아오면 밀린 음을 한꺼번에 내지 않음
    now.p.fill(t + .3);
  }
  function play(name, r) {
    name = name && SONGS[name] ? name : null; rate = r || 1;
    if (name === want) return;
    want = name; tick();
  }
  function set(v) {
    on = v;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
    buttons.forEach(paint); sync();
    watchers.forEach(function (f) { f(on); });
  }
  function hush(v) { quiet = v; tick(); } // 유튜브 곡(tube.js)이 나오는 동안 쉼

  var NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-3v12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="6.200" cy="18" rx="3.400" ry="2.800" fill="currentColor"/><ellipse cx="17.200" cy="15" rx="3.400" ry="2.800" fill="currentColor"/>';
  function paint(b) {
    b.innerHTML = NOTE + (on ? '' : '<path d="M3 3l18 18" stroke="#e63946" stroke-width="3.400" stroke-linecap="round"/>') + '</svg>';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.title = on ? '배경음악 끄기' : '배경음악 켜기';
    b.className = 'pw-bgm' + (on ? '' : ' off');
  }
  function button() {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', '배경음악'); paint(b);
    b.addEventListener('click', function (e) {
      e.stopPropagation(); set(!on);
      if (e.detail) b.blur(); // 눌러서 바꾼 뒤 스페이스바가 게임 대신 이 버튼을 누르지 않게
    });
    buttons.push(b);
    return b;
  }

  var st = document.createElement('style');
  st.textContent = 'header>a,header>#hud{flex:none}button.pw-bgm{position:relative;flex:0 0 auto;width:34px;height:32px;min-height:0;margin:0 0 0 6px;padding:0;display:inline-flex;align-items:center;justify-content:center;vertical-align:top;background:#fffaf0;color:#1d1a14;border:2px solid #1d1a14;border-radius:10px;box-shadow:none;cursor:pointer;-webkit-appearance:none}' +
    'button.pw-bgm::after{content:"";position:absolute;left:-5px;right:-7px;top:-8px;bottom:-8px}' + // 손가락으로 누르기 쉽게 누르는 범위만 넓힘
    'button.pw-bgm svg{display:block;flex:none;width:20px;height:20px;margin:0}button.pw-bgm.off{background:#d6d1c4;color:#6b6558}';
  document.head.appendChild(st);
  if (AC) {
    var spot = document.querySelector('[data-bgm]'), back = document.querySelector('header a');
    if (spot) spot.appendChild(button());
    else if (back) back.parentNode.insertBefore(button(), back.nextSibling);
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (e) { addEventListener(e, function () { if (on && !(ctx && ctx.state === 'running')) sync(); }, true); });
    document.addEventListener('visibilitychange', sync);
    addEventListener('pageshow', sync);
    addEventListener('pagehide', function () { if (ctx && ctx.state === 'running') ctx.suspend(); });
    setInterval(tick, 60);
    sync();
  }

  window.BGM = { play: play, set: set, hush: hush, onToggle: function (f) { watchers.push(f); }, isOn: function () { return on; }, current: function () { return now && now.name; }, ctx: function () { return ctx; }, SONGS: SONGS, STYLES: STYLES, Player: Player, parse: parse };
})();
