/* 비둘기 월드 공용 스크립트: 게임 정보, 공용 랭킹(구글 시트), 게임오버 화면
   iOS 16 사파리에서도 돌도록 최신 문법/기능은 쓰지 않음 */
(function () {
  'use strict';

  // 구글 시트 Apps Script 웹 앱 주소
  var RANK_URL = 'https://script.google.com/macros/s/AKfycbw_1-OGoWa6zAIeiwm3feaScYLVjflKImksttEGMvWAazlzdeiLZ1noSGeHj9MIntVtZA/exec';

  var GAMES = {
    pigeon:   { title: '일둘기의 모험',   url: 'games/pigeon.html',   fmt: function (s) { return (+s).toFixed(1) + '초'; } },
    bookcafe: { title: '랜덤 북카페',     url: 'games/bookcafe.html', fmt: function (s) { return Math.round(s) + '점'; } },
    ring:     { title: '인지의 제왕',     url: 'games/ring.html',     fmt: function (s) { return Math.round(s) + '점'; } },
    club:     { title: '동아리 운영 게임', url: 'games/club.html',     fmt: function (s) { return Math.round(s) + '점'; } },
    parking:  { title: '상둘기의 주차전쟁', url: 'games/parking.html', fmt: function (s) { return Math.round(s) + '점'; } },
    boxes:    { title: '찬둘기의 위태위태 후원품 상자 쌓기', url: 'games/boxes.html', fmt: function (s) { return Math.round(s) + '상자'; } },
    dream:    { title: '장둘기의 꿈', url: 'games/dream.html', fmt: function (s) { return Math.round(s) + '점'; } },
    magpie:   { title: '까치와의 전쟁', url: 'games/magpie.html', fmt: function (s) { return Math.round(s) + '점'; } }
  };
  var ORDER = ['pigeon', 'bookcafe', 'ring', 'club', 'parking', 'boxes', 'dream', 'magpie'];

  // ---- 작은 도구들 ----
  function esc(v) {
    return String(v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // 캔버스 roundRect 폴리필 (구형 사파리 대비)
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.max(0, Math.min(typeof r === 'number' ? r : 0, Math.abs(w) / 2, Math.abs(h) / 2));
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
    };
  }

  // ---- 랭킹 ----
  var serverV = null, MIN_V = 3; // 3부터 새 게임 id를 재배포 없이 받음

  function request(opts) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var tm = setTimeout(function () { if (ctrl) ctrl.abort(); }, opts.wait || 10000);
    var url = opts.url || RANK_URL;
    var init = { method: opts.method || 'GET', redirect: 'follow' };
    if (ctrl) init.signal = ctrl.signal;
    if (opts.body) { init.headers = { 'Content-Type': 'text/plain;charset=utf-8' }; init.body = opts.body; }
    return fetch(url, init).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json(); // 본문까지 다 받은 뒤에 제한 시간을 끔
    }).then(function (j) { clearTimeout(tm); return j; }, function (e) { clearTimeout(tm); throw e; });
  }

  // 주간 랭킹: 한국 시간 월요일 0시에 새로 시작.
  // 서버가 새 게임 id를 재배포 없이 받으므로, 주마다 'ringw' + 주 번호(영문 3자) 같은 id로 따로 저장함
  var DAY = 86400000, KST = 9 * 3600000;
  function weekNow() { return Math.floor((Math.floor((Date.now() + KST) / DAY) + 3) / 7); } // 1970-01-01은 목요일
  function weekLabel(w) {
    function f(d) { var t = new Date(d * DAY); return (t.getUTCMonth() + 1) + '월 ' + t.getUTCDate() + '일'; }
    return f(w * 7 - 3) + '(월) ~ ' + f(w * 7 + 3) + '(일)';
  }
  // week가 없으면 전체 랭킹
  function boardId(game, week) {
    if (!week) return game;
    var c = '';
    for (var i = 0, n = week; i < 3; i++, n = Math.floor(n / 26)) c = String.fromCharCode(97 + n % 26) + c;
    return game + 'w' + c;
  }

  function localKey(game, week) { return 'pw-rank2-' + (week ? 'week-' : '') + game; }
  function localTop(game, week) {
    var a;
    try { a = JSON.parse(lsGet(localKey(game, week), '[]')); } catch (e) { a = []; }
    // 저장된 값이 깨져 있어도 화면이 멈추지 않게 쓸 수 있는 기록만 남김
    return Array.isArray(a) ? a.filter(function (r) { return r && isFinite(r.score) && (!week || r.week === week); }) : [];
  }
  function saveLocal(game, row, week) {
    var a = localTop(game, week).filter(function (r) { return !row.key || r.key !== row.key; });
    a.push({ name: row.name, score: row.score, detail: row.detail, key: row.key, week: week || 0 });
    a.sort(function (x, y) { return y.score - x.score; });
    lsSet(localKey(game, week), JSON.stringify(a.slice(0, 10)));
  }
  // 2026-12-29 랭킹 초기화 전에 이 기기에 남은 기록 지우기
  try {
    ORDER.forEach(function (id) { localStorage.removeItem('pw-rank-' + id); });
    localStorage.removeItem('aya-rank');
  } catch (e) {}

  // 공용 랭킹 TOP 10. {rows, shared, note}
  function top(game, week) {
    return request({ url: RANK_URL + '?game=' + boardId(game, week) }).then(function (j) {
      if (!j || !Array.isArray(j.top)) throw new Error('bad response');
      serverV = j.v || 1;
      if (serverV < MIN_V) return { rows: localTop(game, week), shared: false, note: '공용 랭킹 서버 업데이트 전이라 이 기기 기록만 보여요' };
      return { rows: j.top, shared: true };
    })['catch'](function () {
      return { rows: localTop(game, week), shared: false, note: '공용 랭킹에 연결하지 못해서 이 기기 기록만 보여요' };
    });
  }

  // 응답이 늦어 실패로 보여도 시트에는 저장됐을 수 있어서, 공용 TOP 10에 내 기록이 있는지 확인
  function onBoard(game, key, week) {
    return top(game, week).then(function (res) { return !!res.shared && res.rows.some(function (r) { return r.key === key; }); });
  }

  function send(game, row, week, retry) {
    var id = boardId(game, week);
    if (row.done[id]) return Promise.resolve(true); // 다시 등록할 때 이미 된 쪽은 건너뜀
    return (retry ? onBoard(game, row.key, week) : Promise.resolve(false)).then(function (already) {
      if (already) return true;
      // 구글 시트는 순서를 기다리느라 늦을 수 있어 조금 더 기다림
      return request({ method: 'POST', wait: 15000, body: JSON.stringify({ game: id, name: row.name, score: row.score, detail: row.detail, key: row.key }) })
        .then(function (j) { return !(j && j.ok === false); }, function () { return onBoard(game, row.key, week); });
    }).then(function (ok) { row.done[id] = ok; return ok; });
  }

  // 전체 랭킹과 row.week 주간 랭킹에 함께 등록. 둘 다 되어야 true
  function submit(game, row, retry) {
    saveLocal(game, row);
    saveLocal(game, row, row.week);
    return (serverV === null ? top(game) : Promise.resolve()).then(function () {
      if (serverV !== null && serverV < MIN_V) return false;
      return Promise.all([send(game, row, 0, retry), send(game, row, row.week, retry)]).then(function (a) { return a[0] && a[1]; });
    });
  }

  // 이번 주 / 전체 고르는 버튼. onPick(weekly)
  function modeTabs(el, onPick) {
    el.className = 'pw-mode';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', '랭킹 기간');
    el.innerHTML = '<button type="button" aria-pressed="true">이번 주</button><button type="button" aria-pressed="false">전체</button>';
    var b = el.querySelectorAll('button');
    function pick(i) {
      b[i].setAttribute('aria-pressed', 'true'); b[1 - i].setAttribute('aria-pressed', 'false');
      onPick(i === 0);
    }
    b[0].addEventListener('click', function () { pick(0); });
    b[1].addEventListener('click', function () { pick(1); });
  }
  function caption(res, week) {
    return (week ? weekLabel(week) + ' · ' : '') + (res.shared ? (week ? '월요일마다 새로 시작' : '모두가 함께 보는 공용 TOP 10') : res.note);
  }

  function listHTML(game, res, myKey) {
    var g = GAMES[game], rows = (res.rows || []).slice(0, 10);
    if (!rows.length) return '<li class="pw-empty">아직 기록이 없어요. 첫 기록의 주인공이 되어 보세요!</li>';
    return rows.map(function (r, i) {
      return '<li' + (myKey && r.key === myKey ? ' class="pw-me"' : '') + '><b>' + (i + 1) + '</b><span class="pw-n">' + esc(r.name) +
        '</span><span class="pw-s">' + esc(g.fmt(r.score)) + (r.detail ? ' <small>' + esc(r.detail) + '</small>' : '') + '</span></li>';
    }).join('');
  }

  // ---- 공용 스타일 (게임오버 화면, 랭킹 목록) ----
  var css = '' +
    'html{touch-action:manipulation}' + // 빠르게 두 번 눌러도 화면이 확대되지 않게
    '.pw-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:50;background:rgba(20,16,12,.78);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '.pw-ov[hidden]{display:none}' +
    '.pw-card{background:#fffaf0;color:#1d1a14;border:4px solid #1d1a14;border-radius:22px;box-shadow:8px 8px 0 #1d1a14;width:100%;max-width:420px;padding:20px 18px;text-align:center;font-family:"Noto Sans KR",-apple-system,sans-serif;margin:auto}' +
    '.pw-card h2{font-family:"Black Han Sans","Jua",sans-serif;font-weight:400;font-size:32px;line-height:1.1;margin:0 0 4px}' +
    '.pw-score{font-family:"Black Han Sans","Jua",sans-serif;font-size:48px;line-height:1.1;color:#e63946;margin:4px 0}' +
    '.pw-sub{margin:0 0 12px;font-size:15px}' +
    '.pw-form{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0 12px}' +
    '.pw-form input{font:700 16px "Noto Sans KR",sans-serif;padding:10px 12px;border-radius:12px;border:3px solid #1d1a14;width:11em;min-height:48px;text-align:center;background:#fff;color:#1d1a14;-webkit-appearance:none}' +
    '.pw-btn{font:400 20px "Black Han Sans","Jua",sans-serif;background:#e63946;color:#fff;border:3px solid #1d1a14;border-radius:14px;padding:8px 20px;min-height:48px;cursor:pointer;-webkit-appearance:none}' +
    '.pw-btn.alt{background:#ffd23f;color:#1d1a14}' +
    '.pw-btn:disabled{opacity:.6}' +
    '.pw-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}' +
    '.pw-mode{display:inline-flex;border:3px solid #1d1a14;border-radius:14px;overflow:hidden;background:#fff}' +
    '.pw-mode button{font:400 17px "Black Han Sans","Jua",sans-serif;background:#fff;color:#1d1a14;border:0;border-radius:0;margin:0;padding:6px 18px;min-height:44px;cursor:pointer;-webkit-appearance:none}' +
    '.pw-mode button[aria-pressed=true]{background:#ffd23f}' +
    '.pw-mode button:focus-visible{outline:3px solid #1d6fd1;outline-offset:-3px}' +
    '.pw-src{font-size:13px;opacity:.75;margin:4px 0 6px}' +
    '.pw-list{list-style:none;margin:0;padding:0;text-align:left}' +
    '.pw-list li{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:10px;font-size:15px}' +
    '.pw-list li:nth-child(odd){background:rgba(29,26,20,.06)}' +
    '.pw-list li:nth-child(-n+3) b{background:#ffd23f}' +
    '.pw-list li b{flex:0 0 28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:400 16px "Black Han Sans","Jua",sans-serif;border:2px solid #1d1a14}' +
    '.pw-list .pw-n{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}' +
    '.pw-list .pw-s{flex:0 0 auto;font-weight:700}' +
    '.pw-list small{font-weight:400;opacity:.7}' +
    '.pw-list .pw-me{outline:3px solid #e63946}' +
    '.pw-list .pw-empty{display:block;text-align:center;opacity:.75}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---- 게임오버 화면 ----
  // opts: {game, score, detail, title, message, onRestart}
  var ov = null;
  function gameOver(opts) {
    var g = GAMES[opts.game];
    if (!ov) {
      ov = document.createElement('div');
      ov.className = 'pw-ov';
      document.body.appendChild(ov);
    }
    ov.innerHTML = '<div class="pw-card" role="dialog" aria-modal="true">' +
      '<h2>' + esc(opts.title || '게임 오버') + '</h2>' +
      '<div class="pw-score">' + esc(g.fmt(opts.score)) + '</div>' +
      '<p class="pw-sub">' + esc(opts.message || '') + '</p>' +
      '<form class="pw-form"><input maxlength="10" placeholder="이름 (10자)" aria-label="랭킹에 남길 이름" autocomplete="nickname"><button class="pw-btn">랭킹 등록</button></form>' +
      '<div data-mode></div><p class="pw-src">TOP 10 불러오는 중…</p><ol class="pw-list"></ol>' +
      '<div class="pw-row"><button type="button" class="pw-btn" data-a="again">다시 하기</button><a class="pw-btn alt" href="../index.html#rank-' + opts.game + '" style="text-decoration:none;display:inline-flex;align-items:center">게임 목록</a></div>' +
      '</div>';
    ov.hidden = false;
    var form = ov.querySelector('form'), input = form.querySelector('input'), btn = form.querySelector('button');
    var src = ov.querySelector('.pw-src'), list = ov.querySelector('.pw-list');
    input.value = lsGet('pw-name', lsGet('aya-name', ''));
    var seq = 0, row = null, weekly = true, extra = '';
    function show() {
      var my = ++seq, week = weekly ? (row ? row.week : weekNow()) : 0;
      src.textContent = 'TOP 10 불러오는 중…';
      return top(opts.game, week).then(function (res) {
        if (my !== seq) return; // 먼저 보낸 요청이 늦게 와서 새 목록을 덮지 않게
        src.textContent = (extra ? extra + ' · ' : '') + caption(res, week);
        list.innerHTML = listHTML(opts.game, res, row && row.key);
      });
    }
    modeTabs(ov.querySelector('[data-mode]'), function (w) { weekly = w; list.innerHTML = ''; show(); });
    show();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = input.value.replace(/^\s+|\s+$/g, '').slice(0, 10);
      if (!name) { input.focus(); return; }
      lsSet('pw-name', name);
      btn.disabled = true; btn.textContent = '등록 중…'; input.disabled = true;
      var retry = !!row; // 다시 등록할 때는 같은 기록으로
      row = row || { name: name, score: opts.score, detail: opts.detail || '', key: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), week: weekNow(), done: {} };
      submit(opts.game, row, retry).then(function (ok) {
        btn.textContent = ok ? '등록 완료' : '다시 등록'; btn.disabled = ok;
        extra = ok ? '' : '공용 랭킹에 다 등록하지 못했어요. 다시 등록을 눌러 주세요';
        return show();
      });
    });
    ov.querySelector('[data-a=again]').addEventListener('click', function () {
      input.blur(); ov.hidden = true;
      window.scrollTo(0, 0); // 아이폰은 이름 입력 뒤 화면이 밀린 채 남기도 함
      if (opts.onRestart) opts.onRestart();
    });
  }

  window.PW = { GAMES: GAMES, ORDER: ORDER, top: top, listHTML: listHTML, modeTabs: modeTabs, caption: caption, weekNow: weekNow, weekLabel: weekLabel, gameOver: gameOver, esc: esc, lsGet: lsGet, lsSet: lsSet };
})();
