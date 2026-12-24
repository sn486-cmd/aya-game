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
    // minV: 이 게임을 받아 주는 랭킹 스크립트 버전
    parking:  { title: '상둘기의 주차전쟁', url: 'games/parking.html', minV: 3, fmt: function (s) { return Math.round(s) + '점'; } },
    boxes:    { title: '찬둘기의 위태위태 후원품 상자 쌓기', url: 'games/boxes.html', minV: 3, fmt: function (s) { return Math.round(s) + '상자'; } },
    dream:    { title: '장둘기의 꿈', url: 'games/dream.html', minV: 3, fmt: function (s) { return Math.round(s) + '점'; } },
    magpie:   { title: '까치와의 전쟁', url: 'games/magpie.html', minV: 3, fmt: function (s) { return Math.round(s) + '점'; } }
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
  var serverV = null; // 2면 게임별 랭킹 지원하는 새 스크립트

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

  function localKey(game) { return 'pw-rank-' + game; }
  function localTop(game) {
    var a;
    try { a = JSON.parse(lsGet(localKey(game), '[]')) || []; } catch (e) { a = []; }
    if (game === 'pigeon' && !(a.length > 0)) { // 예전 일둘기 기록 옮겨오기
      try { a = (JSON.parse(lsGet('aya-rank', '[]')) || []).map(function (r) { return { name: r.name, score: r.time, detail: r.stage + '단계', key: r.key }; }); } catch (e) {}
    }
    // 저장된 값이 깨져 있어도 화면이 멈추지 않게 쓸 수 있는 기록만 남김
    return Array.isArray(a) ? a.filter(function (r) { return r && isFinite(r.score); }) : [];
  }
  function saveLocal(game, row) {
    var a = localTop(game).filter(function (r) { return !row.key || r.key !== row.key; });
    a.push(row);
    a.sort(function (x, y) { return y.score - x.score; });
    lsSet(localKey(game), JSON.stringify(a.slice(0, 10)));
  }

  // 공용 랭킹 TOP 10. {rows, shared, note}
  function top(game) {
    return request({ url: RANK_URL + '?game=' + encodeURIComponent(game) }).then(function (j) {
      if (!j || !Array.isArray(j.top)) throw new Error('bad response');
      serverV = j.v || 1;
      if (serverV < 2) {
        if (game !== 'pigeon') return { rows: localTop(game), shared: false, note: '공용 랭킹 서버 업데이트 전이라 이 기기 기록만 보여요' };
        return { rows: (j.top || []).map(function (r) { return { name: r.name, score: r.time, detail: r.stage + '단계', key: r.key }; }), shared: true };
      }
      if (serverV < (GAMES[game].minV || 2)) return { rows: localTop(game), shared: false, note: '공용 랭킹 서버 업데이트 전이라 이 기기 기록만 보여요' };
      return { rows: j.top || [], shared: true };
    })['catch'](function () {
      return { rows: localTop(game), shared: false, note: '공용 랭킹에 연결하지 못해서 이 기기 기록만 보여요' };
    });
  }

  // 응답이 늦어 실패로 보여도 시트에는 저장됐을 수 있어서, 공용 TOP 10에 내 기록이 있는지 확인
  function onBoard(game, key) {
    return top(game).then(function (res) { return !!res.shared && res.rows.some(function (r) { return r.key === key; }); });
  }

  function submit(game, row, retry) {
    saveLocal(game, row);
    var sent = false;
    var go = retry ? onBoard(game, row.key) : serverV === null ? top(game).then(function () { return false; }) : Promise.resolve(false);
    return go.then(function (already) {
      if (already) return { ok: true };
      if (serverV >= 2 && serverV < (GAMES[game].minV || 2)) throw new Error('old server');
      sent = true; // 구글 시트는 순서를 기다리느라 늦을 수 있어 조금 더 기다림
      if (serverV >= 2) return request({ method: 'POST', wait: 15000, body: JSON.stringify({ game: game, name: row.name, score: row.score, detail: row.detail || '', key: row.key }) });
      if (serverV === 1 && game === 'pigeon') return request({ method: 'POST', wait: 15000, body: JSON.stringify({ name: row.name, time: row.score, stage: parseInt(row.detail, 10) || 1, key: row.key }) });
      sent = false;
      throw new Error('no shared');
    }).then(function (j) { return !(j && j.ok === false); }, function () { return sent ? onBoard(game, row.key) : false; });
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
      '<p class="pw-src">TOP 10 불러오는 중…</p><ol class="pw-list"></ol>' +
      '<div class="pw-row"><button type="button" class="pw-btn" data-a="again">다시 하기</button><a class="pw-btn alt" href="../index.html#rank-' + opts.game + '" style="text-decoration:none;display:inline-flex;align-items:center">게임 목록</a></div>' +
      '</div>';
    ov.hidden = false;
    var form = ov.querySelector('form'), input = form.querySelector('input'), btn = form.querySelector('button');
    var src = ov.querySelector('.pw-src'), list = ov.querySelector('.pw-list');
    input.value = lsGet('pw-name', lsGet('aya-name', ''));
    var seq = 0, key = '';
    function show(myKey, extra) {
      var my = ++seq;
      return top(opts.game).then(function (res) {
        if (my !== seq) return; // 먼저 보낸 요청이 늦게 와서 새 목록을 덮지 않게
        src.textContent = (extra ? extra + ' · ' : '') + (res.shared ? '모두가 함께 보는 공용 TOP 10' : res.note);
        list.innerHTML = listHTML(opts.game, res, myKey);
      });
    }
    show();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = input.value.replace(/^\s+|\s+$/g, '').slice(0, 10);
      if (!name) { input.focus(); return; }
      lsSet('pw-name', name);
      btn.disabled = true; btn.textContent = '등록 중…'; input.disabled = true;
      var retry = !!key; // 다시 등록할 때는 같은 기록으로
      key = key || Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      submit(opts.game, { name: name, score: opts.score, detail: opts.detail || '', key: key }, retry).then(function (ok) {
        btn.textContent = ok ? '등록 완료' : '다시 등록'; btn.disabled = ok;
        return show(key, ok ? '' : '공용 랭킹 등록에 실패해서 이 기기에만 저장했어요');
      });
    });
    ov.querySelector('[data-a=again]').addEventListener('click', function () {
      input.blur(); ov.hidden = true;
      window.scrollTo(0, 0); // 아이폰은 이름 입력 뒤 화면이 밀린 채 남기도 함
      if (opts.onRestart) opts.onRestart();
    });
  }

  window.PW = { GAMES: GAMES, ORDER: ORDER, top: top, listHTML: listHTML, gameOver: gameOver, esc: esc, lsGet: lsGet, lsSet: lsSet };
})();
