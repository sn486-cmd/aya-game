// Aya 과장 샤우팅 피하기: 공용 랭킹 저장용 Apps Script
// 구글 시트 > 확장 프로그램 > Apps Script 에 붙여 넣고, 웹 앱으로 배포(액세스: 모든 사용자)하세요.
const SHEET = 'ranking';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(['name', 'time', 'stage', 'key', 'at']);
  }
  return sh;
}

function top_() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  return rows
    .map(r => ({ name: String(r[0]), time: Number(r[1]), stage: Number(r[2]), key: String(r[3]) }))
    .filter(r => r.name && r.time > 0)
    .sort((a, b) => b.time - a.time)
    .slice(0, 10);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_({ top: top_() });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const name = String(d.name || '').trim().slice(0, 10);
    const time = Math.round(Number(d.time) * 10) / 10;
    const stage = Math.max(1, Math.min(5, Math.floor(Number(d.stage) || 1)));
    const key = String(d.key || '').slice(0, 20);
    // 말이 안 되는 기록은 거절 (이름 없음, 0초 이하, 15분 초과)
    if (!name || !(time > 0) || time > 900) return json_({ ok: false });
    // 수식 주입 방지
    const safe = /^[=+\-@]/.test(name) ? "'" + name : name;
    sheet_().appendRow([safe, time, stage, key, new Date()]);
    return json_({ ok: true, top: top_() });
  } finally {
    lock.releaseLock();
  }
}
