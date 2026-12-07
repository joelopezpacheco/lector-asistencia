/**
 * Backend del Lector de Asistencia (Google Apps Script).
 *
 * Recibe cada lectura que envía index.html y la agrega como una fila
 * en la hoja de cálculo a la que está vinculado este script.
 *
 * Columnas: Código | Fecha y hora (del dispositivo) | Recibido (servidor)
 */

const NOMBRE_HOJA = 'Asistencia';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // evita filas pisadas si llegan dos lecturas a la vez

  try {
    const datos = JSON.parse(e.postData.contents);
    const hoja = obtenerHoja_();

    hoja.appendRow([datos.codigo, datos.fecha, new Date()]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function obtenerHoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(NOMBRE_HOJA);

  if (!hoja) {
    hoja = libro.insertSheet(NOMBRE_HOJA);
    hoja.appendRow(['Código', 'Fecha y hora (dispositivo)', 'Recibido (servidor)']);
    hoja.setFrozenRows(1);
  }
  return hoja;
}
