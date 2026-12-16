const TZ = 'Europe/Warsaw';
const SPREADSHEET_ID = 'WKLEJ_ID_SWOJEGO_ARKUSZA';

function getSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  if (!SPREADSHEET_ID || SPREADSHEET_ID === 'WKLEJ_ID_SWOJEGO_ARKUSZA') {
    throw new Error('Wklej ID swojego arkusza Google Sheets w zmiennej SPREADSHEET_ID w pliku Kod.gs.');
  }
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Gym Tracker')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');
}

function getInitialData() {
  const ss = getSpreadsheet_();
  const planSheet = ss.getSheetByName('Plan');
  const logSheet = ss.getSheetByName('Dziennik');

  const planValues = planSheet.getRange(2, 1, Math.max(planSheet.getLastRow() - 1, 1), 6).getValues();
  const plan = { 'Dzień I': [], 'Dzień II': [] };

  planValues.forEach(function(row) {
    const day = String(row[0] || '').trim();
    const ex = String(row[2] || '').trim();
    if (!day || !ex) return;
    if (!plan[day]) plan[day] = [];
    plan[day].push({
      order: row[1],
      name: ex,
      targetSets: String(row[3] || ''),
      targetReps: String(row[4] || ''),
      stepKg: Number(row[5]) || 2.5
    });
  });

  const todayStr = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  const history = {};
  const todaySets = {};

  const lastDataRow = findLastLogRow_(logSheet);
  if (lastDataRow >= 2) {
    const logValues = logSheet.getRange(2, 1, lastDataRow - 1, 8).getValues();
    logValues.forEach(function(row, idx) {
      const rawDate = row[0];
      const dateStr = rawDate instanceof Date
        ? Utilities.formatDate(rawDate, TZ, 'yyyy-MM-dd')
        : String(rawDate || '').trim();
      const day = String(row[2] || '').trim();
      const ex = String(row[3] || '').trim();
      if (!dateStr || !ex) return;

      const entry = {
        rowNum: idx + 2,
        date: dateStr,
        time: String(row[1] || ''),
        day: day,
        ex: ex,
        set: Number(row[4]) || 1,
        kg: Number(row[5]) || 0,
        reps: Number(row[6]) || 0,
        rir: String(row[7] || '')
      };

      const key = day + '||' + ex;
      if (dateStr === todayStr) {
        if (!todaySets[key]) todaySets[key] = [];
        todaySets[key].push(entry);
      } else {
        if (!history[key]) history[key] = {};
        if (!history[key][dateStr]) history[key][dateStr] = [];
        history[key][dateStr].push(entry);
      }
    });
  }

  const lastSession = {};
  Object.keys(history).forEach(function(key) {
    const dates = Object.keys(history[key]).sort();
    const latestDate = dates[dates.length - 1];
    lastSession[key] = {
      date: latestDate,
      sets: history[key][latestDate]
    };
  });

  return {
    today: todayStr,
    plan: plan,
    todaySets: todaySets,
    lastSession: lastSession
  };
}

function saveSet(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = getSpreadsheet_();
    const logSheet = ss.getSheetByName('Dziennik');
    const now = new Date();
    const dateStr = Utilities.formatDate(now, TZ, 'yyyy-MM-dd');
    const timeStr = Utilities.formatDate(now, TZ, 'HH:mm');

    const day = String(payload.day || '').trim();
    const ex = String(payload.exercise || '').trim();
    const kg = Number(payload.kg);
    const reps = Number(payload.reps);
    const rir = String(payload.rir || '').trim();

    if (!day || !ex || isNaN(reps) || reps <= 0) {
      throw new Error('Podaj poprawną liczbę powtórzeń.');
    }

    const lastDataRow = findLastLogRow_(logSheet);
    let setNum = 1;
    if (lastDataRow >= 2) {
      const existing = logSheet.getRange(2, 1, lastDataRow - 1, 4).getValues();
      existing.forEach(function(r) {
        const rDate = r[0] instanceof Date
          ? Utilities.formatDate(r[0], TZ, 'yyyy-MM-dd')
          : String(r[0] || '').trim();
        if (rDate === dateStr && String(r[2]).trim() === day && String(r[3]).trim() === ex) {
          setNum++;
        }
      });
    }

    const targetRow = lastDataRow + 1;
    logSheet.getRange(targetRow, 1, 1, 8).setValues([[
      dateStr,
      timeStr,
      day,
      ex,
      setNum,
      isNaN(kg) ? 0 : kg,
      reps,
      rir
    ]]);

    return {
      ok: true,
      entry: {
        rowNum: targetRow,
        date: dateStr,
        time: timeStr,
        day: day,
        ex: ex,
        set: setNum,
        kg: isNaN(kg) ? 0 : kg,
        reps: reps,
        rir: rir
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function undoSet(rowNum) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = getSpreadsheet_();
    const logSheet = ss.getSheetByName('Dziennik');
    const r = Number(rowNum);
    if (!r || r < 2) return { ok: false };
    logSheet.getRange(r, 1, 1, 8).clearContent();
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function findLastLogRow_(sheet) {
  const colD = sheet.getRange('D:D').getValues();
  for (let i = colD.length - 1; i >= 0; i--) {
    if (String(colD[i][0] || '').trim() !== '') {
      return i + 1;
    }
  }
  return 1;
}
