/* 森千琉官網・共用創作完成時間軸載入器（Snapshot 秒開 + Google Sheet 10 分鐘 sessionStorage 快取合併） */
(function () {
  var CACHE_KEY = 'mori_sheet_timeline_v1';
  var CACHE_TTL_MS = 10 * 60 * 1000;

  function cellText(c) {
    return c ? String(c.f != null ? c.f : (c.v != null ? c.v : '')) : '';
  }

  function parseDateParts(c) {
    if (!c) return null;
    var v = c.v != null ? String(c.v) : '';
    var m = v.match(/^Date\((\d+),(\d+),(\d+)\)/);
    if (m) return { year: +m[1], month: +m[2] + 1, day: +m[3] };
    m = cellText(c).match(/(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);
    return m ? { year: +m[1], month: +m[2], day: +m[3] } : null;
  }

  function pad2(n) { return n < 10 ? ('0' + n) : String(n); }

  function normalizeSeries(s, title) {
    if (title && String(title).indexOf('南都') === 0) return '南都冒險譚';
    if (s === '藍月系列' || s === '藍月衍生') return '藍月傳說';
    if (s === '其他系列') return '南都冒險譚';
    if (s === '委託與舊稿' && title && String(title).indexOf('委託合集') >= 0) return '委託合集';
    if (s === '委託與舊稿') return '舊稿與短篇';
    return s || '舊稿與短篇';
  }

  function collectRows(rows, tabName) {
    var out = [];
    var headerIdx = -1, blocks = [];
    for (var i = 0; i < rows.length; i++) {
      var cells = rows[i].c || [];
      var starts = [];
      cells.forEach(function (c, idx) { if (cellText(c).trim() === '日期') starts.push(idx); });
      if (starts.length) {
        headerIdx = i;
        blocks = starts.map(function (start, bi) {
          var end = bi + 1 < starts.length ? starts[bi + 1] : cells.length;
          var block = { date: start, title: start + 1, status: -1, adopted: -1 };
          for (var j = start; j < end; j++) {
            var h = cellText(cells[j]).trim();
            if (h === '狀態') block.status = j;
            if (h === '採用') block.adopted = j;
          }
          return block;
        });
        break;
      }
    }
    if (headerIdx < 0) return out;
    rows.slice(headerIdx + 1).forEach(function (r) {
      var cells = r.c || [];
      blocks.forEach(function (b) {
        var title = cellText(cells[b.title]).trim();
        var d = parseDateParts(cells[b.date]);
        var status = b.status >= 0 ? cellText(cells[b.status]).trim() : '完成';
        var adopted = b.adopted >= 0 ? cellText(cells[b.adopted]).trim() : '';
        if (title && d && status === '完成' && adopted !== '否') {
          out.push({
            year: d.year,
            month: d.month,
            date: d.year + '-' + pad2(d.month) + '-' + pad2(d.day),
            title: title,
            series: normalizeSeries(tabName, title),
            source: 'sheet'
          });
        }
      });
    });
    return out;
  }

  function mergeItems(liveItems, snapItems) {
    var seen = {}, all = [];
    function pushList(list) {
      (list || []).forEach(function (it) {
        if (!it || !it.title || !it.year) return;
        it = Object.assign({}, it, { series: normalizeSeries(it.series, it.title) });
        var norm = String(it.title).replace(/[\s\[\]()（）:：\-—_]/g, '').slice(0, 14);
        var key = it.year + '|' + norm;
        if (!seen[key]) {
          seen[key] = it;
          all.push(it);
        } else if (it.source === 'sheet' && seen[key].source !== 'sheet') {
          var idx = all.indexOf(seen[key]);
          seen[key] = it;
          if (idx >= 0) all[idx] = it;
        }
      });
    }
    pushList(liveItems);
    pushList(snapItems);
    all.sort(function (a, b) {
      if (b.year !== a.year) return b.year - a.year;
      if ((b.month || 0) !== (a.month || 0)) return (b.month || 0) - (a.month || 0);
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
    return all;
  }

  function readCachedLive() {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.ts && (Date.now() - parsed.ts < CACHE_TTL_MS) && Array.isArray(parsed.items)) {
        return parsed.items;
      }
    } catch (e) {}
    return null;
  }

  function writeCachedLive(items) {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: items }));
    } catch (e) {}
  }

  function load(options) {
    var opts = options || {};
    var basePath = opts.basePath != null ? opts.basePath : './';
    var cfg = (window.SITE_CONFIG && window.SITE_CONFIG.news) || {};
    var sheetId = opts.sheetId || cfg.sheetId || '1NDTAhV6rboodyjhhOTK7ItFosFJtS7Pg8OM2vKfjqt8';
    var tabs = opts.tabs || cfg.tabs || ['藍月系列', '藍月衍生', '其他系列'];
    var allowLive = opts.liveFetch != null ? opts.liveFetch : !!cfg.liveFetch;

    var localData = window.ABOUT_TIMELINE_DATA;
    var snapPromise = (localData && Array.isArray(localData.items))
      ? Promise.resolve(localData.items)
      : fetch(basePath + 'assets/data/timeline-snapshot.json?v=20261214a')
          .then(function (r) { return r.ok ? r.json() : { items: [] }; })
          .then(function (j) { return Array.isArray(j.items) ? j.items : []; })
          .catch(function () { return []; });

    var cached = allowLive ? readCachedLive() : null;
    var livePromise = !allowLive ? Promise.resolve([]) : (cached ? Promise.resolve(cached) : Promise.all(tabs.map(function (tab) {
      return fetch('https://docs.google.com/spreadsheets/d/' + sheetId + '/gviz/tq?tqx=out:json&sheet=' + encodeURIComponent(tab))
        .then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (t) {
          if (!t || t.indexOf('{') < 0) return [];
          var j = JSON.parse(t.substring(t.indexOf('{'), t.lastIndexOf('}') + 1));
          return collectRows((j.table && j.table.rows) || [], tab);
        })
        .catch(function () { return []; });
    })).then(function (lists) {
      var flat = [];
      lists.forEach(function (l) { flat = flat.concat(l); });
      if (flat.length) writeCachedLive(flat);
      return flat;
    }));

    return Promise.all([livePromise, snapPromise]).then(function (res) {
      return {
        items: mergeItems(res[0], res[1]),
        liveCount: res[0].length,
        snapshotCount: res[1].length
      };
    });
  }

  window.SheetTimeline = { load: load };
})();
