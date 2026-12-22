// 비둘기 월드: 게임별 공용 랭킹 저장용 Apps Script (v3)
// 구글 시트 > 확장 프로그램 > Apps Script 에 붙여 넣고,
// 배포 > 배포 관리 > (연필) 수정 > 버전: 새 버전 > 배포 로 다시 배포하세요. 주소는 그대로 유지돼요.
// 열: name | score | stage | key | at | game | detail  (예전 일둘기 기록은 game 칸이 비어 있어도 일둘기로 봐요)
const SHEET = 'ranking';
const V = 3;
// 게임별 최대 점수(장난 기록 거르기). 여기 없는 새 게임은 MAX_DEFAULT 로 받아서, 게임을 추가해도 다시 배포하지 않아도 돼요.
const MAX = { pigeon: 900, bookcafe: 100000, ring: 100000, club: 1000000 };
const MAX_DEFAULT = 1000000;
const okGame_ = g => /^[a-z]{2,20}$/.test(g);

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(['name', 'score', 'stage', 'key', 'at', 'game', 'detail']);
  }
  return sh;
}

function top_(game) {
  const rows = sheet_().getDataRange().getValues().slice(1);
  return rows
    .map(r => ({
      name: String(r[0]),
      score: Number(r[1]),
      key: String(r[3]),
      game: String(r[5] || 'pigeon'),
      detail: r[6] ? String(r[6]) : (r[5] ? '' : (r[2] ? r[2] + '단계' : ''))
    }))
    .filter(r => r.game === game && r.name && r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(r => ({ name: r.name, score: r.score, detail: r.detail, key: r.key }));
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const game = (e && e.parameter && e.parameter.game) || 'pigeon';
  if (!okGame_(game)) return json_({ v: V, top: [] });
  return json_({ v: V, top: top_(game) });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const game = String(d.game || 'pigeon');
    if (!okGame_(game)) return json_({ v: V, ok: false });
    const name = String(d.name || '').trim().slice(0, 10);
    const score = Math.round(Number(d.score != null ? d.score : d.time) * 10) / 10;
    const detail = String(d.detail || (d.stage ? d.stage + '단계' : '')).slice(0, 20);
    const key = String(d.key || '').slice(0, 20);
    if (!name || !(score > 0) || score > (MAX[game] || MAX_DEFAULT)) return json_({ v: V, ok: false });
    const safe = s => (/^[=+\-@]/.test(s) ? "'" + s : s); // 수식 주입 방지
    sheet_().appendRow([safe(name), score, '', key, new Date(), game, safe(detail)]);
    return json_({ v: V, ok: true });
  } finally {
    lock.releaseLock();
  }
}
