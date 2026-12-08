/* 書房（/shelf/）與首頁書架、入坑路線圖 */
(function () {
  var S = window.Site;
  var root = document.documentElement.getAttribute('data-root') || './';
  var COVER_DIR = root + 'atlas/assets/covers/';
  var SHELF_URL = root + 'shelf/';
  var esc = S.esc;

  function shortTitle(t) {
    return String(t).replace(/^[^｜]*｜/, '').replace(/[（(].*?[）)]/g, '').trim();
  }
  function hashNum(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }

  function orientChips(b) { return b.orients.map(function (o) { return '<span class="chip o-' + esc(o) + '">' + esc(o) + '</span>'; }).join(''); }

  function spineHtml(b, extraClass) {
    var w = Math.max(30, Math.min(60, Math.round(24 + b.words * 1.7)));
    var h = 210 + (hashNum(b.id) % 5) * 9;
    return '<button class="book book-spine ' + (extraClass || '') + '" type="button" data-book="' + esc(b.id) + '" ' +
      'style="--c:' + esc(b.series.color) + ';--w:' + w + 'px;--h:' + h + 'px" ' +
      'aria-label="' + esc(b.title + '，' + S.wordLabel(b.words)) + '">' +
      (b.standalone ? '<span class="sp-solo" title="可獨立試讀">試</span>' : '') +
      '<span class="sp-kind">' + esc(b.kind) + '</span>' +
      '<span class="sp-title">' + esc(shortTitle(b.title)) + '</span>' +
      '<span class="sp-foot">' + (b.rating ? '<span class="sp-mark">' + esc(b.rating) + '</span>' : '') +
      '<span class="sp-band"></span><span class="sp-mark">' + esc(b.orients[0] || '') + '</span></span>' +
      '<span class="book-tip">' + esc(shortTitle(b.title)) + '・' + esc(S.wordLabel(b.words)) + (b.standalone ? '・可獨立試讀' : '') + '</span>' +
      '</button>';
  }

  function seriesAttrChips(s) {
    var seen = {};
    s.genres.forEach(function (g) { seen[g] = true; });
    s.orients.forEach(function (o) { seen[o] = true; });
    if (s.reader) seen[s.reader] = true;
    var extra = (s.main && Array.isArray(s.main.tags))
      ? s.main.tags.filter(function (t) { return !seen[t]; }).slice(0, 3)
      : [];
    return (
      s.genres.map(function (g) { return '<span class="chip genre">' + esc(g) + '</span>'; }).join('') +
      (s.reader ? '<span class="chip reader">' + esc(s.reader) + '</span>' : '') +
      s.orients.map(function (o) { return '<span class="chip o-' + esc(o) + '">' + esc(o) + '</span>'; }).join('') +
      extra.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('')
    );
  }

  function faceHtml(b, href, extraClass) {
    var tag = href ? 'a' : 'button';
    return '<' + tag + ' class="book book-face ' + (extraClass || '') + '" ' + (href ? 'href="' + esc(href) + '"' : 'type="button"') +
      ' data-book="' + esc(b.id) + '" aria-label="' + esc(b.series.title + '，' + S.wordLabel(b.words)) + '">' +
      '<img src="' + esc(COVER_DIR + b.series.cover) + '" alt="' + esc(b.series.title) + ' 書封" loading="lazy">' +
      '<span class="book-tip">' + esc(b.series.title) + '・' + esc(S.wordLabel(b.words)) + '</span>' +
      '</' + tag + '>';
  }

  /* ---------- 入坑路線圖（SVG） ---------- */
  function textW(t, size) {
    var w = 0;
    for (var i = 0; i < t.length; i++) w += /[\u0000-\u00ff]/.test(t[i]) ? size * 0.58 : size * 1.02;
    return w;
  }

  function stackGlyph(x, y, count) {
    var g = ['<g transform="translate(' + x + ',' + y + ')" opacity=".85">'];
    for (var i = 0; i < count; i++) {
      var dy = (count - 1 - i) * 4;
      g.push('<rect x="' + (i * 1.5) + '" y="' + dy + '" width="14" height="3.2" rx="1" fill="var(--accent)"/>');
    }
    g.push('</g>');
    return g.join('');
  }

  function routeSvg(series) {
    var W = 1040, LW = 96, HH = 68, CW = (W - LW) / 3, PAD = 12, CH = 28, GAP = 7, FS = 13;
    var books = [];
    series.forEach(function (s) { s.books.forEach(function (b) { if (b.isMain || b.standalone) books.push(b); }); });
    var rows = S.ORIENTS.map(function (o) {
      var cells = S.BUCKETS.map(function (bk) {
        var items = books.filter(function (b) { return b.bucket.id === bk.id && b.orients.indexOf(o) >= 0; });
        var x = PAD, y = PAD, placed = [];
        items.forEach(function (b) {
          var label = (b.isMain ? '★ ' : '') + shortTitle(b.title);
          var w = Math.ceil(textW(label, FS) + 22);
          if (x + w > CW - PAD && x > PAD) { x = PAD; y += CH + GAP; }
          placed.push({ b: b, label: label, x: x, y: y, w: w });
          x += w + GAP;
        });
        return { items: placed, h: items.length ? y + CH + PAD : 46 };
      });
      return { o: o, cells: cells, h: Math.max.apply(null, cells.map(function (c) { return c.h; })) };
    });
    var H = HH + rows.reduce(function (a, r) { return a + r.h; }, 0) + 4;
    var cols = [
      { t: '10 萬字內', s: '週末一次讀完', n: 1 },
      { t: '50 萬字內', s: '一兩週的中篇', n: 2 },
      { t: '50 萬字以上', s: '長期追讀的大河', n: 3 }
    ];
    var orientColor = { 'BG': '#c0773f', 'BL': '#4a6f9e', 'GL': '#b05285', '無CP': '#5d8a5f' };
    var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="依字數與性向分類的入坑路線圖" font-family="Noto Sans TC, sans-serif">'];
    out.push('<defs><pattern id="paper" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="currentColor" opacity=".06"/></pattern>' +
      '<marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor" opacity=".45"/></marker></defs>');
    out.push('<rect width="' + W + '" height="' + H + '" fill="url(#paper)" style="color:var(--ink)"/>');
    /* 篇幅箭頭 */
    out.push('<line x1="' + (LW + 10) + '" y1="58" x2="' + (W - 10) + '" y2="58" stroke="currentColor" style="color:var(--ink-soft)" stroke-width="1.2" marker-end="url(#arr)" opacity=".7"/>');
    cols.forEach(function (c, i) {
      var cx = LW + CW * i + CW / 2;
      out.push(stackGlyph(cx - 72, 13, c.n));
      out.push('<text x="' + (cx + 6) + '" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)" font-family="Noto Serif TC, serif">' + esc(c.t) + '</text>');
      out.push('<text x="' + cx + '" y="46" text-anchor="middle" font-size="12" fill="var(--ink-soft)">' + esc(c.s) + '</text>');
    });
    var y = HH;
    rows.forEach(function (r, ri) {
      var oc = orientColor[r.o];
      out.push('<rect x="0" y="' + y + '" width="' + W + '" height="' + r.h + '" fill="' + (ri % 2 ? 'transparent' : 'var(--surface-alt)') + '" opacity=".55"/>');
      out.push('<rect x="10" y="' + (y + r.h / 2 - 16) + '" width="' + (LW - 22) + '" height="32" rx="16" fill="' + oc + '"/>');
      out.push('<text x="' + (10 + (LW - 22) / 2) + '" y="' + (y + r.h / 2 + 5) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">' + esc(r.o) + '</text>');
      r.cells.forEach(function (c, ci) {
        var x0 = LW + CW * ci;
        out.push('<line x1="' + x0 + '" y1="' + y + '" x2="' + x0 + '" y2="' + (y + r.h) + '" stroke="var(--border)" stroke-dasharray="3 4"/>');
        if (!c.items.length) {
          out.push('<text x="' + (x0 + CW / 2) + '" y="' + (y + r.h / 2 + 4) + '" text-anchor="middle" font-size="12" fill="var(--ink-soft)" opacity=".6">—</text>');
        }
        c.items.forEach(function (it) {
          var bx = x0 + it.x, by = y + it.y;
          out.push('<a href="' + esc(SHELF_URL + '#b=' + it.b.id) + '"><title>' + esc(it.b.series.title + '｜' + it.b.title + '｜' + S.wordLabel(it.b.words)) + '</title>' +
            '<rect class="chipbg" x="' + bx + '" y="' + by + '" width="' + it.w + '" height="' + CH + '" rx="6" fill="' + esc(it.b.series.color) + '"' + (it.b.isMain ? ' stroke="#e9cf96" stroke-width="2"' : '') + '/>' +
            '<text x="' + (bx + it.w / 2) + '" y="' + (by + 19) + '" text-anchor="middle" font-size="' + FS + '" fill="#fbf6ec" font-weight="' + (it.b.isMain ? 700 : 500) + '">' + esc(it.label) + '</text></a>');
        });
      });
      y += r.h;
    });
    out.push('</svg>');
    return out.join('');
  }

  function legendHtml(series) {
    return series.map(function (s) {
      return '<span><svg width="12" height="12" style="vertical-align:-1px"><rect width="12" height="12" rx="3" fill="' + esc(s.color) + '"/></svg> ' + esc(s.title) + '</span>';
    }).join('') + '<span>★＝本傳（主線）</span><span>其餘＝可獨立試讀的外傳／後傳</span>';
  }

  /* ---------- 首頁 ---------- */
  function renderHome(series) {
    var faceRow = document.getElementById('home-shelf');
    if (faceRow) {
      faceRow.innerHTML = series.map(function (s) {
        var extras = s.books.filter(function (b) { return !b.isMain; });
        var sorted = extras.slice().sort(function (a, b) {
          return (b.standalone ? 1 : 0) - (a.standalone ? 1 : 0);
        });
        var shown = sorted.slice(0, 3);
        var moreHtml = extras.length > 3
          ? '<a class="book book-spine book-more" href="' + esc(SHELF_URL + '#s=' + s.id) + '" aria-label="前往' + esc(s.title) + '完整書架（還有 ' + (extras.length - 3) + ' 本）">' +
              '<span class="sp-kind">還有</span>' +
              '<span class="sp-title">+' + (extras.length - 3) + ' 本</span>' +
              '<span class="sp-mark">→</span>' +
              '<span class="book-tip">進入' + esc(s.title) + '完整書架</span></a>'
          : '';
        return faceHtml(s.main, SHELF_URL + '#b=' + s.main.id) +
          shown.map(function (b) { return spineHtml(b).replace('<button', '<a href="' + esc(SHELF_URL + '#b=' + b.id) + '"').replace(' type="button"', '').replace('</button>', '</a>'); }).join('') +
          moreHtml;
      }).join('');
    }
    var tg = document.getElementById('tendency-grid');
    if (tg) {
      tg.innerHTML = series.map(function (s) {
        return '<a class="tendency-card" href="' + esc(SHELF_URL + '#s=' + s.id) + '">' +
          '<img src="' + esc(COVER_DIR + s.cover) + '" alt="' + esc(s.title) + ' 書封" loading="lazy">' +
          '<div><span class="en">' + esc(s.english) + '</span><h3>' + esc(s.title) + '</h3>' +
          '<p>' + esc(s.hook) + '</p>' +
          '<div class="chips">' +
            seriesAttrChips(s) +
            '<span class="chip">' + esc(S.wordLabel(s.total)) + '</span>' +
          '</div></div></a>';
      }).join('');
    }
    var rw = document.getElementById('route-svg');
    if (rw) rw.innerHTML = routeSvg(series);
    var lg = document.getElementById('route-legend');
    if (lg) lg.innerHTML = legendHtml(series);
    var stat = document.getElementById('stat-solo');
    if (stat) {
      var n = 0, books = 0;
      series.forEach(function (s) { s.books.forEach(function (b) { books++; if (!b.isMain && b.standalone) n++; }); });
      stat.textContent = n;
      var sb = document.getElementById('stat-books'); if (sb) sb.textContent = books;
    }
  }

  /* ---------- 書房 ---------- */
  function renderShelf(series) {
    var host = document.getElementById('shelves');
    var all = [];
    series.forEach(function (s) { s.books.forEach(function (b) { all.push(b); }); });
    var byId = {}; all.forEach(function (b) { byId[b.id] = b; });
    var initSolo = new URLSearchParams(location.search).get('solo') === '1';
    var state = { genre: 'all', len: 'all', orient: 'all', solo: initSolo };

    host.innerHTML = series.map(function (s) {
      var extras = s.books.filter(function (b) { return !b.isMain; });
      return '<section class="shelf-series" id="s-' + esc(s.id) + '" data-series="' + esc(s.id) + '">' +
        '<div class="shelf-head"><h2>' + esc(s.title) + '</h2><span class="en">' + esc(s.english) + '</span>' +
        '<span class="meta">' + esc(s.status) + '・' + esc(S.wordLabel(s.total)) + '</span></div>' +
        '<div class="chips" style="margin-bottom:.45rem">' +
          seriesAttrChips(s) +
        '</div>' +
        '<p class="shelf-desc">' + S.inline(s.body.split('\n')[0] || '') + '</p>' +
        '<div class="shelf">' + faceHtml(s.main) + extras.map(function (b) { return spineHtml(b); }).join('') + '</div>' +
        '<div class="shelf-plank"></div>' +
        '<ul class="shelf-list">' + s.books.map(function (b) {
          return '<li data-li="' + esc(b.id) + '"><button type="button" data-book="' + esc(b.id) + '"><span class="k">' + esc(b.kind) + '</span>' +
            esc(shortTitle(b.title)) + (b.standalone && !b.isMain ? ' <span class="chip solo" style="height:18px;font-size:.66rem">可獨立試讀</span>' : '') +
            '<span class="w">' + esc(S.wordLabel(b.words)) + '</span></button></li>';
        }).join('') + '</ul>' +
        '</section>';
    }).join('');

    /* 篩選列 */
    var fhost = document.getElementById('filters');
    function row(label, key, opts) {
      return '<div class="filter-row"><span>' + label + '</span>' + opts.map(function (o) {
        return '<button class="fbtn" type="button" data-f="' + key + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (state[key] === o[0]) + '">' + esc(o[1]) + '</button>';
      }).join('') + '</div>';
    }
    fhost.innerHTML =
      row('題材', 'genre', [['all', '全部']].concat(S.GENRES.map(function (g) { return [g, g]; }))) +
      row('篇幅', 'len', [['all', '全部']].concat(S.BUCKETS.map(function (b) { return [b.id, b.label]; }))) +
      row('性向', 'orient', [['all', '全部']].concat(S.ORIENTS.map(function (o) { return [o, o]; }))) +
      '<div class="filter-row"><span>試讀</span><button class="fbtn" type="button" data-f="solo" data-v="1" aria-pressed="false">只看可獨立試讀</button>' +
      '<button class="fbtn" type="button" data-reset>清除條件</button><span id="filter-count" class="filter-count"></span></div>';

    function match(b) {
      return (state.genre === 'all' || b.genres.indexOf(state.genre) >= 0) &&
        (state.len === 'all' || b.bucket.id === state.len) &&
        (state.orient === 'all' || b.orients.indexOf(state.orient) >= 0) &&
        (!state.solo || b.standalone);
    }
    function applyFilter() {
      var n = 0;
      all.forEach(function (b) {
        var ok = match(b); if (ok) n++;
        host.querySelectorAll('.book[data-book="' + b.id + '"]').forEach(function (el) { el.classList.toggle('dim', !ok); });
        var li = host.querySelector('[data-li="' + b.id + '"]'); if (li) li.classList.toggle('dim', !ok);
      });
      fhost.querySelectorAll('[data-f]').forEach(function (btn) {
        var k = btn.getAttribute('data-f'), v = btn.getAttribute('data-v');
        btn.setAttribute('aria-pressed', String(k === 'solo' ? state.solo : state[k] === v));
      });
      document.getElementById('filter-count').textContent = '符合 ' + n + ' / ' + all.length + ' 本';
    }
    fhost.addEventListener('click', function (e) {
      var r = e.target.closest('[data-reset]');
      if (r) { state = { genre: 'all', len: 'all', orient: 'all', solo: false }; applyFilter(); return; }
      var btn = e.target.closest('[data-f]'); if (!btn) return;
      var k = btn.getAttribute('data-f');
      if (k === 'solo') state.solo = !state.solo; else state[k] = btn.getAttribute('data-v');
      applyFilter();
    });
    applyFilter();

    /* 詳情 */
    var detail = document.getElementById('detail');
    var panelBody = document.getElementById('detail-body');
    var openedInPage = false;

    function linkBtn(url, label, offLabel, primary) {
      if (url) return '<a class="' + (primary ? 'btn-primary' : 'btn-outline') + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ' ↗</a>';
      return '<span class="btn-disabled" aria-disabled="true" title="尚未上架">' + esc(offLabel) + '</span>';
    }

    function renderDetail(b) {
      var s = b.series, idx = s.books.indexOf(b);
      var prev = s.books[idx - 1], next = s.books[idx + 1];
      panelBody.innerHTML =
        '<div class="detail-hero">' +
          '<div class="cover">' + (b.isMain ? '<img src="' + esc(COVER_DIR + s.cover) + '" alt="' + esc(s.title) + ' 書封">' : spineHtml(b).replace(/<button/, '<div').replace(/<\/button>$/, '</div>')) + '</div>' +
          '<div><div class="series-line">' + esc(s.title) + '・' + esc(s.english) + '</div>' +
          '<h2>' + esc(b.title) + '</h2>' +
          '<div class="chips">' +
            b.genres.map(function (g) { return '<span class="chip genre">' + esc(g) + '</span>'; }).join('') +
            '<span class="chip reader">' + esc(s.reader) + '</span>' + orientChips(b) +
            (b.rating ? '<span class="chip r18">' + esc(b.rating) + '</span>' : '') +
            (b.standalone ? '<span class="chip solo">可獨立試讀</span>' : '<span class="chip">建議先讀本傳</span>') +
            b.tags.map(function (t) { return '<span class="chip">#' + esc(t) + '</span>'; }).join('') +
          '</div>' +
          '<div class="detail-facts">' +
            '<div><small>類型</small><b>' + esc(b.kind) + '</b></div>' +
            '<div><small>篇幅</small><b>' + esc(S.wordLabel(b.words)) + '</b></div>' +
            '<div><small>字數分類</small><b>' + esc(b.bucket.label) + '</b></div>' +
            '<div><small>系列狀態</small><b style="font-size:.85rem">' + esc(s.status) + '</b></div>' +
          '</div></div>' +
        '</div>' +
        (b.isMain && s.hook ? '<p class="detail-text" style="font-family:var(--font-serif);font-size:1.08rem;color:var(--accent)">' + esc(s.hook) + '</p>' : '') +
        '<div class="detail-text">' + S.block(b.body) + '</div>' +
        '<div class="detail-actions">' +
          linkBtn(b.penana, 'Penana 閱讀', 'Penana｜尚未上架', true) +
          linkBtn(b.ebook, 'Readmoo 電子書', '電子書｜尚未上架', false) +
        '</div>' +
        '<div class="detail-related"><h3>同系列書架（' + s.books.length + ' 本）</h3>' +
          '<div class="mini-shelf">' + s.books.map(function (x) {
            return x.isMain ? faceHtml(x, null, x === b ? 'current' : '') : spineHtml(x, x === b ? 'current' : '');
          }).join('') + '</div><div class="shelf-plank"></div>' +
          '<div class="detail-nav">' +
            (prev ? '<button class="btn-outline" type="button" data-book="' + esc(prev.id) + '">← ' + esc(shortTitle(prev.title)) + '</button>' : '<span></span>') +
            (next ? '<button class="btn-outline" type="button" data-book="' + esc(next.id) + '">' + esc(shortTitle(next.title)) + ' →</button>' : '<span></span>') +
          '</div></div>';
      document.getElementById('detail-title').textContent = shortTitle(b.title);
      document.title = shortTitle(b.title) + '｜森千琉作品書房';
      detail.classList.add('open');
      document.body.style.overflow = 'hidden';
      detail.querySelector('.detail-panel').scrollTop = 0;
    }

    function closeDetail() {
      detail.classList.remove('open');
      document.body.style.overflow = '';
      document.title = '作品書房｜森千琉';
    }

    function route() {
      var h = location.hash.replace(/^#/, '');
      var m = h.match(/^b=(.+)$/);
      if (m && byId[decodeURIComponent(m[1])]) { renderDetail(byId[decodeURIComponent(m[1])]); return; }
      closeDetail();
      var sm = h.match(/^s=(.+)$/);
      if (sm) { var el = document.getElementById('s-' + sm[1]); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }

    function open(id) { openedInPage = true; location.hash = 'b=' + encodeURIComponent(id); }
    function closeToShelf() {
      history.replaceState(null, '', location.pathname + location.search);
      route();
    }
    function back() {
      var fromSite = false;
      try { fromSite = document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
      if ((openedInPage || fromSite) && history.length > 1) history.back();
      else closeToShelf();
    }

    document.addEventListener('click', function (e) {
      var bk = e.target.closest('[data-book]');
      if (bk && bk.tagName !== 'A') { e.preventDefault(); open(bk.getAttribute('data-book')); return; }
      if (e.target.closest('[data-close-back]')) { e.preventDefault(); back(); return; }
      if (e.target.closest('[data-close-shelf]') || e.target.closest('[data-close]')) { e.preventDefault(); closeToShelf(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && detail.classList.contains('open')) closeToShelf(); });
    window.addEventListener('hashchange', route);
    route();
  }

  function fail(err) {
    var t = document.getElementById('load-error');
    if (t) { t.hidden = false; t.textContent = '作品資料讀取失敗（' + err.message + '）。請透過網站網址開啟，而不是直接開啟本機檔案。'; }
  }

  S.load(root + 'content/works.md').then(function (md) {
    var series = S.parseWorks(md);
    if (document.getElementById('shelves')) renderShelf(series);
    else renderHome(series);
  }).catch(fail);

  window.ShelfKit = { routeSvg: routeSvg, shortTitle: shortTitle };
})();
