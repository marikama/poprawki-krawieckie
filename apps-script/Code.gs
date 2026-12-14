/**
 * Program Poprawki Krawieckie – backend w Google Apps Script.
 * Dane w Arkuszu Google: jedna karta na kolekcję (nazwy z rozdz. 13.2 specyfikacji).
 * Wszystkie komórki jako tekst, żeby numery (0001), daty (YYYY-MM-DD) i przecinki zostały bez zmian.
 */
var POLA = ['id','dataPrzyjecia','punkt','numerek','numer','rzecz','usluga','ilosc','wykonawca','koszt','korekta','rabat','korektaReczna',
  'formaOplaty','telefon','dataOdbioru','dataWykonania','dataWydania','dataOplaty','dataOplatyZNieoplaconej','uwaga','wykonane','wydane','zlecenie','klient','zaliczka','anulowane','dataAnulowania'];
var KOLEKCJE = {
  'zlecenia': POLA,
  'dane-rzeczy': ['id','nazwa'],
  'dane-uslugi': ['id','nazwa','rzecz','cena'],
  'dane-formy': ['id','nazwa'],
  'dane-pracownicy': ['id','imie','pracuje','dataZwolnienia'],
  'dane-kalendarz': ['data','godziny','pracownikId'],
  'kopie-zapasowe': ['createdAt','count','fileId']
};
var DANE_KLUCZ = { rzeczy: 'dane-rzeczy', uslugi: 'dane-uslugi', formy: 'dane-formy', pracownicy: 'dane-pracownicy', kalendarz: 'dane-kalendarz' };

var CENNIK = {
 'SPODNIE':'Skracanie proste wąskie|65;Skracanie proste szerokie|75;Skrócenie z mankietem|75;Skrócenie z mankietem szerokie|85;Skrócenie ręczne podszycie|75;Skrócenie ręczne podszycie szerokie|85;Pas poszerzanie/zwężenie|85;Pas dżinsy|95;Zwężenie nogawek|72;Zwężenie z naruszeniem dołu|85;Zwężenie z naruszeniem dołu II|95;Wymiana suwaka|65;Wymiana suwaka + suwak|75;Wymiana suwaka dżins|80;Wymiana suwaka dżins + suwak|90;Cerowanie dżinsy (1 cera)|49;Cerowanie dżinsy (1 cera) II|59;Cerowanie dżinsy (1 cera) + suwak|59;Cerowanie dżinsy (1 cera) II + suwak|69',
 'SPÓDNICA':'Skracanie wąska|79;Skrócenie szeroka|95;Skrócenie szeroka II|220;Regulacja w biodrach i pasie|90;Regulacja bez naruszania paska|70;Naprawa rozporka|50;Naprawa rozporka II|59',
 'MARYNARKA / ŻAKIET':'Rękawy skracanie/wydłużenie z rozporkiem|120;Rękaw skrócenie/wydłużenie bez rozporków|99;Zwężenie rękaw|80;Skracanie dołu|120;Skrócenie dołu z jednym rozporkiem|135;Skrócenie dołu z dwoma rozporkami|150;Zwężanie szew centralny|85;Zwężenie szew centralny z pęknięciem|110;Zwężenie szew boczny|110;Skrócenie pleców od góry|250;Podkrojenie pachy z wyszyciem rękawów|220',
 'KOSZULĘ':'Skracanie rękawów|85;Zwężenie szew boczny|80;Zwężenie zaszewki|60;Skracanie dołu|75;Zwężanie rękawów koszuli|65;T-shirt skrócenie rękawów|65;T-shirt skracanie dołu|69',
 'SUKIENKA':'Skracanie|85;Skracanie szeroka|110;Skracanie szeroka II|260;Zwężenie boków|80;Zwężenie boków II|100;Przekrojenie pachy|120;Skracanie ramiączek|50;Skracanie ramiączek II|65;Skrócenie ramiączek szerokich|70;Wykrojenie dekoltu|140;Dopasowywanie zaszewkami|65;Wszycie suwaka|65;Wszycie suwaka II|80;Wszycie suwaka + suwak|80;Wszycie suwaka II + suwak|95',
 'PŁASZCZ / KURTKA':'Skracanie za szlicem|160;Skracanie płaszcz prosty|110;Skracanie płaszcz prosty II|130;Skracanie rękawów|95;Skracanie rękawów II|120;Wszycie suwaka|110;Wszycie suwaka II|130;Wszycie suwaka + suwak|130;Wszycie suwaka II + suwak|150;Zwężanie boków w płaszczu – kurtce|85;Zwężanie boków w płaszczu – kurtce II|100;Zwężanie boków w płaszczu – kurtce + suwak|105;Zwężanie boków w płaszczu – kurtce II + suwak|120;Wszycie suwaka bluza|15;Przyszycie guzika|25;Przyszycie guzika skóra|35;Przeszycie 1M|40;Maszynka do suwaka|55;Skracanie zasłony/firany 1 szt. do 1,5 m|55'
};

function doGet() {
  ensureSheets_();
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Program Poprawki Krawieckie')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/** Menu w arkuszu: uruchom raz „Przygotuj arkusz”. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Poprawki').addItem('Przygotuj arkusz', 'setup').addToUi();
}

function ss_() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

/** Tworzy brakujące karty z nagłówkami i wpisuje dane podstawowe ze specyfikacji, jeśli są puste. */
function setup() { ensureSheets_(); return 'OK'; }

function ensureSheets_() {
  var ss = ss_();
  Object.keys(KOLEKCJE).forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    var head = KOLEKCJE[name];
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
      sh.setFrozenRows(1);
      sh.getRange(1, 1, sh.getMaxRows(), head.length).setNumberFormat('@');
    } else {
      // dopisz nowe kolumny (np. klient, zaliczka) na końcu, jeśli ich brakuje
      var have = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
      head.forEach(function (h) {
        if (have.indexOf(h) < 0) { var c = sh.getLastColumn() + 1; sh.getRange(1, c).setValue(h).setFontWeight('bold'); sh.getRange(1, c, sh.getMaxRows(), 1).setNumberFormat('@'); have.push(h); }
      });
    }
  });
  var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Arkusz1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  if (readTable_('dane-rzeczy').length === 0) seed_();
}

function seed_() {
  var rzeczy = Object.keys(CENNIK).map(function (n, i) { return { id: 'r' + (i + 1), nazwa: n }; });
  var uslugi = [], k = 0;
  rzeczy.forEach(function (r) { CENNIK[r.nazwa].split(';').forEach(function (s) { var p = s.split('|'); uslugi.push({ id: 'u' + (++k), nazwa: p[0], rzecz: r.nazwa, cena: p[1] }); }); });
  writeTable_('dane-rzeczy', rzeczy);
  writeTable_('dane-uslugi', uslugi);
  writeTable_('dane-formy', ['GOTÓWKĄ', 'KARTĄ', 'BLIK', 'NIEOPŁACONE'].map(function (n, i) { return { id: 'f' + (i + 1), nazwa: n }; }));
  writeTable_('dane-pracownicy', [['Joanna'], ['Irena'], ['SWIETŁANA'], ['Agnieszka'], ['Ludmiła'], ['Katarzyna', '2026-12-01']].map(function (p, i) {
    return { id: 'p' + (i + 1), imie: p[0], pracuje: p[1] ? 'NIE' : 'TAK', dataZwolnienia: p[1] || '' };
  }));
}

/* ---------- Odczyt i zapis kart ---------- */
function sheet_(name) { var sh = ss_().getSheetByName(name); if (!sh) { ensureSheets_(); sh = ss_().getSheetByName(name); } return sh; }
function readTable_(name) {
  var sh = sheet_(name), lr = sh.getLastRow(), lc = sh.getLastColumn();
  if (lr < 2) return [];
  var v = sh.getRange(1, 1, lr, lc).getDisplayValues(), head = v[0];
  return v.slice(1).filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); }).map(function (r) {
    var o = {}; head.forEach(function (h, i) { if (h) o[h] = r[i]; }); return o;
  });
}
function writeTable_(name, rows) {
  var sh = sheet_(name), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  var lr = sh.getLastRow();
  if (lr > 1) sh.getRange(2, 1, lr - 1, head.length).clearContent();
  if (!rows.length) return;
  var vals = rows.map(function (o) { return head.map(function (h) { var x = o[h]; return x == null ? '' : String(x); }); });
  var rg = sh.getRange(2, 1, vals.length, head.length);
  rg.setNumberFormat('@'); rg.setValues(vals);
}
function bool_(v) { return /^(TAK|TRUE|PRAWDA|1)$/i.test(String(v).trim()); }

function state_() {
  var pr = readTable_('dane-pracownicy').map(function (p) { return { id: p.id, imie: p.imie, pracuje: bool_(p.pracuje), dataZwolnienia: p.dataZwolnienia || '' }; });
  return {
    dane: {
      rzeczy: readTable_('dane-rzeczy'), uslugi: readTable_('dane-uslugi'), formy: readTable_('dane-formy'), pracownicy: pr,
      kalendarz: readTable_('dane-kalendarz')
    },
    zlecenia: readTable_('zlecenia'),
    kopie: readTable_('kopie-zapasowe').map(function (k) { return { createdAt: k.createdAt, count: k.count }; }).reverse()
  };
}
function locked_(fn) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function clean_(o) { var r = {}; POLA.forEach(function (p) { r[p] = o[p] == null ? '' : String(o[p]); }); return r; }

/* ---------- API dla strony (google.script.run) ---------- */
function apiInit() { ensureSheets_(); return state_(); }

function apiZapiszZlecenie(o) {
  return locked_(function () {
    var z = readTable_('zlecenia');
    if (!o.numer) throw new Error('Brak numeru zlecenia');
    if (z.some(function (x) { return x.numer === o.numer; })) throw new Error('TAKI NUMER JUŻ ISTNIEJE');
    var sh = sheet_('zlecenia'), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0], c = clean_(o);
    var rg = sh.getRange(sh.getLastRow() + 1, 1, 1, head.length);
    rg.setNumberFormat('@'); rg.setValues([head.map(function (h) { return c[h] == null ? '' : c[h]; })]);
    return state_();
  });
}

function apiAktualizujZlecenie(id, patch) {
  return locked_(function () {
    var z = readTable_('zlecenia'), o = z.filter(function (x) { return x.id === id; })[0];
    if (!o) throw new Error('Nie znaleziono zlecenia');
    if (patch.numer && patch.numer !== o.numer && z.some(function (x) { return x.numer === patch.numer; })) throw new Error('TAKI NUMER JUŻ ISTNIEJE');
    var sh = sheet_('zlecenia'), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    var ids = sh.getRange(2, head.indexOf('id') + 1, sh.getLastRow() - 1, 1).getDisplayValues().map(function (r) { return r[0]; });
    var row = ids.indexOf(id) + 2;
    Object.keys(patch).forEach(function (k) {
      var c = head.indexOf(k); if (c < 0 || k === 'id') return;
      sh.getRange(row, c + 1).setNumberFormat('@').setValue(String(patch[k] == null ? '' : patch[k]));
    });
    return state_();
  });
}

function apiUsunZlecenie(id) {
  return locked_(function () {
    var sh = sheet_('zlecenia'), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    var ids = sh.getRange(2, head.indexOf('id') + 1, Math.max(1, sh.getLastRow() - 1), 1).getDisplayValues().map(function (r) { return r[0]; });
    var i = ids.indexOf(id); if (i < 0) throw new Error('Nie znaleziono zlecenia');
    sh.deleteRow(i + 2);
    return state_();
  });
}

function apiZapiszDane(kol, lista) {
  if (!DANE_KLUCZ[kol]) throw new Error('Nieznana kolekcja: ' + kol);
  return locked_(function () {
    var rows = kol === 'pracownicy' ? lista.map(function (p) { return { id: p.id, imie: p.imie, pracuje: p.pracuje ? 'TAK' : 'NIE', dataZwolnienia: p.dataZwolnienia || '' }; }) : lista;
    writeTable_(DANE_KLUCZ[kol], rows);
    return state_();
  });
}

/** 9.1 Kopia zapasowa: plik JSON na Dysku (folder „Poprawki – kopie zapasowe”) + wpis w karcie kopie-zapasowe. */
function apiKopiaZapasowa() {
  return locked_(function () {
    var s = state_(), createdAt = new Date().toISOString();
    var kopia = { count: s.zlecenia.length, createdAt: createdAt, formy: s.dane.formy, kalendarz: { entries: s.dane.kalendarz }, orders: s.zlecenia,
      pracownicy: s.dane.pracownicy, rzeczy: s.dane.rzeczy, uslugi: s.dane.uslugi };
    var it = DriveApp.getFoldersByName('Poprawki – kopie zapasowe'), folder = it.hasNext() ? it.next() : DriveApp.createFolder('Poprawki – kopie zapasowe');
    var f = folder.createFile('kopia-' + createdAt.replace(/[:.]/g, '-') + '.json', JSON.stringify(kopia), 'application/json');
    var sh = sheet_('kopie-zapasowe'), rg = sh.getRange(sh.getLastRow() + 1, 1, 1, 3);
    rg.setNumberFormat('@'); rg.setValues([[createdAt, String(kopia.count), f.getId()]]);
    return state_();
  });
}

/** Przywrócenie nadpisuje wszystkie bieżące dane zawartością kopii. */
function apiPrzywrocKopie(createdAt) {
  return locked_(function () {
    var k = readTable_('kopie-zapasowe').filter(function (x) { return x.createdAt === createdAt; })[0];
    if (!k) throw new Error('Brak kopii');
    var b = JSON.parse(DriveApp.getFileById(k.fileId).getBlob().getDataAsString());
    writeTable_('zlecenia', b.orders || []);
    writeTable_('dane-rzeczy', b.rzeczy || []);
    writeTable_('dane-uslugi', b.uslugi || []);
    writeTable_('dane-formy', b.formy || []);
    writeTable_('dane-pracownicy', (b.pracownicy || []).map(function (p) { return { id: p.id, imie: p.imie, pracuje: (p.pracuje === true || bool_(p.pracuje)) ? 'TAK' : 'NIE', dataZwolnienia: p.dataZwolnienia || '' }; }));
    writeTable_('dane-kalendarz', (b.kalendarz || {}).entries || []);
    return state_();
  });
}
