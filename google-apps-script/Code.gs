// Deploy as the spreadsheet owner. The recipient is never supplied by a visitor.
const SHEET_ID = 'SET_PRIVATE_SHEET_ID';
const RECIPIENT = 'anthony@amplyfyconsulting.com';
function authorize() {
  if (!SpreadsheetApp.openById(SHEET_ID).getSheetByName('Inquiries')) throw Error('Missing Inquiries sheet');
  return MailApp.getRemainingDailyQuota();
}
function doPost(e) {
  const respond = status => ContentService.createTextOutput(JSON.stringify({status})).setMimeType(ContentService.MimeType.JSON);
  const p = e.parameter;
  const clean = k => String(p[k] || '').trim();
  const name=clean('name'), email=clean('email'), brand=clean('brand'), project=clean('project'), id=clean('id');
  if (p._honey || !/^[a-f0-9-]{36}$/i.test(id) || !name || !project ||
      name.length>80 || email.length>140 || brand.length>120 || project.length>1200 ||
      !/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(email)) return respond('invalid');
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(8000)) return respond('busy');
  try {
    const sheet=SpreadsheetApp.openById(SHEET_ID).getSheetByName('Inquiries');
    const last=sheet.getLastRow();
    if (last>1) {
      const prior=sheet.getRange(2,7,last-1,1).createTextFinder(id).matchEntireCell(true).findNext();
      if (prior) return respond('saved');
    }
    const cache=CacheService.getScriptCache();
    const count=Number(cache.get('hour')||0);
    if(count>=40) return respond('busy');
    const row=last+1;
    const safe=s=>/^[=+@-]/.test(s)?"'"+s:s;
    sheet.appendRow([new Date(),safe(name),safe(email),safe(brand),safe(project),'Pending',id]);
    SpreadsheetApp.flush();
    cache.put('hour',String(count+1),3600);
    let status='Sent';
    try {
      MailApp.sendEmail({
        to:RECIPIENT, replyTo:email, name:'AMPLYFY Website',
        subject:'AMPLYFY — New project inquiry from '+name.replace(/[\r\n]/g,' '),
        body:['Name: '+name,'Email: '+email,'Brand or website: '+(brand||'Not provided'),'','Project description:',project,'','Reference: '+id].join('\n')
      });
    } catch (_) { status='Check email'; }
    sheet.getRange(row,6).setValue(status);
    SpreadsheetApp.flush();
    return respond('saved');
  } finally { lock.releaseLock(); }
}
