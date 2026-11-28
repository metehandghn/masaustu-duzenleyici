// Gruplama mantığı — hem arayüzde (tarayıcı) hem Node'da (test) çalışır.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./i18n'));
  else root.Grouping = factory(root.I18N);
})(typeof self !== 'undefined' ? self : this, function (I18N) {
  const t = (k) => I18N.t(k);
  // Tür adları hem klasör adı olarak kullanılır hem kurallarda saklanır.
  // name o anki dile göre gelir; eşleştirmede iki dildeki ad da kabul edilir (dil değişince kurallar bozulmasın).
  const cat = (tr, en, color, exts) => ({ names: { tr, en }, color, exts, get name() { return this.names[I18N.lang] || this.names.tr; } });
  const CATEGORIES = [
    cat('Resimler', 'Images', '#e8590c', ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'heic', 'heif', 'avif', 'svg', 'tif', 'tiff', 'ico', 'raw', 'psd', 'jfif']),
    cat('Videolar', 'Videos', '#c2255c', ['mp4', 'mkv', 'avi', 'mov', 'wmv', 'flv', 'webm', 'm4v', '3gp', 'mpg', 'mpeg']),
    cat('Müzikler', 'Music', '#9c36b5', ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'wma', 'opus']),
    cat('PDF Dosyaları', 'PDF Files', '#e03131', ['pdf']),
    cat('Word Belgeleri', 'Word Documents', '#1971c2', ['doc', 'docx', 'odt', 'rtf', 'docm']),
    cat('Excel Tabloları', 'Excel Spreadsheets', '#2f9e44', ['xls', 'xlsx', 'xlsm', 'csv', 'ods']),
    cat('Sunumlar', 'Presentations', '#f08c00', ['ppt', 'pptx', 'odp', 'key', 'pps', 'ppsx']),
    cat('Metin Dosyaları', 'Text Files', '#495057', ['txt', 'md', 'log']),
    cat('Web Sayfaları', 'Web Pages', '#7048e8', ['html', 'htm', 'mhtml']),
    cat('Arşivler', 'Archives', '#795548', ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz']),
    cat('Kurulum Dosyaları', 'Installers', '#364fc7', ['exe', 'msi', 'apk', 'dmg', 'iso']),
    cat('Kısayollar', 'Shortcuts', '#0c8599', ['lnk', 'url', 'website']),
    cat('Kod Dosyaları', 'Code Files', '#5f3dc4', ['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'cs', 'css', 'json', 'php', 'sql', 'xml', 'sh', 'bat', 'ps1']),
    cat('Torrentler', 'Torrents', '#5c940d', ['torrent']),
  ];
  const OTHER = cat('Diğer Dosyalar', 'Other Files', '#868e96', []);
  const KNOWN_EXTS = new Set(CATEGORIES.flatMap(c => c.exts));

  // İsimden atılacak "gürültü" kelimeler: rapor_son_v2 (1).docx -> "rapor"
  const NOISE = new Set(['kopya', 'kopyası', 'kopyasi', 'copy', 'son', 'final', 'yeni', 'new',
    'güncel', 'guncel', 'revize', 'rev', 'taslak', 'draft', 'at', 've']);

  function splitName(fileName) {
    const i = fileName.lastIndexOf('.');
    if (i <= 0) return { base: fileName, ext: '' };
    return { base: fileName.slice(0, i), ext: fileName.slice(i + 1).toLocaleLowerCase('tr') };
  }

  // İsim karşılaştırması için gövde: "index.html.txt" -> "index", "foto.jpg.zip" -> "foto"
  function stem(fileName) {
    let { base } = splitName(fileName);
    for (;;) {
      const s = splitName(base);
      if (s.ext && KNOWN_EXTS.has(s.ext)) base = s.base; else break;
    }
    return base;
  }

  function categoryOf(ext) {
    return CATEGORIES.find(c => c.exts.includes(ext)) || OTHER;
  }

  // Karşılaştırma için: Türkçe küçük harf + ı/i farkını yok say (IMG, img, ımg aynı)
  function fold(t) {
    return t.toLocaleLowerCase('tr').replace(/ı/g, 'i');
  }

  function isNoise(t) {
    const f = fold(t);
    return !f || NOISE.has(f) || /^v\d+$/.test(f) || /^\d+[a-z]?$/.test(f);
  }

  // Orijinal yazımı koruyarak anlamlı kelimeler
  function rawTokens(base) {
    return base
      .replace(/\(\d+\)/g, ' ')                // "(1)", "(2)"
      .replace(/[_\-.\s,+()\[\]{}]+/g, ' ')    // ayraçlar
      .split(' ')
      .filter(t => !isNoise(t));
  }

  function tokens(fileName) {
    return rawTokens(stem(fileName)).map(fold);
  }

  // Baş harfi büyüt. Türkçe harf içermeyen kelimelerde "index" -> "Index" (İndex değil)
  function capitalize(w) {
    if (w === w.toLocaleUpperCase('tr') && /\p{L}/u.test(w)) return w; // IMG, PDF olduğu gibi
    const turkish = /[çğıöşüÇĞİÖŞÜ]/.test(w);
    const first = turkish ? w.charAt(0).toLocaleUpperCase('tr') : w.charAt(0).toUpperCase();
    return first + w.slice(1);
  }

  function prettyName(file, wordCount) {
    return rawTokens(stem(file.name)).slice(0, wordCount).map(capitalize).join(' ');
  }

  // Gruptaki dosyalarda en sık geçen yazımı seç
  function bestName(list, wordCount) {
    const count = new Map();
    for (const f of list) {
      const n = prettyName(f, wordCount);
      if (n) count.set(n, (count.get(n) || 0) + 1);
    }
    const best = [...count.entries()].sort((a, b) => b[1] - a[1])[0];
    return best ? best[0] : t('group');
  }

  function colorFor(files) {
    const exts = new Set(files.map(f => splitName(f.name).ext));
    const cats = new Set([...exts].map(e => categoryOf(e)));
    return cats.size === 1 ? [...cats][0].color : '#4c6ef5';
  }

  function sortFiles(list) {
    return list.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  }

  /**
   * files: [{ name, size, mtime }]
   * Dört tür grup üretir:
   *  - name:     benzer isimli dosyalar (türü ne olursa olsun)
   *  - type:     aynı türdeki BÜTÜN dosyalar
   *  - nametype: hem aynı tür hem benzer isim (ör. "Oncebak - Videolar")
   * Bir dosya farklı türdeki gruplarda tekrar görünebilir; hangisine gideceğini
   * arayüz, tiklenme sırasına göre belirler.
   */
  function buildGroups(files, opts = {}) {
    const minSize = opts.minGroupSize || 2;
    const groups = [];
    let n = 0;

    // ---- 1) Benzer isim ----
    const nameGroups = [];
    const usedByName = new Set();
    const byKey = new Map();
    for (const f of files) {
      const key = tokens(f.name).join(' ');
      if (key.length < 2) continue;
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push(f);
    }
    for (const [key, list] of byKey) {
      if (list.length < minSize) continue;
      list.forEach(f => usedByName.add(f.name));
      nameGroups.push({ key, folderName: bestName(list, key.split(' ').length), files: list });
    }
    // Kalanları ilk kelimeye göre (Fatura Ocak, Fatura Şubat -> Fatura)
    const byFirst = new Map();
    for (const f of files) {
      if (usedByName.has(f.name)) continue;
      const t = tokens(f.name);
      if (!t.length || t[0].length < 3) continue;
      if (!byFirst.has(t[0])) byFirst.set(t[0], []);
      byFirst.get(t[0]).push(f);
    }
    for (const [key, list] of byFirst) {
      if (list.length < minSize) continue;
      list.forEach(f => usedByName.add(f.name));
      nameGroups.push({ key, folderName: bestName(list, 1), files: list });
    }
    for (const g of nameGroups) groups.push({ id: 'n' + (n++), kind: 'name', ...g });

    // ---- 2) Dosya türü (tüm dosyalar) ----
    const byCat = new Map();
    for (const f of files) {
      const cat = categoryOf(splitName(f.name).ext);
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat).push(f);
    }
    for (const [cat, list] of byCat) {
      if (list.length < minSize) continue;
      groups.push({ id: 't' + (n++), kind: 'type', key: cat.name, folderName: cat.name, files: list });
    }

    // ---- 3) Tür + isim ----
    for (const ng of nameGroups) {
      const split = new Map();
      for (const f of ng.files) {
        const cat = categoryOf(splitName(f.name).ext);
        if (!split.has(cat)) split.set(cat, []);
        split.get(cat).push(f);
      }
      for (const [cat, list] of split) {
        if (list.length < minSize) continue;
        groups.push({
          id: 'x' + (n++), kind: 'nametype', key: ng.key + '|' + cat.name,
          folderName: `${ng.folderName} - ${cat.name}`, files: list,
        });
      }
    }

    const order = { name: 0, nametype: 1, type: 2 };
    for (const g of groups) { sortFiles(g.files); g.color = colorFor(g.files); }
    groups.sort((a, b) => (a.kind === b.kind ? b.files.length - a.files.length : order[a.kind] - order[b.kind]));

    const inAny = new Set(groups.flatMap(g => g.files.map(f => f.name)));
    const ungrouped = files.filter(f => !inAny.has(f.name));
    return { groups, ungrouped };
  }

  // ---- Var olan klasörler ----
  // Klasörün "profili": içindeki dosyalarda en sık geçen ilk kelime ve tür.
  // Klasör boşsa ya da karışıksa klasörün adına bakılır ("Oncebak - Videolar", "PDF Dosyaları").
  function dominant(values, minShare) {
    const count = new Map();
    for (const v of values) if (v) count.set(v, (count.get(v) || 0) + 1);
    const best = [...count.entries()].sort((a, b) => b[1] - a[1])[0];
    return best && best[1] / values.length >= minShare ? best[0] : null;
  }

  function categoryByName(text) {
    const f = fold(text.trim());
    return CATEGORIES.find(c => Object.values(c.names).some(n => fold(n) === f || fold(n).split(' ')[0] === f)) || null;
  }

  function folderProfile(folder) {
    const names = folder.files || [];
    let token = null, cat = null;
    if (names.length) {
      token = dominant(names.map(n => tokens(n)[0]).filter(t => t && t.length >= 3), 0.6);
      if (token && names.filter(n => tokens(n)[0] === token).length / names.length < 0.6) token = null;
      const c = dominant(names.map(n => categoryOf(splitName(n).ext)), 0.6);
      cat = c && c !== OTHER ? c : null;
    }
    // Klasörün adı doğrudan bir tür adıysa ("Videolar", "PDF Dosyaları") bu bir tür klasörüdür
    const wholeCat = categoryByName(folder.name);
    if (wholeCat) return { token: null, cat: wholeCat };
    // Tek dosyalı klasörde dosya adı klasörün adında da geçmiyorsa isme güvenme
    const nameTokens = rawTokens(folder.name).map(fold);
    if (token && names.length < 2 && !nameTokens.some(t => t.startsWith(token))) token = null;
    // Klasör adından tamamla: "Oncebak - Videolar" -> oncebak + Videolar
    const parts = folder.name.split(/\s+-\s+/);
    for (const part of parts) {
      const c = categoryByName(part);
      if (c) { if (!cat) cat = c; continue; }
      const t = rawTokens(part).map(fold)[0];
      if (!token && t && t.length >= 3) token = t;
    }
    return { token, cat };
  }

  /**
   * folders: [{ name, files: ['a.mp4', ...] }]
   * Dışarıdaki dosyalardan hangilerinin var olan bir klasöre ait olduğunu bulur.
   * Öncelik: isim + tür eşleşmesi > sadece isim > sadece tür.
   */
  function matchExisting(files, folders) {
    const best = new Map(); // dosya adı -> { folder, score }
    for (const folder of folders) {
      const { token, cat } = folderProfile(folder);
      if (!token && !cat) continue;
      for (const f of files) {
        const ft = tokens(f.name)[0];
        const fc = categoryOf(splitName(f.name).ext);
        let score = 0;
        if (token && cat) score = ft === token && fc === cat ? 3 : 0;
        else if (token) score = ft === token ? 2 : 0;
        else if (cat) score = fc === cat ? 1 : 0;
        if (!score) continue;
        const prev = best.get(f.name);
        const size = (folder.files || []).length;
        if (!prev || score > prev.score || (score === prev.score && size > prev.size)) {
          best.set(f.name, { folder, score, size, file: f });
        }
      }
    }
    const byFolder = new Map();
    for (const m of best.values()) {
      if (!byFolder.has(m.folder)) byFolder.set(m.folder, []);
      byFolder.get(m.folder).push(m.file);
    }
    let n = 0;
    return [...byFolder].map(([folder, list]) => ({
      id: 'e' + (n++), kind: 'existing', key: folder.name, folderName: folder.name,
      existingCount: (folder.files || []).length, files: sortFiles(list), color: colorFor(list),
      profile: (function () { const p = folderProfile(folder); return { token: p.token, type: p.cat ? p.cat.name : null }; })(),
    })).sort((a, b) => b.files.length - a.files.length);
  }

  // ---- Kalıcı kurallar (klasör bazlı) ----
  // config: { folders: [{ id, target, enabled, rules: [{ conds: [{ field, value }] }] }] }
  // field: 'start' | 'contains' | 'end' | 'type' | 'ext'
  // Bir klasörün kurallarından HERHANGİ BİRİNE uyan dosya o klasöre gider (veya);
  // bir kuralın içindeki koşulların HEPSİ sağlanmalıdır (ve). Listede üstteki klasör önceliklidir.
  const FIELDS = {
    get start() { return t('fieldStart'); },
    get contains() { return t('fieldContains'); },
    get end() { return t('fieldEnd'); },
    get type() { return t('fieldType'); },
    get ext() { return t('fieldExt'); },
  };

  function condMatches(file, c) {
    const v = fold(String(c.value || '').trim());
    if (!v) return false;
    const { base, ext } = splitName(file.name);
    const b = fold(stem(file.name));
    switch (c.field) {
      case 'start': return b.startsWith(v);
      case 'contains': return fold(base).includes(v);
      case 'end': return b.endsWith(v);
      case 'type': return Object.values(categoryOf(ext).names).some(n => fold(n) === v);
      case 'ext': return fold(ext) === v.replace(/^\./, '');
      default: return false;
    }
  }

  function ruleMatches(file, rule) {
    const conds = (rule.conds || []).filter(c => String(c.value || '').trim());
    return conds.length > 0 && conds.every(c => condMatches(file, c));
  }

  function targetLabel(target) {
    const parts = String(target || '').split(/[\\/]+/).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : t('folder');
  }

  function matchRules(files, config) {
    const folders = ((config && config.folders) || []).filter(f => f.enabled !== false && String(f.target || '').trim());
    const byFolder = new Map();
    for (const f of files) {
      const hit = folders.find(fd => (fd.rules || []).some(r => ruleMatches(f, r)));
      if (!hit) continue;
      if (!byFolder.has(hit)) byFolder.set(hit, []);
      byFolder.get(hit).push(f);
    }
    let n = 0;
    return folders.filter(fd => byFolder.has(fd)).map(fd => {
      const list = byFolder.get(fd);
      return {
        id: 'r' + (n++), kind: 'rule', key: fd.id, ruleFolderId: fd.id,
        target: String(fd.target).trim(), folderName: targetLabel(fd.target),
        files: sortFiles(list), color: colorFor(list),
      };
    });
  }

  // Bir gruptan kural önerisi çıkarır: { target, rules: [{ conds }] }
  function suggestRule(group) {
    const conds = [];
    if (group.kind === 'existing' && group.profile) {
      if (group.profile.token) conds.push({ field: 'start', value: group.profile.token });
      if (group.profile.type) conds.push({ field: 'type', value: group.profile.type });
    } else if (group.kind === 'name') {
      conds.push({ field: 'start', value: String(group.key).split(' ')[0] });
    } else if (group.kind === 'nametype') {
      const [k, cat] = String(group.key).split('|');
      conds.push({ field: 'start', value: k.split(' ')[0] });
      if (cat) conds.push({ field: 'type', value: cat });
    } else if (group.kind === 'type') {
      conds.push({ field: 'type', value: group.key });
    }
    if (!conds.length) {
      const t = tokens(group.files[0] ? group.files[0].name : '')[0];
      if (t) conds.push({ field: 'start', value: t });
    }
    return { target: group.target || group.folderName, rules: [{ conds }] };
  }

  return { buildGroups, matchExisting, matchRules, suggestRule, condMatches, FIELDS, categoryOf, splitName, tokens, CATEGORIES, OTHER };
});
