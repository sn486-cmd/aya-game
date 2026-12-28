/* 비둘기 월드 유튜브 배경음악: 유튜브 공식 삽입 플레이어로 곡을 틀고, 그동안 bgm.js의 연주는 쉼
   TUBE.use('영상 id'): 배경음악이 켜져 있으면 플레이어를 띄워 반복 재생
   TUBE.room(): 플레이어가 차지하는 자리 {w, h}. 게임 화면 크기를 정할 때 빼 줄 것
   유튜브 규정: 플레이어는 200x200 이상으로 늘 보여야 하고 그 위를 무엇으로도 가리면 안 됨. 숨기거나 줄이지 말 것
   영상을 못 틀면(삭제, 삽입 금지, 접속 차단) 플레이어를 치우고 원래 배경음악으로 돌아감 */
(function () {
  'use strict';
  var SIZE = 200, GAP = 8;
  var id = null, box = null, player = null, ready = false, played = false, dead = false, tries = 0, timer = 0;

  var st = document.createElement('style');
  st.textContent = '#tube{position:fixed;z-index:60;right:0;bottom:0;left:0;height:' + SIZE + 'px;margin-bottom:env(safe-area-inset-bottom);display:flex;justify-content:center}' +
    '#tube[hidden]{display:none}#tube iframe,#tube>div{display:block;width:100%;max-width:356px;height:' + SIZE + 'px;border:0;background:#000}' +
    '#tube.side{left:auto;right:' + GAP + 'px;bottom:' + GAP + 'px;width:' + SIZE + 'px}';
  document.head.appendChild(st);
  var fitSt = document.createElement('style'); // 게임오버 창이 플레이어를 덮지 않게 자리를 비워 둠
  document.head.appendChild(fitSt);

  function shown() { return !!box && !box.hidden; }
  function side() { return innerWidth > innerHeight && innerWidth >= 560; }
  function room() {
    if (!shown()) return { w: 0, h: 0 };
    if (!side()) return { w: 0, h: SIZE + GAP };
    return { w: innerWidth >= 960 ? 0 : SIZE + GAP * 2, h: 0 }; // 넓은 화면은 옆이 비어 있어 게임을 줄이지 않아도 됨
  }
  var laying = false;
  function layout() {
    if (laying) return;
    laying = true;
    if (box) box.className = side() ? 'side' : '';
    var r = room();
    fitSt.textContent = r.h ? '.pw-ov{bottom:calc(' + r.h + 'px + env(safe-area-inset-bottom))!important}' :
      r.w ? 'body{padding-right:' + r.w + 'px}.pw-ov{right:' + r.w + 'px!important}' : '';
    window.dispatchEvent(new Event('resize')); // 게임의 fit()이 다시 계산하게
    laying = false;
  }

  function fail() {
    if (dead) return;
    dead = true; clearTimeout(timer);
    if (player && player.destroy) try { player.destroy(); } catch (e) {}
    player = null;
    if (box) box.hidden = true;
    BGM.hush(false); layout();
  }
  function start() { if (ready && !dead && BGM.isOn() && !document.hidden) player.playVideo(); }
  function stop() { if (ready && !dead) player.pauseVideo(); }

  function create() {
    box = document.createElement('div'); box.id = 'tube';
    var slot = document.createElement('div');
    box.appendChild(slot); document.body.appendChild(box);
    timer = setTimeout(fail, 15000); // 유튜브에 접속이 안 되는 곳
    window.onYouTubeIframeAPIReady = function () {
      if (dead) return;
      player = new YT.Player(slot, {
        width: '356', height: String(SIZE), videoId: id,
        playerVars: { playsinline: 1, rel: 0, loop: 1, playlist: id, origin: location.origin },
        events: {
          onReady: function () {
            if (dead) return;
            ready = true; clearTimeout(timer);
            player.setVolume(45); // 효과음이 묻히지 않게
            start();
          },
          onStateChange: function (e) {
            if (e.data !== 1) return;
            if (!BGM.isOn() || document.hidden) return stop();
            played = true; BGM.hush(true);
          },
          onError: fail
        }
      });
    };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api'; s.onerror = fail;
    document.head.appendChild(s);
  }
  function sync() {
    if (dead) return;
    if (BGM.isOn()) {
      if (!box) create();
      box.hidden = false; start();
    } else if (box) { stop(); box.hidden = true; }
    layout();
  }
  // 브라우저는 화면을 한 번 누른 뒤에야 소리를 허락함. 아이폰은 플레이어를 직접 눌러야 할 수도 있음
  function poke() {
    var f = document.activeElement;
    if (f && f.tagName === 'IFRAME') f.blur(); // 영상을 누른 뒤에도 키보드가 게임으로 가게
    if (ready && !played && tries < 6 && BGM.isOn()) { tries++; start(); }
  }

  window.TUBE = {
    room: room,
    use: function (v) {
      if (id) return;
      id = v;
      BGM.onToggle(sync);
      ['pointerdown', 'click', 'keydown'].forEach(function (e) { addEventListener(e, poke, true); });
      document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (played) start(); });
      addEventListener('resize', layout);
      sync();
    }
  };
})();
