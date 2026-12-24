// Squired website leads: receives the form and adds a row to this Google Sheet.
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse(e.postData.contents);
    const clean = v => { const s = String(v || '').trim().slice(0, 200); return s ? "'" + s : ''; }; // stored as plain text
    if (!clean(d.name) || String(d.phone || '').replace(/\D/g, '').length < 10) return reply(false);
    SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
      new Date(), clean(d.name), clean(d.brand), clean(d.phone), clean(d.stage),
      clean(d.utm_source), clean(d.utm_medium), clean(d.utm_campaign), d.hp_check ? 'Check: possible bot' : 'New'
    ]);
    return reply(true);
  } catch (err) {
    console.error(err);
    return reply(false);
  } finally { lock.releaseLock(); }
}
function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
}
