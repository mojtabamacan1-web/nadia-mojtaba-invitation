/**
 * Google Apps Script backend for Nadia & Mojtaba wedding RSVP.
 * Create/open a Google Sheet, then Extensions > Apps Script and paste this file.
 * Deploy as Web app: Execute as "Me", access "Anyone".
 */
function doPost(e) {
  try {
    var p = (e && e.parameter) ? e.parameter : {};
    if (p.website) return output_({ ok: true }); // honeypot
    var first = clean_(p.firstName);
    var last = clean_(p.lastName);
    if (!first || !last) return output_({ ok: false, error: "نام و نام خانوادگی الزامی است." });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("پاسخ مهمان‌ها") || ss.insertSheet("پاسخ مهمان‌ها");
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["زمان ثبت", "نام", "نام خانوادگی"]);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), first, last]);
    return output_({ ok: true });
  } catch (err) {
    return output_({ ok: false, error: String(err) });
  }
}
function clean_(value) {
  var s = String(value || "").trim().replace(/[<>]/g, "");
  if (/^[=+@-]/.test(s)) s = "'" + s;
  return s.substring(0, 80);
}
function output_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
