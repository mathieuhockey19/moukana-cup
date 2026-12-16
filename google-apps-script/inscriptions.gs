const CLASSEUR = '1Vr2vhbPElnp-2jrcs98xaKKpcrk3GoETwQcAZftyUHI';
const INSCRIPTIONS = 202701;
const JOUEURS = 202702;
const VERSION_REGLEMENT = '2027-01';

function doPost(event) {
  function json(data) {
    return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
  }
  let body;
  try {
    body = JSON.parse(event.postData.contents);
  } catch {
    return json({ ok: false, invalid: true });
  }
  const secret = PropertiesService.getScriptProperties().getProperty('INSCRIPTIONS_SECRET');
  if (!secret || body?.secret !== secret) return json({ ok: false });

  const row = body.registration;
  const validText = (value, max) => typeof value === 'string' &&
    value.trim().length > 0 && value.trim().length <= max;
  if (!row || typeof row.id !== 'string' || !/^[a-f0-9-]{36}$/.test(row.id) ||
      !validText(row.equipe, 100) || !validText(row.referent_prenom, 80) ||
      !validText(row.referent_nom, 80) || !validText(row.referent_email, 254) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.referent_email.trim()) ||
      !validText(row.referent_telephone, 40) || !['fr', 'en'].includes(row.langue) ||
      row.accord_reglement !== 'oui' || row.version_reglement !== VERSION_REGLEMENT ||
      !Array.isArray(row.joueurs) || row.joueurs.length > 40 ||
      !row.joueurs.every(player => player && validText(player.prenom, 80) &&
        validText(player.nom, 80) && typeof player.numero === 'string' &&
        /^\d{1,3}$/.test(player.numero) && typeof player.gardien === 'boolean')) {
    return json({ ok: false, invalid: true });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json({ ok: false });
  try {
    const sheet = SpreadsheetApp.openById(CLASSEUR).getSheetById(INSCRIPTIONS);
    const lastRow = sheet.getLastRow();
    const recorded = lastRow > 1 && sheet.getRange(2, 1, lastRow - 1, 1)
      .createTextFinder(row.id).matchEntireCell(true).findNext();
    if (recorded) return json({ ok: true });

    const append = (sheetId, rows) => ({
      appendCells: {
        sheetId,
        fields: 'userEnteredValue',
        rows: rows.map(cells => ({
          values: cells.map(value => ({
            userEnteredValue: { stringValue: value.trim() }
          }))
        }))
      }
    });
    const equipe = row.equipe.trim();
    const received = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd HH:mm:ss');
    const requests = [append(INSCRIPTIONS, [[
      row.id, received, equipe, row.referent_prenom, row.referent_nom,
      row.referent_email, row.referent_telephone, row.langue,
      'Oui', VERSION_REGLEMENT, 'En attente', 'À traiter'
    ]])];
    if (row.joueurs.length) {
      requests.push(append(JOUEURS, row.joueurs.map(player => [
        row.id, equipe, player.prenom, player.nom, player.numero, player.gardien ? 'Oui' : 'Non'
      ])));
    }
    Sheets.Spreadsheets.batchUpdate({ requests }, CLASSEUR);
    return json({ ok: true });
  } catch {
    return json({ ok: false });
  } finally {
    lock.releaseLock();
  }
}
