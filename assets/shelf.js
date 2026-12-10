/* 小說創作館（/shelf/：書架×世界觀、人物關係圖、視覺畫廊、原創原聲帶）與首頁分館預覽 */
(function () {
  var S = window.Site;
  var root = document.documentElement.getAttribute('data-root') || './';
  var ASSET_DIR = root + 'atlas/assets/';
  var COVER_DIR = ASSET_DIR + 'covers/';
  var GALLERY_DIR = ASSET_DIR + 'gallery/';
  var SHELF_URL = root + 'shelf/';
  var esc = S.esc;

  var SERIES_SHORT = {
    bluemoon: '藍月',
    nandu: '南都',
    requiem: '安魂曲',
    bride: '費南',
    cantis: '坎提',
    hades: '渡鴉'
  };

  var TREE_NAME = {
    bluemoon: '藍月',
    nandu: '南都',
    requiem: '安魂曲',
    bride: '費南伊連',
    cantis: '坎提西諾爾',
    hades: '冥王的契約渡鴉'
  };

  /* Phase 4：系列主 TAG（書籤貼紙）與世界地圖站對應頁 */
  var SERIES_MAIN_TAGS = {
    bluemoon: ['成長', '群像', '長篇'],
    nandu: ['冒險', '死對頭', '青梅竹馬'],
    requiem: ['乙女', '職人'],
    bride: ['長篇委託'],
    cantis: ['戀愛', 'BL', 'BG'],
    hades: ['微BL', '凱爾特神話']
  };
  var ATLAS_MAP_PAGES = {
    bluemoon: 'bluemoon.html',
    nandu: 'nandu.html',
    requiem: 'requiem.html',
    cantis: 'cantis.html',
    hades: 'hades.html'
    /* bride：委託作不公開世界觀，無地圖頁 */
  };
  var ATLAS_MAP_BASE = 'https://hsiulung.github.io/world-atlas/';

  function mainTagsHtml(s, extraClass) {
    var tags = SERIES_MAIN_TAGS[s.id] || [];
    if (!tags.length) return '';
    return '<span class="main-tags' + (extraClass ? ' ' + extraClass : '') + '" style="--tag-c:' + esc(s.color) + '" aria-label="系列主標籤">' +
      tags.map(function (tag) { return '<span class="main-tag">' + esc(tag) + '</span>'; }).join('') +
    '</span>';
  }

  function shortTitle(t) {
    return String(t).replace(/^[^｜]*｜/, '').replace(/[（(].*?[）)]/g, '').trim();
  }
  function kindShort(k) {
    if (k === '本傳階段') return '階段';
    if (k === '本傳分冊') return '分冊';
    return k;
  }
  function hashNum(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }

  function resolveAtlasImg(p) {
    if (!p) return '';
    return p.indexOf('./') === 0 ? (root + 'atlas/' + p.slice(2)) : p;
  }

  function orientChips(b) {
    return b.orients.map(function (o) {
      var lbl = (S.ORIENT_LABELS && S.ORIENT_LABELS[o]) || o;
      return '<span class="chip o-' + esc(o) + '">' + esc(lbl) + '</span>';
    }).join('');
  }

  /* 建立已呈現屬性的正規化索引，避免題材／性向／讀者向與標籤重複 */
  function buildShownSet(genres, orients, reader) {
    var seen = {};
    function mark(val) {
      var k = String(val || '').trim();
      if (k) seen[k] = true;
    }
    ['委託', 'BG', 'BL', 'GL', 'R18'].forEach(mark);
    (genres || []).forEach(mark);
    (orients || []).forEach(function (o) {
      mark(o);
      if (S.ORIENT_LABELS && S.ORIENT_LABELS[o]) mark(S.ORIENT_LABELS[o]);
      if (o === 'BG') mark('戀愛');
      if (o === 'BL') mark('耽美');
      if (o === 'GL') mark('百合');
    });
    if (reader) {
      mark(reader);
      reader.split(/[・／/、\s]+/).forEach(mark);
    }
    if (seen['奇幻']) { mark('西幻'); mark('奇幻冒險'); mark('哥德奇幻'); }
    if (seen['冒險']) mark('熱血冒險');
    if (seen['凱爾特神話']) mark('神話');
    return seen;
  }

  function isRedundantTag(tag, seen) {
    if (!tag || seen[tag]) return true;
    for (var k in seen) {
      if (Object.prototype.hasOwnProperty.call(seen, k) && k.length >= 2) {
        if (k === tag || (tag.length >= 2 && (k.indexOf(tag) >= 0 || tag.indexOf(k) >= 0))) return true;
      }
    }
    return false;
  }

  function seriesAttrChips(s) {
    var seen = buildShownSet(s.genres, s.orients, s.reader);
    var visibleGenres = s.genres.filter(function (g) {
      if (g === 'R18') return false;
      if (g === '戀愛' && s.orients.indexOf('BG') >= 0) return false;
      return true;
    });
    var extra = (s.main && Array.isArray(s.main.tags))
      ? s.main.tags.filter(function (t) {
          if (isRedundantTag(t, seen)) return false;
          seen[t] = true;
          return true;
        }).slice(0, 4)
      : [];
    return (
      (s.commission ? '<span class="chip commission">委託</span>' : '') +
      visibleGenres.map(function (g) { return '<span class="chip genre">' + esc(g) + '</span>'; }).join('') +
      (s.hasR18 ? '<span class="chip r18">🔞 含 R18</span>' : '') +
      (s.reader ? '<span class="chip reader">' + esc(s.reader) + '</span>' : '') +
      s.orients.map(function (o) {
        var lbl = (S.ORIENT_LABELS && S.ORIENT_LABELS[o]) || o;
        return '<span class="chip o-' + esc(o) + '">' + esc(lbl) + '</span>';
      }).join('') +
      extra.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('')
    );
  }

  function formatSpineNo(no) {
    var m = String(no || '').match(/^([^\d\s]+?)(\d{1,2})$/);
    if (m) return esc(m[1]) + '<span class="sp-num">' + esc(m[2]) + '</span>';
    return esc(no);
  }

  function spineHtml(b, extraClass, showSeries) {
    var isMainPart = (b.kind === '本傳階段' || b.kind === '本傳分冊');
    var hasNo = !!b.volNo;
    var w = isMainPart
      ? Math.max(32, Math.min(38, Math.round(30 + (b.words || 8) * 0.5)))
      : Math.max(34, Math.min(42, Math.round(30 + (b.words || 2) * 0.6)));
    if (showSeries && w < 40) w = 40;
    var h = 238 + (hashNum(b.id) % 5) * 7;
    if (showSeries && hasNo && h < 248) h = 248;
    var cls = ['book', 'book-spine'];
    /* 書脊依類型分色（系列色為基底）：本傳維持系列色，前傳淺、外傳暖、後傳深、番外灰、特典灰金；
       編號牌帶類型前綴者（如前傳00）以編號牌為準，與書脊上看到的標示一致 */
    var kindKey = (b.volNo && /^(前傳|外傳|後傳|番外|特典)/.test(b.volNo)) ? b.volNo.slice(0, 2) : b.kind;
    var kindCls = { '前傳': 'kind-pre', '外傳': 'kind-side', '後傳': 'kind-after', '番外': 'kind-extra', '特典': 'kind-special' }[kindKey];
    if (kindCls) cls.push(kindCls);
    if (extraClass) cls.push(extraClass);
    if (showSeries) cls.push('has-series');
    if (isMainPart) cls.push('is-main-part');
    if (hasNo) cls.push('has-no');
    if (b.planned) cls.push('is-planned');

    var bottomBadge = b.planned
      ? '<span class="sp-mark sp-planned">預計</span>'
      : (b.orients.length
        ? '<span class="sp-orients">' + b.orients.map(function (o) {
            return '<span class="sp-mark sp-o-' + esc(o) + '">' + esc(o) + '</span>';
          }).join('') + '</span>'
        : '');

    var noText = hasNo ? (b.volNo + ' ') : '';
    var tip = (showSeries ? ('《' + b.series.title + '》') : '') +
      noText + shortTitle(b.title) + '・' + (b.planned ? '規劃中（預計撰寫）' : S.wordLabel(b.words)) +
      (b.r18 ? '・🔞' : '') + (b.recommended ? '・推薦' : '');

    var seriesTag = showSeries
      ? '<span class="sp-series">' + esc(SERIES_SHORT[b.series.id] || b.series.title.slice(0, 2)) + '</span>'
      : '';
    var noBadge = hasNo
      ? '<span class="sp-no">' + formatSpineNo(b.volNo) + '</span>'
      : '';
    var hasKindInNo = hasNo && /^(本傳|前傳|外傳|後傳|番外|特典)/.test(b.volNo);
    var showKind = !(isMainPart && hasNo) && !hasKindInNo;
    if (!showKind) cls.push('no-kind');

    return '<button class="' + cls.join(' ') + '" type="button" data-book="' + esc(b.id) + '" ' +
      'style="--c:' + esc(b.series.color) + ';--w:' + w + 'px;--h:' + h + 'px" ' +
      'aria-label="' + esc('《' + b.series.title + '》' + b.title + '，' + (b.planned ? '規劃中' : S.wordLabel(b.words))) + '">' +
      (b.recommended ? '<span class="sp-solo" title="作者推薦">推</span>' : '') +
      seriesTag +
      noBadge +
      (showKind ? '<span class="sp-kind">' + esc(kindShort(b.kind)) + '</span>' : '') +
      '<span class="sp-title">' + esc(shortTitle(b.title)) + '</span>' +
      '<span class="sp-foot">' +
        (b.r18 ? '<span class="sp-mark sp-r18" title="R18 成人向">🔞</span>' : '') +
        '<span class="sp-band"></span>' +
        bottomBadge +
      '</span>' +
      '<span class="book-tip">' + esc(tip) + '</span>' +
      '</button>';
  }

  function faceHtml(b, href, extraClass) {
    var tag = href ? 'a' : 'button';
    var coverFile = b.cover || b.series.cover;
    var coverTitle = b.cover ? shortTitle(b.title) : b.series.title;
    return '<' + tag + ' class="book book-face ' + (extraClass || '') + '" ' + (href ? 'href="' + esc(href) + '"' : 'type="button"') +
      ' data-book="' + esc(b.id) + '" aria-label="' + esc(b.series.title + '，' + shortTitle(b.title) + '，' + S.wordLabel(b.words) + (b.recommended ? '，作者推薦' : '')) + '">' +
      '<img src="' + esc(COVER_DIR + coverFile) + '" alt="' + esc(coverTitle) + ' 書封" loading="lazy">' +
      (b.recommended ? '<span class="face-rec" title="作者推薦">推薦</span>' : '') +
      '<span class="book-tip">' + esc(coverTitle) + '・' + esc(S.wordLabel(b.words)) + '</span>' +
      '</' + tag + '>';
  }

  /* ---------- 入坑路線圖（SVG：4 字數分級 × 3 性向列） ---------- */
  function textW(t, size) {
    var w = 0;
    for (var i = 0; i < t.length; i++) w += /[\u0000-\u00ff]/.test(t[i]) ? size * 0.58 : size * 1.02;
    return w;
  }

  function stackGlyph(x, y, count) {
    var g = ['<g transform="translate(' + x + ',' + y + ')" opacity=".85">'];
    for (var i = 0; i < count; i++) {
      var dy = (count - 1 - i) * 3.6;
      g.push('<rect x="' + (i * 1.3) + '" y="' + dy + '" width="12" height="2.8" rx="1" fill="var(--accent)"/>');
    }
    g.push('</g>');
    return g.join('');
  }

  function routeSvg(series) {
    var hasDrawer = !!document.getElementById('detail');
    var W = 1100, LW = 104, HH = 68, CW = (W - LW) / 4, PAD = 10, CH = 26, GAP = 6, FS = 12;
    var books = [];
    series.forEach(function (s) {
      s.books.forEach(function (b) {
        if (b.planned) return;
        if (b.isMain || (b.recommended && b.kind !== '本傳階段' && b.kind !== '本傳分冊')) {
          books.push(b);
        }
      });
    });
    var rows = S.ORIENTS.map(function (o) {
      var cells = S.BUCKETS.map(function (bk) {
        var items = books.filter(function (b) { return b.bucket && b.bucket.id === bk.id && b.orients.indexOf(o) >= 0; });
        var x = PAD, y = PAD, placed = [];
        items.forEach(function (b) {
          var label = (b.isMain ? '★ ' : '') + shortTitle(b.title);
          var w = Math.ceil(textW(label, FS) + 18);
          if (x + w > CW - PAD && x > PAD) { x = PAD; y += CH + GAP; }
          placed.push({ b: b, label: label, x: x, y: y, w: w });
          x += w + GAP;
        });
        return { items: placed, h: items.length ? y + CH + PAD : 48 };
      });
      return { o: o, label: (S.ORIENT_LABELS && S.ORIENT_LABELS[o]) || o, cells: cells, h: Math.max.apply(null, cells.map(function (c) { return c.h; })) };
    });
    var H = HH + rows.reduce(function (a, r) { return a + r.h; }, 0) + 4;
    var cols = [
      { t: '3 萬字以下', s: '短篇・一口氣讀完', n: 1 },
      { t: '10 萬字以下', s: '單本・週末完食', n: 2 },
      { t: '30 萬字以下', s: '中篇・三部曲份量', n: 3 },
      { t: '50 萬字以上', s: '長篇・大河系列', n: 4 }
    ];
    var orientColor = { 'BG': '#c0773f', 'BL': '#4a6f9e', 'GL': '#b05285' };
    var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="依 3 萬字以下至 50 萬字以上及性向分類的入坑路線圖" font-family="Noto Sans TC, sans-serif">'];
    out.push('<defs><pattern id="paper" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="currentColor" opacity=".06"/></pattern>' +
      '<marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor" opacity=".45"/></marker></defs>');
    out.push('<rect width="' + W + '" height="' + H + '" fill="url(#paper)" style="color:var(--ink)"/>');
    out.push('<line x1="' + (LW + 10) + '" y1="58" x2="' + (W - 10) + '" y2="58" stroke="currentColor" style="color:var(--ink-soft)" stroke-width="1.2" marker-end="url(#arr)" opacity=".7"/>');
    cols.forEach(function (c, i) {
      var cx = LW + CW * i + CW / 2;
      out.push(stackGlyph(cx - 72, 12, c.n));
      out.push('<text x="' + (cx + 6) + '" y="26" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)" font-family="Noto Serif TC, serif">' + esc(c.t) + '</text>');
      out.push('<text x="' + cx + '" y="46" text-anchor="middle" font-size="11.5" fill="var(--ink-soft)">' + esc(c.s) + '</text>');
    });
    var y = HH;
    rows.forEach(function (r, ri) {
      var oc = orientColor[r.o] || '#6b5b4b';
      out.push('<rect x="0" y="' + y + '" width="' + W + '" height="' + r.h + '" fill="' + (ri % 2 ? 'transparent' : 'var(--surface-alt)') + '" opacity=".55"/>');
      out.push('<rect x="10" y="' + (y + r.h / 2 - 15) + '" width="' + (LW - 20) + '" height="30" rx="15" fill="' + oc + '"/>');
      out.push('<text x="' + (10 + (LW - 20) / 2) + '" y="' + (y + r.h / 2 + 4.5) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">' + esc(r.label) + '</text>');
      r.cells.forEach(function (c, ci) {
        var x0 = LW + CW * ci;
        out.push('<line x1="' + x0 + '" y1="' + y + '" x2="' + x0 + '" y2="' + (y + r.h) + '" stroke="var(--border)" stroke-dasharray="3 4"/>');
        if (!c.items.length) {
          out.push('<text x="' + (x0 + CW / 2) + '" y="' + (y + r.h / 2 + 4) + '" text-anchor="middle" font-size="12" fill="var(--ink-soft)" opacity=".6">—</text>');
        }
        c.items.forEach(function (it) {
          var bx = x0 + it.x, by = y + it.y;
          var href = (hasDrawer ? '#b=' : (SHELF_URL + '#b=')) + encodeURIComponent(it.b.id);
          out.push('<a href="' + esc(href) + '" data-book="' + esc(it.b.id) + '"><title>' + esc(it.b.series.title + '｜' + it.b.title + '｜' + S.wordLabel(it.b.words)) + '</title>' +
            '<rect class="chipbg" x="' + bx + '" y="' + by + '" width="' + it.w + '" height="' + CH + '" rx="6" fill="' + esc(it.b.series.color) + '"' + (it.b.isMain ? ' stroke="#e9cf96" stroke-width="2"' : '') + '/>' +
            '<text x="' + (bx + it.w / 2) + '" y="' + (by + 17.5) + '" text-anchor="middle" font-size="' + FS + '" fill="#fbf6ec" font-weight="' + (it.b.isMain ? 700 : 500) + '">' + esc(it.label) + '</text></a>');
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
    }).join('') + '<span>★＝本傳（主線）</span><span>其餘＝推薦外傳／後傳</span>';
  }

  /* ---------- 小說創作館 4 子分頁切換 ---------- */
  var switchHubTabRef = null;

  function initHubTabs() {
    var tabBar = document.querySelector('.hub-tabs');
    if (!tabBar) return;
    var tabs = Array.prototype.slice.call(tabBar.querySelectorAll('.hub-tab[data-hub-tab]'));
    var panels = {};
    ['books', 'relations', 'gallery', 'music'].forEach(function (t) {
      panels[t] = document.getElementById('panel-' + t);
    });

    function switchTab(name, relSeries, scrollToBar) {
      if (!panels[name]) name = 'books';
      tabs.forEach(function (btn) {
        btn.setAttribute('aria-selected', btn.getAttribute('data-hub-tab') === name ? 'true' : 'false');
      });
      Object.keys(panels).forEach(function (k) {
        if (panels[k]) panels[k].hidden = (k !== name);
      });
      if (name === 'relations' && window.RelationsKit) {
        if (relSeries) window.RelationsKit.loadSeries(relSeries);
        else window.RelationsKit.redraw();
      }
      if (name === 'gallery' && window.GalleryKit && typeof window.GalleryKit.refreshLightbox === 'function') {
        window.GalleryKit.refreshLightbox();
      }
      var params = new URLSearchParams(window.location.search);
      if (name === 'books') {
        params.delete('tab');
        params.delete('series');
      } else {
        params.set('tab', name);
        if (name === 'relations' && relSeries) params.set('series', relSeries);
        else if (name !== 'relations') params.delete('series');
      }
      var qs = params.toString();
      var newUrl = window.location.pathname + (qs ? '?' + qs : '') + (name === 'books' ? window.location.hash : '');
      try { history.replaceState(null, '', newUrl); } catch (e) {}
      if (scrollToBar) tabBar.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    tabBar.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('.hub-tab[data-hub-tab]');
      if (btn) switchTab(btn.getAttribute('data-hub-tab'));
    });

    switchHubTabRef = switchTab;

    var q = new URLSearchParams(window.location.search);
    var initTab = q.get('tab');
    var initSeries = q.get('series');
    var hash = window.location.hash || '';
    if (!initTab && (hash.indexOf('#s=') === 0 || hash.indexOf('#b=') === 0)) {
      initTab = 'books';
    }
    if (initTab && panels[initTab]) {
      switchTab(initTab, initSeries);
    }
  }

  /* ---------- 共用書本詳情抽屜 ---------- */
  function initDetailDrawer(series, isHome) {
    var detail = document.getElementById('detail');
    var panelBody = document.getElementById('detail-body');
    if (!detail || !panelBody) return;

    var byId = {};
    series.forEach(function (s) { s.books.forEach(function (b) { byId[b.id] = b; }); });
    var baseTitle = document.title;
    var openedInPage = false;

    function linkBtn(url, label, offLabel, primary) {
      if (url) return '<a class="' + (primary ? 'btn-primary' : 'btn-outline') + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ' ↗</a>';
      return '<span class="btn-disabled" aria-disabled="true" title="尚未上架">' + esc(offLabel) + '</span>';
    }

    function renderDetail(b) {
      var s = b.series, idx = s.books.indexOf(b);
      var prev = s.books[idx - 1], next = s.books[idx + 1];
      var logoSrc = s.logo ? (GALLERY_DIR + 'logos/' + s.logo) : '';
      var detailCoverFile = b.cover || (b.isMain ? s.cover : '');
      var detailCoverTitle = b.cover ? shortTitle(b.title) : s.title;
      var impFile = b.cover ? '' : (b.impression || s.impression || '');
      var impSrc = impFile ? (GALLERY_DIR + impFile) : '';
      var impCaptionTitle = b.impression
        ? ('《' + shortTitle(b.title) + '》子系列印象視覺圖（點擊開大圖 ↗）')
        : ('《' + s.title + '》系列印象視覺圖（點擊開大圖 ↗）');

      var shown = buildShownSet(b.genres, b.orients, s.reader);
      var visibleGenres = b.genres.filter(function (g) {
        if (g === 'R18') return false;
        if (g === '戀愛' && b.orients.indexOf('BG') >= 0) return false;
        return true;
      });
      var uniqTags = b.tags.filter(function (t) {
        if (b.groupKey && t === b.groupKey) return false;
        if (isRedundantTag(t, shown)) return false;
        shown[t] = true;
        return true;
      });

      var groupPeers = b.groupKey
        ? s.books.filter(function (x) { return x.id !== b.id && x.groupKey === b.groupKey; })
        : [];
      var groupBoxHtml = b.groupKey
        ? '<div class="detail-group-box">' +
            '<div class="detail-group-head">' +
              '<strong>角色與故事組別：#' + esc(b.groupKey) + '</strong>' +
              (b.groupLabel ? '<span>（' + esc(b.groupLabel) + '）</span>' : '') +
            '</div>' +
            (groupPeers.length
              ? '<div class="detail-group-links">' +
                  '<span class="detail-group-sub">同角色組系列作，點擊直接前往：</span>' +
                  groupPeers.map(function (p) {
                    var pTitle = String(p.title).replace(/^[^｜]*｜/, '').trim();
                    var pCode = p.volNo
                      ? (/^(本傳|前傳|外傳|後傳|番外|特典)/.test(p.volNo) ? p.volNo : (p.kind + ' ' + p.volNo))
                      : p.kind;
                    return '<button class="group-link-card" type="button" data-book="' + esc(p.id) + '">' +
                      '<span class="glc-k">' + esc(pCode) + '</span>' +
                      '<strong>' + esc(pTitle) + '</strong>' +
                      '<span class="glc-meta">' + (p.planned ? '規劃中' : S.wordLabel(p.words)) + ' · 前往 →</span>' +
                    '</button>';
                  }).join('') +
                '</div>'
              : '') +
          '</div>'
        : '';

      var storiesHtml = (b.stories && b.stories.length)
        ? '<div class="detail-stories">' +
            '<h4>本子系列收錄短篇（共 ' + b.stories.length + ' 篇）</h4>' +
            '<ul>' + b.stories.map(function (st, si) {
              var no = si < 9 ? ('0' + (si + 1)) : String(si + 1);
              return '<li><span class="ds-no">' + no + '</span><span>' + esc(st) + '</span></li>';
            }).join('') + '</ul>' +
          '</div>'
        : '';

      var relAction = isHome
        ? '<a class="btn-outline" href="' + esc(SHELF_URL + '?tab=relations&series=' + s.id) + '">人物關係圖 →</a>'
        : '<button class="btn-outline" type="button" data-open-rel="' + esc(s.id) + '">人物關係圖 →</button>';
      /* 本傳總覽詳情：前往該系列完整書架（分冊依序陳列處） */
      var seriesShelfAction = !b.isMain ? ''
        : isHome
          ? '<a class="btn-outline" href="' + esc(SHELF_URL + '#s=' + s.id) + '">前往《' + esc(s.title) + '》完整書架 →</a>'
          : '<button class="btn-outline" type="button" data-goto-series="' + esc(s.id) + '">前往《' + esc(s.title) + '》完整書架 →</button>';

      panelBody.innerHTML =
        (logoSrc ? '<div class="detail-logo-box"><img src="' + esc(logoSrc) + '" alt="' + esc(s.title + ' ' + s.english) + ' 系列印象 LOGO"></div>' : '') +
        (s.commission ? '<div class="commission-note" style="margin-bottom:1.1rem"><strong>委託作品</strong>｜' + esc(s.commission) + '</div>' : '') +
        '<div class="detail-hero">' +
          '<div class="cover' + (b.cover ? ' has-subcover' : '') + '">' + (detailCoverFile ? '<img src="' + esc(COVER_DIR + detailCoverFile) + '" alt="' + esc(detailCoverTitle) + ' 精裝書封">' : spineHtml(b, '', true).replace(/<button/, '<div').replace(/<\/button>$/, '</div>')) + '</div>' +
          '<div><div class="series-line">' + esc(s.title) + '・' + esc(s.english) + '</div>' +
          '<h2>' + esc(b.title) + '</h2>' +
          '<div class="chips">' +
            visibleGenres.map(function (g) { return '<span class="chip genre">' + esc(g) + '</span>'; }).join('') +
            (s.reader ? '<span class="chip reader">' + esc(s.reader) + '</span>' : '') +
            orientChips(b) +
            (b.r18 ? '<span class="chip r18">🔞 R18</span>' : '') +
            (b.planned ? '<span class="chip planned">規劃中・預計撰寫</span>' : '') +
            (b.recommended ? '<span class="chip solo">推薦</span>' : '<span class="chip">系列延展篇</span>') +
            (b.groupKey ? '<span class="chip group-chip">#' + esc(b.groupKey) + (b.groupLabel ? '（' + esc(b.groupLabel) + '）' : '') + '</span>' : '') +
            uniqTags.map(function (t) { return '<span class="chip">#' + esc(t) + '</span>'; }).join('') +
          '</div>' +
          '<div class="detail-facts">' +
            '<div><small>類型</small><b>' + esc(b.kind) + '</b></div>' +
            '<div><small>篇幅</small><b>' + esc(b.planned && !b.words ? '預計撰寫' : S.wordLabel(b.words)) + '</b></div>' +
            '<div><small>字數分類</small><b>' + esc(b.bucket ? b.bucket.label : '規劃中') + '</b></div>' +
            '<div><small>系列狀態</small><b style="font-size:.85rem">' + esc(s.status) + '</b></div>' +
          '</div></div>' +
        '</div>' +
        (b.isMain && s.hook ? '<p class="detail-text" style="font-family:var(--font-serif);font-size:1.08rem;color:var(--accent)">' + esc(s.hook) + '</p>' : '') +
        '<div class="detail-text">' + S.block(b.body) + '</div>' +
        (impSrc ? '<figure class="detail-impression"><a href="' + esc(impSrc) + '" target="_blank" rel="noopener noreferrer" title="點擊開啟原尺寸印象圖"><img src="' + esc(impSrc) + '" alt="' + esc(shortTitle(b.title)) + ' 印象視覺圖"></a><figcaption><span>' + esc(impCaptionTitle) + '</span><span>' + esc(s.english) + '</span></figcaption></figure>' : '') +
        groupBoxHtml +
        storiesHtml +
        '<div class="detail-actions">' +
          linkBtn(b.penana, 'Penana 閱讀', 'Penana｜尚未上架', true) +
          linkBtn(b.ebook, 'Readmoo 電子書', '電子書｜尚未上架', false) +
          seriesShelfAction +
          relAction +
        '</div>' +
        '<div class="detail-related"><h3>同系列書架</h3>' +
          '<div class="mini-shelf">' + s.books.map(function (x) {
            return x.isMain ? faceHtml(x, null, x === b ? 'current' : '') : spineHtml(x, x === b ? 'current' : '', false);
          }).join('') + '</div><div class="shelf-plank"></div>' +
          '<div class="detail-nav">' +
            (prev ? '<button class="btn-outline" type="button" data-book="' + esc(prev.id) + '">← ' + esc(shortTitle(prev.title)) + '</button>' : '<span></span>') +
            (next ? '<button class="btn-outline" type="button" data-book="' + esc(next.id) + '">' + esc(shortTitle(next.title)) + ' →</button>' : '<span></span>') +
          '</div></div>';

      document.getElementById('detail-title').textContent = shortTitle(b.title);
      document.title = shortTitle(b.title) + '｜森千琉｜創作與數位基地';
      detail.classList.add('open');
      document.body.style.overflow = 'hidden';
      detail.querySelector('.detail-panel').scrollTop = 0;
    }

    function closeDetail() {
      detail.classList.remove('open');
      document.body.style.overflow = '';
      document.title = baseTitle;
    }

    function route() {
      var h = location.hash.replace(/^#/, '');
      var m = h.match(/^b=(.+)$/);
      if (m && byId[decodeURIComponent(m[1])]) {
        if (switchHubTabRef) switchHubTabRef('books');
        renderDetail(byId[decodeURIComponent(m[1])]);
        return;
      }
      closeDetail();
      var sm = h.match(/^s=(.+)$/);
      if (sm) {
        if (switchHubTabRef) switchHubTabRef('books');
        if (typeof window.__selectShowcaseSeries === 'function') window.__selectShowcaseSeries(sm[1]);
        var el = document.getElementById('s-' + sm[1]);
        if (el) setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40);
      }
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
      var gotoBtn = e.target.closest && e.target.closest('[data-goto-series]');
      if (gotoBtn) {
        e.preventDefault();
        /* 切換至系列專區 hash：route() 會關閉抽屜、選取系列並捲動至完整書架 */
        location.hash = 's=' + encodeURIComponent(gotoBtn.getAttribute('data-goto-series'));
        return;
      }
      var relBtn = e.target.closest && e.target.closest('[data-open-rel]');
      if (relBtn) {
        e.preventDefault();
        closeToShelf();
        if (switchHubTabRef) switchHubTabRef('relations', relBtn.getAttribute('data-open-rel'), true);
        return;
      }
      var hubBtn = e.target.closest && e.target.closest('[data-open-hub-tab]');
      if (hubBtn) {
        e.preventDefault();
        closeToShelf();
        if (switchHubTabRef) switchHubTabRef(hubBtn.getAttribute('data-open-hub-tab'), null, true);
        return;
      }
      var bk = e.target.closest && e.target.closest('[data-book]');
      if (bk) {
        if (bk.tagName === 'A') {
          var href = bk.getAttribute('href') || '';
          if (href.indexOf('#b=') !== 0) return;
        }
        e.preventDefault();
        e.stopPropagation();
        open(bk.getAttribute('data-book'));
        return;
      }
      if (e.target.closest && e.target.closest('[data-close-back]')) { e.preventDefault(); back(); return; }
      if (e.target.closest && (e.target.closest('[data-close-shelf]') || e.target.closest('[data-close]'))) { e.preventDefault(); closeToShelf(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && detail.classList.contains('open')) closeToShelf(); });
    window.addEventListener('hashchange', route);
    route();
  }

  /* ---------- 個人網站首頁分館預覽 ---------- */
  function renderHome(series) {
    var miniCovers = document.getElementById('home-novel-covers');
    if (miniCovers) {
      miniCovers.innerHTML = series.map(function (s) {
        return '<a class="pavilion-cover" href="' + esc(SHELF_URL + '#s=' + s.id) + '" title="' + esc(s.title + '（' + s.english + '）') + '">' +
          '<img src="' + esc(COVER_DIR + s.cover) + '" alt="' + esc(s.title) + ' 書封" loading="lazy">' +
        '</a>';
      }).join('');
    }
  }

  /* ---------- 小說創作館（書架×世界觀 + 人物關係圖 + 畫廊 + 音樂） ---------- */
  function renderWorldSection(s, worldsById) {
    if (s.id === 'bride') return '';
    var w = worldsById[s.id];
    var mapCfg = (window.PORTAL_DATA && window.PORTAL_DATA.maps) ? window.PORTAL_DATA.maps[s.id] : null;
    var places = (mapCfg && Array.isArray(mapCfg.places)) ? mapCfg.places : [];
    if (!w && !places.length) return '';

    var mapsHtml = places.length
      ? '<div class="shelf-maps-grid" data-pswp-group="' + esc(s.id) + '">' + places.map(function (p) {
          var imgUrl = resolveAtlasImg(p.image);
          return '<a class="shelf-map-card pswp-shelf-map" ' +
            'href="' + esc(imgUrl) + '" ' +
            'data-pswp-width="' + (p.width || 1600) + '" ' +
            'data-pswp-height="' + (p.height || 1000) + '" ' +
            'data-pswp-caption="' + esc(p.name + '｜' + p.region + ' — ' + p.mood) + '" ' +
            'title="點擊開啟燈箱縮放：' + esc(p.name) + '">' +
            '<img src="' + esc(imgUrl) + '" alt="' + esc(p.name) + '" loading="lazy">' +
            '<span>' + esc(p.name) + '</span>' +
            '<small>' + esc(p.region) + '</small>' +
            '</a>';
        }).join('') + '</div>'
      : '';

    return '<section class="shelf-world" aria-label="' + esc(s.title) + '世界觀與地點輿圖">' +
      '<div class="shelf-world-head">' +
        '<div>' +
          '<h3>' + esc(w ? w.title : (s.title + '｜世界觀與地點')) + '</h3>' +
          (w ? '<div class="chips" style="margin-top:.35rem">' +
            (w.mood ? '<span class="chip genre">氛圍：' + esc(w.mood) + '</span>' : '') +
            (w.fit ? '<span class="chip">適合：' + esc(w.fit) + '</span>' : '') +
          '</div>' : '') +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:.45rem">' +
          '<button class="btn-outline" style="height:30px;font-size:.8rem" type="button" data-open-rel="' + esc(s.id) + '">人物關係圖 →</button>' +
          '<button class="btn-outline" style="height:30px;font-size:.8rem" type="button" data-open-hub-tab="gallery">視覺畫廊 →</button>' +
          '<button class="btn-outline" style="height:30px;font-size:.8rem" type="button" data-open-hub-tab="music">原創原聲帶 →</button>' +
        '</div>' +
      '</div>' +
      (w ? '<div class="shelf-world-body">' + w.html + '</div>' : '') +
      mapsHtml +
    '</section>';
  }

  function initWorldLightboxes() {
    if (typeof window.PhotoSwipeLightbox === 'undefined' || typeof window.PhotoSwipe === 'undefined') return;
    document.querySelectorAll('.shelf-maps-grid[data-pswp-group]').forEach(function (grid) {
      var sid = grid.getAttribute('data-pswp-group');
      var lb = new window.PhotoSwipeLightbox({
        gallery: '.shelf-maps-grid[data-pswp-group="' + sid + '"]',
        children: 'a.pswp-shelf-map',
        pswpModule: function () { return Promise.resolve(window.PhotoSwipe); },
        initialZoomLevel: 'fit',
        secondaryZoomLevel: 2,
        maxZoomLevel: 3,
        loop: true,
        bgOpacity: 0.92
      });
      lb.init();
    });
  }

  function renderShelf(series, worldsById) {
    /* 6 大系列精裝 SVG 書封展示 + 下方互動簡介卡 */
    var svgGrid = document.getElementById('series-svg-grid');
    var introStage = document.getElementById('series-intro-stage');
    var seriesById = {};
    series.forEach(function (s) { seriesById[s.id] = s; });

    /* Phase 4 五合一頁籤內容：系列／WIKI／畫廊／電子書 */
    /* 2026-12-10 動線簡化：系列頁籤不再重複舞台簡介，本傳構成濃縮成一列小字，
       完整本傳簡介（含分部結構）點本傳書封進詳情抽屜看。 */
    function stageStructureLineHtml(s) {
      if (!s.main || !s.main.body) return '';
      var parts = [];
      String(s.main.body).split('\n').forEach(function (line) {
        var m = line.trim().match(/^- \*\*(.+?)\*\*/);
        if (m) parts.push(m[1].trim());
      });
      if (!parts.length) return '';
      return '<p class="stage-structure-line">本傳構成：' + esc(parts.join('・')) +
        '<span>（點本傳書封開啟詳情）</span></p>';
    }

    function stageSeriesPanelHtml(s) {
      var rest = s.books.filter(function (b) { return !b.isMain; });
      return '<div class="stage-bookshelf">' +
          '<h4>《' + esc(s.title) + '》完整書架</h4>' +
          stageStructureLineHtml(s) +
          '<div class="shelf stage-shelf">' + (s.main ? faceHtml(s.main) : '') +
            rest.map(function (b) { return spineHtml(b); }).join('') +
          '</div><div class="shelf-plank"></div>' +
          '<p class="stage-panel-note">點本傳書封或任一書背可抽出詳情；分層書單與世界觀地點圖見下方<a href="#s-' + esc(s.id) + '">《' + esc(s.title) + '》專區 ↓</a>。</p>' +
        '</div>';
    }

    function stageWikiPanelHtml(s) {
      if (s.id === 'bride') {
        return '<div class="stage-wiki-private">' +
          '<p class="stage-wiki-private-title">原作所有，不公開世界觀設定</p>' +
          '<p>《費南伊連的新娘》為長篇委託作品，大綱與世界觀設定屬原作所有，由森千琉負責小說撰寫；依約本站不公開其世界觀、地圖與人物設定。</p>' +
        '</div>';
      }
      var mapPage = ATLAS_MAP_PAGES[s.id];
      var hasRel = !!(window.PORTAL_DATA && window.PORTAL_DATA.relations && window.PORTAL_DATA.relations[s.id]);
      var ostList = (window.PORTAL_DATA && Array.isArray(window.PORTAL_DATA.ost))
        ? window.PORTAL_DATA.ost.filter(function (o) { return o.series && o.series.indexOf(s.title) === 0; })
        : [];
      var cards = '';
      if (s.id === 'bluemoon') {
        cards += '<a class="stage-wiki-card" href="' + esc(root + 'wiki/bluemoon/') + '">' +
          '<span class="stage-wiki-card-k">系列 WIKI</span>' +
          '<strong>藍月傳說 WIKI →</strong>' +
          '<span>五界世界觀、無劇透人物卡與趣味數值、閱讀順序</span></a>';
      }
      if (mapPage) {
        cards += '<a class="stage-wiki-card" href="' + esc(ATLAS_MAP_BASE + mapPage) + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="stage-wiki-card-k">世界地圖</span>' +
          '<strong>《' + esc(s.title) + '》旅途地圖 ↗</strong>' +
          '<span>主角旅程路線、節點與地點卡（世界地圖站）</span></a>';
      }
      if (hasRel) {
        cards += '<button class="stage-wiki-card" type="button" data-open-rel="' + esc(s.id) + '">' +
          '<span class="stage-wiki-card-k">人物關係圖</span>' +
          '<strong>S0 無劇透人物關係圖 →</strong>' +
          '<span>依勢力分區的角色關係與檔案卡</span></button>';
      }
      if (ostList.length) {
        cards += '<div class="stage-wiki-card stage-wiki-music">' +
          '<span class="stage-wiki-card-k">印象音樂</span>' +
          ostList.map(function (o) {
            var firstLink = (o.links && o.links[0]) ? o.links[0] : null;
            return '<span class="stage-ost-row"><strong>' + esc(o.title) + '</strong>' +
              (firstLink ? '<a href="' + esc(firstLink.url) + '" target="_blank" rel="noopener noreferrer">' + esc(firstLink.label) + '</a>' : '') +
            '</span>';
          }).join('') +
          '<button class="stage-ost-more" type="button" data-open-hub-tab="music">前往原創原聲帶分館 →</button>' +
        '</div>';
      } else {
        cards += '<div class="stage-wiki-card is-soon">' +
          '<span class="stage-wiki-card-k">印象音樂</span>' +
          '<strong>建置中</strong><span>印象音樂整理中，敬請期待。</span></div>';
      }
      return '<div class="stage-wiki-grid">' + cards + '</div>' +
        (s.id === 'bluemoon'
          ? '<p class="stage-panel-note">藍月 WIKI 已上線（世界觀條目、人物卡與數值卡）；人物代表圖整理中，之後陸續換上。</p>'
          : '<p class="stage-panel-note">系列 WIKI 本體（世界觀條目、人物設定與數值卡）建置中；先由上方世界地圖、人物關係圖與印象音樂入口逛逛。</p>');
    }

    function stageGalleryPanelHtml(s) {
      return '<div class="stage-gallery-box">' +
        '<p>《' + esc(s.title) + '》的書封、系列 LOGO、宣傳彩繪與世界印象圖，收錄於視覺畫廊（委託作不展示世界觀圖版）。</p>' +
        '<div class="stage-panel-actions">' +
          '<button class="btn-primary" type="button" data-open-hub-tab="gallery">前往視覺畫廊 →</button>' +
          '<a class="btn-outline" href="' + esc(root + 'gallery/') + '">美術館與音樂廳 ↗</a>' +
        '</div>' +
      '</div>';
    }

    function stageEbookPanelHtml(s) {
      var ebooks = s.books.filter(function (b) { return b.ebook; });
      if (!ebooks.length) {
        return '<div class="stage-ebook-soon">' +
          '<p class="stage-ebook-soon-title">電子書籌備中</p>' +
          '<p>《' + esc(s.title) + '》電子書尚在籌備，上架後將於此列出各冊連結。' +
          (S.LINKS && S.LINKS.readmoo
            ? '可先逛 <a href="' + esc(S.LINKS.readmoo) + '" target="_blank" rel="noopener noreferrer">Readmoo 出版社頁 ↗</a>。'
            : '') +
          '</p></div>';
      }
      return '<ul class="stage-ebook-list">' + ebooks.map(function (b) {
        return '<li><span>' + esc(b.title) + '</span>' +
          '<a class="btn-outline" href="' + esc(b.ebook) + '" target="_blank" rel="noopener noreferrer">Readmoo 電子書 ↗</a></li>';
      }).join('') + '</ul>';
    }

    /* Phase 7：簡介舞台右側 WIKI 入口卡（藍月連 WIKI 頁；其他系列建置中；新娘不公開） */
    function stageWikiEntryHtml(s, logoSrc, tn) {
      var logo = logoSrc
        ? '<img class="stage-wiki-entry-logo" src="' + esc(logoSrc) + '" alt="' + esc(s.title) + '系列印象 LOGO" loading="lazy">'
        : '';
      if (s.id === 'bride') {
        return '<aside class="stage-wiki-entry is-private" aria-label="世界觀公開說明">' + logo +
          '<strong class="stage-wiki-entry-title">原作所有，不公開世界觀設定</strong>' +
          '<span class="stage-wiki-entry-desc">長篇委託作品，依約不公開世界觀、地圖與人物設定。</span>' +
        '</aside>';
      }
      if (s.id === 'bluemoon') {
        return '<a class="stage-wiki-entry" href="' + esc(root + 'wiki/bluemoon/') + '" aria-label="進入藍月傳說 WIKI">' + logo +
          '<strong class="stage-wiki-entry-title">藍月 WIKI</strong>' +
          '<span class="stage-wiki-entry-desc">五界世界觀、無劇透人物卡與趣味數值、閱讀順序。</span>' +
          '<span class="stage-wiki-entry-btn">進入 WIKI →</span>' +
        '</a>';
      }
      return '<aside class="stage-wiki-entry is-soon" aria-label="' + esc(tn) + ' WIKI 建置中">' + logo +
        '<strong class="stage-wiki-entry-title">' + esc(tn) + ' WIKI</strong>' +
        '<span class="stage-wiki-entry-desc">世界觀條目、人物設定與數值卡整理中。</span>' +
        '<span class="stage-wiki-entry-btn is-soon">WIKI 建置中</span>' +
      '</aside>';
    }

    function selectSeries(sid, opts) {
      var s = seriesById[sid] || series[0];
      if (!s || !svgGrid || !introStage) return;
      svgGrid.querySelectorAll('.series-svg-card').forEach(function (btn) {
        var active = btn.getAttribute('data-select-series') === s.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.setAttribute('tabindex', active ? '0' : '-1');
      });

      var logoSrc = s.logo ? (GALLERY_DIR + 'logos/' + s.logo) : '';
      var tn = TREE_NAME[s.id] || s.title;
      introStage.style.setProperty('--stage-accent', s.color);
      introStage.setAttribute('aria-labelledby', 'stage-title-' + s.id);
      introStage.innerHTML =
        (logoSrc ? '<img class="stage-watermark" src="' + esc(logoSrc) + '" alt="" aria-hidden="true" loading="lazy">' : '') +
        '<div class="stage-inner">' +
        '<div class="stage-top">' +
        '<div class="stage-top-main">' +
        '<div class="stage-head">' +
          '<div>' +
            '<span class="stage-en">' + esc(s.english) + '</span>' +
            '<div class="stage-title-row">' +
              '<h3 id="stage-title-' + esc(s.id) + '">' + esc(s.title) + '</h3>' +
              mainTagsHtml(s) +
              '<span class="stage-status">' + esc(s.status) + '・' + esc(S.wordLabel(s.total)) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        (s.commission ? '<div class="commission-note"><strong>委託作品</strong>｜' + esc(s.commission) + '（大綱與世界觀設定屬原作所有，由森千琉負責小說撰寫）</div>' : '') +
        (s.hook ? '<p class="stage-hook">「' + esc(s.hook) + '」</p>' : '') +
        '<p class="stage-desc">' + S.inline(s.body.split('\n')[0] || '') + '</p>' +
        '<div class="chips" style="margin-top:.7rem">' +
          seriesAttrChips(s) +
          '<span class="chip">' + esc(S.wordLabel(s.total)) + '</span>' +
        '</div>' +
        '</div>' +
        stageWikiEntryHtml(s, logoSrc, tn) +
        '</div>' +
        '<div class="stage-tabs" role="tablist" aria-label="《' + esc(s.title) + '》五合一頁籤">' +
          '<button class="stage-tab" type="button" role="tab" data-stage-tab="series" aria-selected="true">' + esc(tn) + '系列</button>' +
          '<button class="stage-tab" type="button" role="tab" data-stage-tab="wiki" aria-selected="false">' + esc(tn) + ' WIKI</button>' +
          '<button class="stage-tab" type="button" role="tab" data-stage-tab="gallery" aria-selected="false">畫廊</button>' +
          '<button class="stage-tab" type="button" role="tab" data-stage-tab="ebook" aria-selected="false">電子書</button>' +
        '</div>' +
        '<div class="stage-panel" data-stage-panel="series" role="tabpanel">' + stageSeriesPanelHtml(s) + '</div>' +
        '<div class="stage-panel" data-stage-panel="wiki" role="tabpanel" hidden>' + stageWikiPanelHtml(s) + '</div>' +
        '<div class="stage-panel" data-stage-panel="gallery" role="tabpanel" hidden>' + stageGalleryPanelHtml(s) + '</div>' +
        '<div class="stage-panel" data-stage-panel="ebook" role="tabpanel" hidden>' + stageEbookPanelHtml(s) + '</div>' +
        '</div>';

      introStage.classList.remove('stage-in');
      void introStage.offsetWidth;
      introStage.classList.add('stage-in');
      if (opts && opts.scroll) {
        introStage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    window.__selectShowcaseSeries = selectSeries;

    if (svgGrid && introStage) {
      svgGrid.innerHTML = series.map(function (s, idx) {
        var idxNo = idx < 9 ? '0' + (idx + 1) : String(idx + 1);
        return '<button class="series-svg-card" type="button" role="tab" ' +
          'data-select-series="' + esc(s.id) + '" aria-selected="false" tabindex="-1" ' +
          'style="--card-c:' + esc(s.color) + '">' +
          '<div class="sv-cover-wrap">' +
            '<img src="' + esc(COVER_DIR + s.cover) + '" alt="' + esc(s.title) + ' 精裝 SVG 書封">' +
            (s.commission ? '<span class="sv-badge">委託</span>' : '') +
          '</div>' +
          '<div class="sv-meta">' +
            '<span class="sv-idx">' + idxNo + '</span>' +
            '<span class="sv-title">' + esc(s.title) + '</span>' +
            mainTagsHtml(s, 'main-tags-card') +
            '<span class="sv-words">' + esc(S.wordLabel(s.total)) + '</span>' +
          '</div>' +
        '</button>';
      }).join('');

      svgGrid.addEventListener('click', function (e) {
        var card = e.target.closest && e.target.closest('.series-svg-card[data-select-series]');
        if (card) selectSeries(card.getAttribute('data-select-series'), { scroll: true });
      });

      /* 五合一頁籤切換（事件委派，簡介卡重繪後仍有效） */
      introStage.addEventListener('click', function (e) {
        var tab = e.target.closest && e.target.closest('.stage-tab[data-stage-tab]');
        if (!tab) return;
        var name = tab.getAttribute('data-stage-tab');
        introStage.querySelectorAll('.stage-tab[data-stage-tab]').forEach(function (btn) {
          btn.setAttribute('aria-selected', btn === tab ? 'true' : 'false');
        });
        introStage.querySelectorAll('.stage-panel[data-stage-panel]').forEach(function (panel) {
          var show = panel.getAttribute('data-stage-panel') === name;
          panel.hidden = !show;
          if (show) {
            panel.classList.remove('stage-panel-in');
            void panel.offsetWidth;
            panel.classList.add('stage-panel-in');
          }
        });
      });

      svgGrid.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var cards = Array.prototype.slice.call(svgGrid.querySelectorAll('.series-svg-card'));
        var cur = document.activeElement && document.activeElement.closest('.series-svg-card');
        var i = cards.indexOf(cur);
        if (i < 0) return;
        e.preventDefault();
        var next = cards[(i + (e.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length];
        if (next) {
          next.focus();
          selectSeries(next.getAttribute('data-select-series'));
        }
      });

      var hashMatch = (location.hash || '').match(/^#s=(.+)$/);
      var initialSid = (hashMatch && seriesById[hashMatch[1]]) ? hashMatch[1] : (series[0] ? series[0].id : '');
      selectSeries(initialSid);
    }

    /* 創作版圖與入坑路線 SVG */
    var rw = document.getElementById('route-svg');
    if (rw) rw.innerHTML = routeSvg(series);
    var lg = document.getElementById('route-legend');
    if (lg) lg.innerHTML = legendHtml(series);

    /* 分類書擋書架（2026-12-10 改版：本傳入口區＋篇幅三區，委託獨立，推薦改徽章） */
    var picksRow = document.getElementById('shelf-picks');
    if (picksRow) {
      /* 分類規則：委託系列書目只進委託區；本傳總覽進「本傳・從這裡開始」入口區；
         本傳分冊／本傳階段折疊進本傳總覽，不在分類書架單獨陳列（分冊依序收在各系列完整書架，
         避免讀者跳冊閱讀）；其餘獨立作（前傳／外傳／後傳／番外／特典）依字數（萬字）
         分長篇 ≥10／中篇 3–10／短篇 <3。字數缺漏（皆為規劃中）沿用既有歸類：
         藍月後傳（中位數約 3.8 萬）→ 中篇；南都前傳／外傳／後傳（既有外傳約 0.6–1.6 萬）→ 短篇；
         其餘前傳／外傳／番外／特典 → 短篇。 */
      function classifyBook(b) {
        if (b.series.commission) return 'commission';
        if (b.kind === '本傳分冊' || b.kind === '本傳階段') return null;
        if (b.kind === '本傳') return 'main';
        if (b.words >= 10) return 'long';
        if (b.words >= 3) return 'medium';
        if (b.words > 0) return 'short';
        if (b.kind === '後傳' && b.series.id !== 'nandu') return 'medium';
        return 'short';
      }

      var zoneBooks = { main: [], long: [], medium: [], short: [], commission: [] };
      series.forEach(function (s) {
        s.books.forEach(function (b) {
          var zone = classifyBook(b);
          if (zone) zoneBooks[zone].push(b);
        });
      });

      function bookendHtml(label, side) {
        return '<div class="bookend bookend-' + side + '" aria-hidden="true">' +
          '<span class="bookend-plate">' + esc(label) + '</span>' +
          '<span class="bookend-foot"></span>' +
        '</div>';
      }
      function zoneHtml(zone) {
        return '<section class="bookend-zone" data-bookend-zone="' + esc(zone.id) + '" style="--zone-accent:' + esc(zone.accent) + '">' +
          '<div class="bookend-zone-head">' +
            '<span class="bookend-zone-label">' + esc(zone.label) + '</span>' +
            '<div><h3>' + esc(zone.title) + '</h3><p>' + esc(zone.desc) + '</p></div>' +
          '</div>' +
          '<div class="shelf bookend-shelf">' +
            bookendHtml(zone.label, 'left') +
            '<div class="bookend-books">' + zone.body + '</div>' +
            bookendHtml(zone.label, 'right') +
          '</div>' +
          '<div class="shelf-plank"></div>' +
        '</section>';
      }
      function commissionCardHtml() {
        var items = [
          ['〈加冕〉', '2021', ''],
          ['〈聖人的冠冕〉', '2021', ''],
          ['〈忘卻之日〉／〈忘卻之後〉', '2021', ''],
          ['〈假面舞會〉', '2021', 'R18'],
          ['〈佔有慾〉', '2021', 'R15'],
          ['〈下剋上〉', '2021', ''],
          ['〈魔王勇者 Paro〉', '2021', ''],
          ['〈白色情人節〉', '2021', '']
        ];
        return '<article class="commission-archive-card" aria-label="去敏委託文清單，僅列篇名與年份">' +
          '<div class="commission-archive-head"><span>COMMISSION ARCHIVE</span><h4>去敏委託文清單</h4><p>僅列篇名與年份</p></div>' +
          '<ul>' + items.map(function (item) {
            return '<li><span>' + esc(item[0]) + '</span><span class="commission-year">' + esc(item[1]) +
              (item[2] ? ' · ' + esc(item[2]) : '') + '</span></li>';
          }).join('') + '</ul>' +
        '</article>';
      }
      function spinesOf(books) {
        return books.map(function (b) { return spineHtml(b, 'bookend-spine', true); }).join('');
      }
      function commissionBody() {
        return zoneBooks.commission.map(function (b) {
          return b.isMain ? faceHtml(b, null, 'bookend-face') : spineHtml(b, 'bookend-spine', true);
        }).join('') + commissionCardHtml();
      }
      /* 本傳入口：標明完整旅程範圍（優先取書名括號內的 Vol. 範圍／三部曲／全一冊，
         無標示時由分冊編號推算 Vol. 起訖），下方附系列名、字數與性向色標。 */
      function journeyScope(b) {
        var m = String(b.title).match(/[（(]([^）)]+)[）)]/);
        var scope = m ? m[1].replace(/本傳總覽|本傳/g, '').trim() : '';
        if (!scope) {
          var nums = b.series.books.filter(function (x) {
            return x.kind === '本傳分冊' || x.kind === '本傳階段';
          }).map(function (x) {
            var nm = String(x.volNo || '').match(/(\d{1,2})$/);
            return nm ? parseInt(nm[1], 10) : 0;
          }).filter(function (n) { return n > 0; });
          if (nums.length) {
            var lo = Math.min.apply(null, nums), hi = Math.max.apply(null, nums);
            var pad = function (n) { return n < 10 ? '0' + n : String(n); };
            scope = 'Vol.' + pad(lo) + '–' + pad(hi);
          }
        }
        return scope;
      }
      function mainBody() {
        return zoneBooks.main.map(function (b) {
          var scope = journeyScope(b);
          var scopeText = scope
            ? scope + (/^Vol\./.test(scope) ? ' 完整旅程' : '') + '・'
            : '';
          return '<div class="bookend-main-entry">' +
            faceHtml(b, null, 'bookend-face') +
            '<div class="bookend-main-cap">' +
              '<strong>《' + esc(b.series.title) + '》</strong>' +
              '<span>' + esc(scopeText + S.wordLabel(b.words)) + '</span>' +
              (b.orients.length
                ? '<span class="bookend-main-orients">' + b.orients.map(function (o) {
                    return '<span class="sp-mark sp-o-' + esc(o) + '">' + esc(o) + '</span>';
                  }).join('') + '</span>'
                : '') +
            '</div>' +
          '</div>';
        }).join('');
      }

      picksRow.innerHTML = [
        zoneHtml({
          id: 'main', label: '本傳', title: '本傳・從這裡開始', accent: '#7d5836',
          desc: '五大系列本傳入口，正面陳列完整旅程範圍；分冊依序收在各系列完整書架，請從 Vol.01 開始讀起，點書封可抽出詳情並前往系列書架。',
          body: mainBody()
        }),
        zoneHtml({
          id: 'long', label: '長篇', title: '長篇獨立作・10 萬字以上', accent: '#2c4c70',
          desc: '可獨立閱讀的長篇外傳；書背下方色標為感情線性向（BG／BL／GL），紅色「推」印章為作者推薦。',
          body: spinesOf(zoneBooks.long)
        }),
        zoneHtml({
          id: 'medium', label: '中篇', title: '3–10 萬字・完整旅程・週末完讀', accent: '#6b3b4e',
          desc: '篇幅適中、情感與世界觀同樣完整的獨立入口；虛線半透明書背為規劃中新作。',
          body: spinesOf(zoneBooks.medium)
        }),
        zoneHtml({
          id: 'short', label: '短篇', title: '3 萬字以下・一口氣讀完', accent: '#2f5d5a',
          desc: '前傳、外傳、後傳、番外與短篇故事，適合先嚐一口世界觀與角色魅力。',
          body: spinesOf(zoneBooks.short)
        }),
        zoneHtml({
          id: 'commission', label: '委託', title: '委託作品與去敏清單', accent: '#8a3b36',
          desc: '長篇委託作品與歷年委託短篇目錄；清單僅保留篇名、年份與分級。',
          body: commissionBody()
        })
      ].join('');
    }

    var statWords = document.getElementById('stat-words');
    if (statWords) {
      var totalW = 0;
      series.forEach(function (s) { totalW += (s.total || 0); });
      statWords.textContent = S.totalRangeLabel ? S.totalRangeLabel(totalW) : ((Math.round(totalW * 10) / 10) + ' 萬');
    }

    var host = document.getElementById('shelves');
    var all = [];
    series.forEach(function (s) { s.books.forEach(function (b) { all.push(b); }); });
    var initSolo = new URLSearchParams(location.search).get('solo') === '1';
    var state = { genre: 'all', len: 'all', orient: 'all', solo: initSolo };

    function formatTreeCount(books) {
      if (!books.length) return '';
      var words = books.reduce(function (a, b) { return a + (b.words || 0); }, 0);
      var planned = books.filter(function (b) { return b.planned; }).length;
      var parts = [];
      if (words > 0) parts.push(S.wordLabel(words));
      if (planned === books.length && !words) parts.push('規劃中');
      else if (planned > 0) parts.push('含規劃中作品');
      return parts.join('・');
    }

    function treeRowHtml(b, hideKind) {
      var displayTitle = String(b.title).replace(/^[^｜]*｜/, '').trim();
      var wordStr = b.planned && !b.words
        ? '預計撰寫'
        : (b.planned ? S.wordLabel(b.words) + '（預計）' : S.wordLabel(b.words));
      var storyHtml = (b.stories && b.stories.length)
        ? '<details class="tree-stories" open>' +
            '<summary>本子系列收錄短篇</summary>' +
            '<ul class="tree-stories-list">' +
              b.stories.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') +
            '</ul>' +
          '</details>'
        : '';
      var hasParenChild = b.tags && b.tags.indexOf('親父子') >= 0;
      return '<div class="tree-row-wrap' + (b.planned ? ' is-planned' : '') + '" data-li="' + esc(b.id) + '">' +
        '<button type="button" class="tree-row" data-book="' + esc(b.id) + '">' +
          (!hideKind ? '<span class="k">' + esc(b.kind) + '</span>' : '') +
          (b.volNo ? '<span class="list-no">' + esc(b.volNo) + '</span>' : '') +
          '<span class="list-title">' + esc(displayTitle) + '</span>' +
          '<span class="list-meta">' +
            (b.recommended && !b.isMain ? '<span class="chip solo" style="height:20px;font-size:.68rem">推薦</span>' : '') +
            b.orients.map(function (o) {
              return '<span class="chip o-' + esc(o) + '" style="height:20px;font-size:.68rem">' + esc(o) + '</span>';
            }).join('') +
            (b.r18 ? '<span class="chip r18" style="height:20px;font-size:.68rem">🔞 R18</span>' : '') +
            (b.groupLabel ? '<span class="chip group-pill" style="height:20px;font-size:.68rem">' + esc(b.groupLabel) + '</span>' : '') +
            (hasParenChild ? '<span class="chip" style="height:20px;font-size:.68rem">#親父子</span>' : '') +
            (b.planned ? '<span class="chip planned" style="height:20px;font-size:.68rem">規劃中</span>' : '') +
          '</span>' +
          '<span class="w">' + esc(wordStr) + '</span>' +
        '</button>' +
        storyHtml +
      '</div>';
    }

    function renderSeriesTree(s) {
      var tn = TREE_NAME[s.id] || s.title;
      var mainOverview = s.main ? [s.main] : [];
      var mainVols = s.books.filter(function (b) { return !b.isMain && (b.kind === '本傳階段' || b.kind === '本傳分冊'); });
      var groups = [];

      if (mainOverview.length || mainVols.length) {
        var mainTotalWords = (s.main && s.main.words)
          ? s.main.words
          : mainVols.reduce(function (a, b) { return a + (b.words || 0); }, 0);
        var volPlanned = mainVols.filter(function (b) { return b.planned; }).length;
        var countText = mainTotalWords
          ? S.wordLabel(mainTotalWords) + (volPlanned ? '・含規劃中作品' : '')
          : '規劃中';

        var hasStages = mainVols.some(function (b) { return !!b.stage; });
        var innerMain = '';
        if (hasStages) {
          var stageOrder = [];
          var stageMap = {};
          mainVols.forEach(function (b) {
            var st = b.stage || '未分類階段';
            if (!stageMap[st]) { stageMap[st] = []; stageOrder.push(st); }
            stageMap[st].push(b);
          });
          innerMain = (mainOverview.length ? '<div class="tree-sub-overview">' + mainOverview.map(function (b) { return treeRowHtml(b, false); }).join('') + '</div>' : '') +
            stageOrder.map(function (st) {
              var list = stageMap[st];
              return '<details class="tree-sub">' +
                '<summary>' +
                  '<span class="tree-chev" aria-hidden="true">▸</span>' +
                  '<span class="tree-sub-name">' + esc(st) + '</span>' +
                  '<span class="tree-meta">' + esc(formatTreeCount(list)) + '</span>' +
                '</summary>' +
                '<div class="tree-children">' +
                  list.map(function (b) { return treeRowHtml(b, true); }).join('') +
                '</div>' +
              '</details>';
            }).join('');
        } else {
          var allMain = mainOverview.concat(mainVols);
          innerMain = '<div class="tree-children">' +
            allMain.map(function (b) { return treeRowHtml(b, !b.isMain && mainVols.length > 0); }).join('') +
          '</div>';
        }

        groups.push(
          '<details class="tree-group" data-tree-group="main">' +
            '<summary>' +
              '<span class="tree-chev" aria-hidden="true">▸</span>' +
              '<span class="tree-label">' + esc(tn) + '本傳</span>' +
              '<span class="tree-meta">' + esc(countText) + '</span>' +
            '</summary>' +
            '<div class="tree-body">' + innerMain + '</div>' +
          '</details>'
        );
      }

      var kindOrder = ['前傳', '外傳', '後傳', '番外'];
      var kindMap = {};
      s.books.forEach(function (b) {
        if (b.isMain || b.kind === '本傳階段' || b.kind === '本傳分冊') return;
        var k = b.kind || '衍生';
        if (!kindMap[k]) {
          kindMap[k] = [];
          if (kindOrder.indexOf(k) < 0) kindOrder.push(k);
        }
        kindMap[k].push(b);
      });

      kindOrder.forEach(function (k) {
        var list = kindMap[k];
        if (!list || !list.length) return;
        groups.push(
          '<details class="tree-group" data-tree-group="' + esc(k) + '">' +
            '<summary>' +
              '<span class="tree-chev" aria-hidden="true">▸</span>' +
              '<span class="tree-label">' + esc(tn + k) + '</span>' +
              '<span class="tree-meta">' + esc(formatTreeCount(list)) + '</span>' +
            '</summary>' +
            '<div class="tree-body"><div class="tree-children">' +
              list.map(function (b) { return treeRowHtml(b, true); }).join('') +
            '</div></div>' +
          '</details>'
        );
      });

      return '<div class="shelf-tree" aria-label="' + esc(s.title) + ' 分層書單">' +
        '<div class="shelf-tree-hint">點選下方分類可逐層展開分冊與短篇收錄篇目；點書名可開啟詳情與關聯作品卡：</div>' +
        groups.join('') +
      '</div>';
    }

    host.innerHTML = series.map(function (s) {
      var extras = s.books.filter(function (b) { return !b.isMain; });
      var tier1 = extras.filter(function (b) { return b.kind === '本傳階段' || b.kind === '本傳分冊'; });
      var tier2 = extras.filter(function (b) { return b.kind !== '本傳階段' && b.kind !== '本傳分冊'; });
      var splitTiers = (s.id === 'bluemoon') && tier2.length > 0;
      var hasPlannedTier1 = tier1.some(function (b) { return b.planned; });
      var singleSpinesHtml = tier1.map(function (b) { return spineHtml(b); }).join('') +
        tier2.map(function (b, idx) {
          return spineHtml(b, (tier1.length > 0 && idx === 0) ? 'series-gap' : '');
        }).join('');

      var shelvesHtml = splitTiers
        ? '<div class="shelf-tier-label">第一層｜本傳總覽與完整分冊' + (hasPlannedTier1 ? '（虛線為規劃中）' : '') + '</div>' +
          '<div class="shelf">' + faceHtml(s.main) + tier1.map(function (b) { return spineHtml(b); }).join('') + '</div>' +
          '<div class="shelf-plank"></div>' +
          '<div class="shelf-tier-label">第二層｜前傳、外傳、後傳（虛線半透明＝規劃中新作）</div>' +
          '<div class="shelf">' + tier2.map(function (b) { return spineHtml(b); }).join('') + '</div>' +
          '<div class="shelf-plank"></div>'
        : '<div class="shelf">' + faceHtml(s.main) + singleSpinesHtml + '</div>' +
          '<div class="shelf-plank"></div>';

      return '<section class="shelf-series" id="s-' + esc(s.id) + '" data-series="' + esc(s.id) + '"' +
        (s.logo ? ' style="--wm:url(\'' + esc(GALLERY_DIR + 'logos/' + s.logo) + '\')"' : '') + '>' +
        '<div class="shelf-head"><h2>' + esc(s.title) + '</h2>' + mainTagsHtml(s) + '<span class="en">' + esc(s.english) + '</span>' +
        '<span class="meta">' + esc(s.status) + '・' + esc(S.wordLabel(s.total)) + '</span></div>' +
        '<div class="chips" style="margin-bottom:.45rem">' +
          seriesAttrChips(s) +
        '</div>' +
        (s.commission ? '<div class="commission-note"><strong>委託作品說明</strong>｜' + esc(s.commission) + '（大綱與世界觀設定屬原作所有，由森千琉負責小說撰寫，故本站不公開世界觀導覽）</div>' : '') +
        '<p class="shelf-desc">' + S.inline(s.body.split('\n')[0] || '') + '</p>' +
        shelvesHtml +
        renderSeriesTree(s) +
        renderWorldSection(s, worldsById) +
        '</section>';
    }).join('');

    initWorldLightboxes();

    /* 篩選列 */
    var fhost = document.getElementById('filters');
    function row(label, key, opts) {
      return '<div class="filter-row"><span>' + label + '</span>' + opts.map(function (o) {
        return '<button class="fbtn" type="button" data-f="' + key + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (state[key] === o[0]) + '">' + esc(o[1]) + '</button>';
      }).join('') + '</div>';
    }
    fhost.innerHTML =
      row('題材', 'genre', [['all', '全部']].concat(S.GENRES.map(function (g) { return [g === 'R18' ? 'R18' : g, g === 'R18' ? '🔞 R18' : g]; }))) +
      row('篇幅', 'len', [['all', '全部']].concat(S.BUCKETS.map(function (b) { return [b.id, b.label]; }))) +
      row('性向', 'orient', [['all', '全部']].concat(S.ORIENTS.map(function (o) { return [o, (S.ORIENT_LABELS && S.ORIENT_LABELS[o]) || o]; }))) +
      '<div class="filter-row"><span>推薦</span><button class="fbtn" type="button" data-f="solo" data-v="1" aria-pressed="false">只看推薦</button>' +
      '<button class="fbtn" type="button" data-reset>清除條件</button></div>';

    function match(b) {
      return (state.genre === 'all' || b.genres.indexOf(state.genre) >= 0) &&
        (state.len === 'all' || (b.bucket && b.bucket.id === state.len)) &&
        (state.orient === 'all' || b.orients.indexOf(state.orient) >= 0) &&
        (!state.solo || b.recommended);
    }
    function applyFilter() {
      var hasActiveFilter = state.genre !== 'all' || state.len !== 'all' || state.orient !== 'all' || state.solo;
      all.forEach(function (b) {
        var ok = match(b);
        host.querySelectorAll('.book[data-book="' + b.id + '"]').forEach(function (el) { el.classList.toggle('dim', !ok); });
        var li = host.querySelector('[data-li="' + b.id + '"]'); if (li) li.classList.toggle('dim', !ok);
      });
      host.querySelectorAll('.tree-group, .tree-sub').forEach(function (det) {
        var rows = det.querySelectorAll('[data-li]');
        var hits = 0;
        rows.forEach(function (r) { if (!r.classList.contains('dim')) hits++; });
        det.classList.toggle('is-empty-match', hasActiveFilter && hits === 0);
        if (hasActiveFilter && hits > 0) {
          if (!det.open) { det.open = true; det.setAttribute('data-auto-opened', '1'); }
        } else if (!hasActiveFilter && det.getAttribute('data-auto-opened') === '1') {
          det.open = false;
          det.removeAttribute('data-auto-opened');
        }
      });
      fhost.querySelectorAll('[data-f]').forEach(function (btn) {
        var k = btn.getAttribute('data-f'), v = btn.getAttribute('data-v');
        btn.setAttribute('aria-pressed', String(k === 'solo' ? state.solo : state[k] === v));
      });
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

    /* Phase 4 頂部選單：作品書架／分類書架／篩選作品（平滑捲動＋捲動偵測標示所在區） */
    (function initShelfMenu() {
      var menu = document.querySelector('.shelf-menu');
      if (!menu) return;
      var btns = Array.prototype.slice.call(menu.querySelectorAll('.shelf-menu-btn[data-shelf-menu]'));
      var zones = btns.map(function (btn) {
        return { btn: btn, el: document.getElementById(btn.getAttribute('data-shelf-menu')) };
      }).filter(function (z) { return z.el; });
      if (!zones.length) return;

      function setActive(id) {
        zones.forEach(function (z) {
          var on = z.el.id === id;
          z.btn.classList.toggle('is-active', on);
          z.btn.setAttribute('aria-current', on ? 'true' : 'false');
        });
      }
      menu.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest('.shelf-menu-btn[data-shelf-menu]');
        if (!btn) return;
        var el = document.getElementById(btn.getAttribute('data-shelf-menu'));
        if (!el) return;
        setActive(el.id);
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      var ticking = false;
      function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          ticking = false;
          var panel = document.getElementById('panel-books');
          if (!panel || panel.hidden) return;
          var current = zones[0].el.id;
          zones.forEach(function (z) {
            if (z.el.getBoundingClientRect().top <= 150) current = z.el.id;
          });
          setActive(current);
        });
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    })();

    initHubTabs();
    initDetailDrawer(series, false);
  }

  function fail(err) {
    var t = document.getElementById('load-error');
    if (t) { t.hidden = false; t.textContent = '作品資料讀取失敗（' + err.message + '）。請透過網站網址開啟，而不是直接開啟本機檔案。'; }
  }

  if (document.getElementById('shelves')) {
    Promise.all([
      S.load(root + 'content/works.md'),
      S.load(root + 'content/worlds.md').catch(function () { return ''; })
    ]).then(function (res) {
      var series = S.parseWorks(res[0]);
      var worldsById = {};
      if (res[1]) {
        S.parseWorlds(res[1]).forEach(function (w) { worldsById[w.id] = w; });
      }
      renderShelf(series, worldsById);
    }).catch(fail);
  } else {
    S.load(root + 'content/works.md').then(function (md) {
      renderHome(S.parseWorks(md));
    }).catch(fail);
  }

  window.ShelfKit = { routeSvg: routeSvg, shortTitle: shortTitle };
})();
