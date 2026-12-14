/* 小說創作展示櫃（/shelf/：六系列展示＋分類挑書；細節在各系列 WIKI）與首頁分館預覽 */
(function () {
  var S = window.Site;
  var root = document.documentElement.getAttribute('data-root') || './';
  var ASSET_DIR = root + 'atlas/assets/';
  var COVER_DIR = ASSET_DIR + 'covers/';
  var GALLERY_DIR = ASSET_DIR + 'gallery/';
  var SHELF_URL = root + 'shelf/';
  var esc = S.esc;
  var CFG = window.SITE_CONFIG || {};
  document.addEventListener('mouseover', function (e) {
    var img = e.target.closest && e.target.closest('img[data-hover]');
    if (img && img.dataset.hover && img.src.indexOf(img.dataset.hover) < 0) { img.dataset.orig = img.src; img.src = img.dataset.hover; }
  });
  document.addEventListener('mouseout', function (e) {
    var img = e.target.closest && e.target.closest('img[data-hover]');
    if (img && img.dataset.orig) img.src = img.dataset.orig;
  });

  var SERIES_SHORT = CFG.seriesIcons || { bluemoon: '☾', nandu: '♜', requiem: '♪', bride: '🌹', cantis: '🌸', hades: '🪶', archive: '📚' };

  var TREE_NAME = CFG.seriesShortNames || { bluemoon: '藍月', nandu: '南都', requiem: '安魂曲', bride: '費南伊連', cantis: '坎提西諾爾', hades: '冥王的契約渡鴉' };

  /* Phase 4：系列主 TAG（書籤貼紙）與世界地圖站對應頁 */
  var SERIES_MAIN_TAGS = CFG.seriesMainTags || { bluemoon: ['成長','長篇奇幻','慢熱','完結'], nandu: ['冒險','死對頭','青梅竹馬','奇幻職人'], requiem: ['乙女向','職人','人偶師','歌魔法'], bride: ['長篇委託','代嫁新娘','宮廷'], cantis: ['戀愛','BL→BG','離家出走'], hades: ['凱爾特神話','微BL','料理美食'] };
  var ATLAS_MAP_PAGES = {
    bluemoon: 'bluemoon.html',
    nandu: 'nandu.html',
    requiem: 'requiem.html',
    hades: 'hades.html'
    /* cantis / bride：作者裁示不列地圖 */
  };
  var ATLAS_MAP_BASE = 'https://hsiulung.github.io/world-atlas/';
  /* 作者裁示：雪櫻（坎提西諾爾）與費南伊連只展示作品，不建 WIKI、不列地圖 */
  var WIKI_LINKS = (CFG.wiki && CFG.wiki.links) || { bluemoon: { href: 'wiki/bluemoon/', name: '藍月' }, requiem: { href: 'wiki/requiem/', name: '安魂曲' }, nandu: { href: 'wiki/nandu/', name: '南都' } };
  var NO_WIKI_MAP = {};
  ((CFG.wiki && CFG.wiki.noWiki) || ['cantis','bride','archive']).forEach(function (id) { NO_WIKI_MAP[id] = true; });
  /* 性向顯示覆寫（如坎提 BL→BG 一個 TAG） */
  function orientLabel(s) { return (CFG.orientLabelsBySeries && CFG.orientLabelsBySeries[s.id]) || null; }

  function mainTagsHtml(s, extraClass) {
    var tags = (SERIES_MAIN_TAGS[s.id] || []).filter(function (t) {
      return ['BG', 'BL', 'GL', '長篇委託'].indexOf(t) < 0;
    });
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
    var mainTags = (SERIES_MAIN_TAGS[s.id] || []).filter(function (t) {
      if (['BG', 'BL', 'GL', '長篇委託'].indexOf(t) >= 0 || isRedundantTag(t, seen)) return false;
      seen[t] = true;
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
      (orientLabel(s)
        ? '<span class="chip o-mixed">' + esc(orientLabel(s)) + '</span>'
        : (s.id === 'bluemoon' ? s.orients.filter(function (o) { return o === 'BG'; }) : s.orients).map(function (o) {
            var lbl = (S.ORIENT_LABELS && S.ORIENT_LABELS[o]) || o;
            return '<span class="chip o-' + esc(o) + '">' + esc(lbl) + '</span>';
          }).join('')) +
      mainTags.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') +
      extra.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('')
    );
  }

  /* 書脊三段：系列圖示／01 編號／書名直排；小數編號＝同組短篇集 */
  function displayNo(no) { return String(no || '').trim().replace(/\.0$/, ''); }
  function formatSpineNo(no) {
    var v = displayNo(no);
    return esc(/^\d+(\.\d+)?$/.test(v) ? 'Vol.' + v : v);
  }
  /* 作者指定：後傳 05.1《神之子的教學時間》納入 05.0《神之子與魔女》，
     書牆不單獨顯示，子篇收進主冊詳情；其餘小數編號維持獨立。 */
  function mergeSubBooks(series) {
    series.forEach(function (sr) {
      var mains = {};
      sr.books.forEach(function (b) {
        var m = String(b.volNo || '').match(/^(\d+)\.0$/);
        if (m) mains[b.kind + '|' + m[1]] = b;
      });
      sr.books = sr.books.filter(function (b) {
        var m = String(b.volNo || '').match(/^(\d+)\.([1-9]\d*)$/);
        var main = (b.id === 'bluemoon-teach' && m) ? mains[b.kind + '|' + m[1]] : null;
        if (!main) return true;
        main._mergedSubs = (main._mergedSubs || []).concat([b]);
        if (b.penanaToc && b.penanaToc.length) main.penanaToc = (main.penanaToc || []).concat(b.penanaToc);
        if (b.stories && b.stories.length) main.stories = (main.stories || []).concat(b.stories.filter(function (t) { return (main.stories || []).indexOf(t) < 0; }));
        return false;
      });
    });
  }
  function isSubNo(no) { return /\.\d+$/.test(String(no || '')) && !/\.0$/.test(String(no || '')); }
  function noValue(no) { var n = parseFloat(no); return isNaN(n) ? 999 : n; }
  function sortByNo(books) {
    return books.slice().sort(function (a, b) { return noValue(a.volNo) - noValue(b.volNo); });
  }

  function spineHtml(b, extraClass, showSeries) {
    var isMainPart = (b.kind === '本傳階段' || b.kind === '本傳分冊');
    var hasNo = !!b.volNo;
    var w = isMainPart
      ? Math.max(32, Math.min(38, Math.round(30 + (b.words || 8) * 0.5)))
      : Math.max(34, Math.min(42, Math.round(30 + (b.words || 2) * 0.6)));
    if (showSeries && w < 46) w = 46;
    var h = 274 + (hashNum(b.id) % 5) * 7;
    if (showSeries && hasNo && h < 284) h = 284;
    var cls = ['book', 'book-spine', 'hardcover'];
    var kindCls = { '前傳': 'kind-pre', '外傳': 'kind-side', '後傳': 'kind-after', '番外': 'kind-extra', '特典': 'kind-special' }[b.kind];
    if (kindCls) cls.push(kindCls);
    if (extraClass) cls.push(extraClass);
    if (showSeries) cls.push('has-series');
    if (isMainPart) cls.push('is-main-part');
    if (hasNo) cls.push('has-no');
    if (isSubNo(b.volNo)) { cls.push('is-sub'); w = Math.max(34, w - 4); }
    if (b.planned) cls.push('is-planned');
    var partMatch = String(b.stage || '').match(/第[一二三四五六七八九十]+部/);
    var partLabel = partMatch ? partMatch[0] : '';
    var partNumMap = { '一': '1', '二': '2', '三': '3', '四': '4', '五': '5' };
    var partNum = partMatch ? (partNumMap[partMatch[0].slice(1, -1)] || '') : '';

    var bottomBadge = b.planned
      ? '<span class="sp-mark sp-planned">預計</span>'
      : (partLabel
          ? '<span class="sp-part spine-part">' + esc(partLabel) + '</span>'
          : '');

    var noText = hasNo ? (displayNo(b.volNo) + ' ') : '';
    var tip = (showSeries ? ('《' + b.series.title + '》') : '') +
      noText + shortTitle(b.title) + '・' + (b.planned ? '規劃中（預計撰寫）' : S.wordLabel(b.words)) +
      (b.r18 ? '・🔞' : '') + (b.recommended ? '・推薦' : '');

    var titleLen = shortTitle(b.title).length;
    cls.push('tl-' + Math.max(3, Math.min(10, titleLen)));
    var seriesTag = '<span class="sp-series spine-emblem">' + (showSeries ? esc(SERIES_SHORT[b.series.id] || '📖') : '') + '</span>';
    var noTag = '<span class="sp-no spine-vol' + (isSubNo(b.volNo) ? ' is-sub-no' : '') + (hasNo ? '' : ' is-empty') + '">' + (hasNo ? formatSpineNo(b.volNo) : '') + '</span>';

    return '<button type="button" class="' + cls.join(' ') + '" ' +
      'data-book="' + esc(b.id) + '" data-series="' + esc(b.series.id) + '" ' +
      (partNum ? 'data-part="' + esc(partNum) + '" ' : '') +
      'style="--c:' + esc(b.series.color) + ';width:' + w + 'px;height:' + h + 'px;" ' +
      'title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' +
      '<span class="spine-bands-top" aria-hidden="true"></span>' +
      '<span class="spine-inner">' + seriesTag + noTag +
      '<span class="sp-title spine-title">' + esc(shortTitle(b.title)) + '</span>' +
      '<span class="sp-foot spine-footer"><span class="sp-divider spine-divider" aria-hidden="true"></span>' + bottomBadge + '</span>' +
      '</span>' +
      '<span class="spine-bands-bottom" aria-hidden="true"></span>' +
      '</button>';
  }

  function faceHtml(b, href, extraClass) {
    var tag = href ? 'a' : 'button';
    var coverFile = b.cover || b.series.cover;
    var coverTitle = b.cover ? shortTitle(b.title) : b.series.title;
    return '<' + tag + ' class="book book-face ' + (extraClass || '') + '" ' + (href ? 'href="' + esc(href) + '"' : 'type="button"') +
      ' data-book="' + esc(b.id) + '" aria-label="' + esc(b.series.title + '，' + shortTitle(b.title) + '，' + S.wordLabel(b.words) + (b.recommended ? '，作者推薦' : '')) + '">' +
      '<img src="' + esc(COVER_DIR + coverFile) + '" alt="' + esc(coverTitle) + ' 書封" loading="lazy" onerror="this.onerror=null;this.src=\'' + COVER_DIR + 'cover-placeholder.svg\'">' +
      (b.recommended ? '<span class="face-rec" title="作者推薦">推薦</span>' : '') +
      '<span class="book-tip">' + esc(coverTitle) + '・' + esc(S.wordLabel(b.words)) + '</span>' +
      '</' + tag + '>';
  }

  /* ---------- 小說創作館 4 子分頁切換 ---------- */
  var switchHubTabRef = null;

  function initHubTabs() {
    var tabBar = document.querySelector('.hub-tabs');
    var tabs = tabBar ? Array.prototype.slice.call(tabBar.querySelectorAll('.hub-tab[data-hub-tab]')) : [];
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
      if (scrollToBar && panels[name]) panels[name].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (tabBar) tabBar.addEventListener('click', function (e) {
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

    document.querySelectorAll('[data-close-shelf]').forEach(function (el) { el.textContent = '×'; el.setAttribute('aria-label', '關閉，回書架'); el.classList.add('detail-close-x'); });
    var byId = {};
    series.forEach(function (s) { s.books.forEach(function (b) { byId[b.id] = b; (b._mergedSubs || []).forEach(function (sub) { byId[sub.id] = b; }); }); });
    var baseTitle = document.title;
    var openedInPage = false;

    function linkBtn(url, label, offLabel, primary) {
      if (url) return '<a class="' + (primary ? 'btn-primary' : 'btn-outline') + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ' ↗</a>';
      return '<span class="btn-disabled" aria-disabled="true" title="尚未上架">' + esc(offLabel) + '</span>';
    }

    function renderDetail(b) {
      var s = b.series, idx = s.books.indexOf(b);
      var prev = s.books[idx - 1], next = s.books[idx + 1];
      var logoSrc = b.volumeLogo ? (GALLERY_DIR + 'logos/volumes/' + b.volumeLogo) : (s.logo ? (GALLERY_DIR + 'logos/' + s.logo) : '');
      var detailCoverFile = b.cover || (b.isMain ? s.cover : '');
      var detailCoverTitle = b.cover ? shortTitle(b.title) : s.title;
      var shown = buildShownSet(b.genres, b.orients, s.reader);
      var visibleGenres = b.genres.filter(function (g) {
        if (g === 'R18') return false;
        if (g === '戀愛' && b.orients.indexOf('BG') >= 0) return false;
        return true;
      });
      var uniqTags = b.kind === '委託合輯' ? [] : b.tags.filter(function (t) {
        if (b.groupKey && t === b.groupKey) return false;
        if (isRedundantTag(t, shown)) return false;
        shown[t] = true;
        return true;
      });

      var relAction = isHome
        ? '<a class="btn-outline" href="' + esc(SHELF_URL + '?tab=relations&series=' + s.id) + '">人物關係圖 →</a>'
        : '<button class="btn-outline" type="button" data-open-rel="' + esc(s.id) + '">人物關係圖 →</button>';
      var wikiAction = NO_WIKI_MAP[s.id]
        ? ''
        : (WIKI_LINKS[s.id]
          ? '<a class="btn-outline" href="' + esc(root + WIKI_LINKS[s.id].href) + '">進入' + esc(WIKI_LINKS[s.id].name) + ' WIKI →</a>'
          : '<span class="btn-disabled" aria-disabled="true">' + esc(TREE_NAME[s.id] || s.title) + ' WIKI 建置中</span>');

      panelBody.innerHTML = detailHtml(b);
      document.getElementById('detail-title').textContent = shortTitle(b.title);
      document.title = shortTitle(b.title) + '｜森千琉｜創作與數位基地';
      detail.classList.add('open');
      document.body.style.overflow = 'hidden';
      detail.querySelector('.detail-panel').scrollTop = 0;
    }

    var CAST_AVATARS = {
      bluemoon: { '亞德': 'adel.jpg', '斐斯特蕾雅': 'zijing.jpg', '紫晶': 'zijing.jpg', '聖': 'sheng.jpg', '珞緹雅': 'luotiya.jpg', '由希': 'youxi.jpg', '琉璃': 'liuli.jpg', '尤爾': 'youer.jpg', '伊芙蕾希雅': 'eve.jpg', '龍': 'long.jpg', '徹': 'che.jpg', '翼姬': 'yiji.jpg', '艾歐娜': 'aiona.jpg', '沙': 'sha.jpg', '龍翔': 'longxiang.jpg', '龍霞': 'ryushia.jpg' },
      nandu: { '曼德爾': 'mandel.jpg', '伊文潔琳': 'evangeline.jpg', '克洛托': 'krato.jpg', '希爾達': 'hilda.jpg', '裘達斯': 'judas.jpg', '狄蘭': 'dylan.jpg', '瑟爾芬': 'seraphine.jpg' },
      requiem: { '伊羅': 'iro.jpg', '芙妮塔': 'funita.jpg', '艾昂': 'aion.jpg', '芙蕾雅': 'freya.jpg' }
    };
    var CP_GALLERY = {
      '龍組': { icon: '🐉', wiki: 'wiki/bluemoon/', count: 17, thumbs: ['龍組-拼貼約會-1.jpg', '龍組-整理儀容-1.jpg', '龍組-月夜花園-1.jpg', '龍組-玫瑰餵食-1.jpg'] },
      '黑森林': { icon: '🌲', wiki: 'wiki/bluemoon/', count: 2, thumbs: ['黑森林-約會互動-1.jpg', '黑森林-約會互動-2.jpg'] },
      '四人組': { icon: '🍵', wiki: 'wiki/bluemoon/', count: 2, thumbs: ['四人組-下午茶-1.jpg', '四人組-下午茶-2.jpg'] },
      '公主騎士': { icon: '👑', wiki: 'wiki/bluemoon/', count: 7, thumbs: ['公主騎士-約會-1.jpg', '公主騎士-宴會-1.jpg', '公主騎士-訂婚-1.jpg', '公主騎士-共舞-1.jpg'] },
      '琉璃尤爾': { icon: '💎', wiki: 'wiki/bluemoon/', count: 8, thumbs: ['琉璃尤爾-溫室-1.jpg', '琉璃尤爾-市集-1.jpg', '琉璃尤爾-卡面-1.jpg', '琉璃尤爾-情感互動-1.jpg'] },
      '冰火組': { icon: '🔥', wiki: 'wiki/nandu/', count: 50, thumbs: ['adult-冰火日常-1.jpg', 'adult-壁爐魔法食物-1.jpg', 'child-卡牌冰火對決-1.jpg', 'child-吃魔法食物-1.jpg'] }
    };
    function detailCastHtml(b) {
      var s = b.series;
      var names = String(b.groupLabel || '').split('×').map(function (n) {
        return n.replace(/[（(].*$/, '').trim().split(/\s+/).pop();
      }).filter(function (n) { return n && n.length <= 6; });
      var cpKey = CP_GALLERY[b.groupKey] ? b.groupKey
        : (b.tags || []).filter(function (t) { return CP_GALLERY[t]; })[0];
      if (!names.length && !cpKey) return '';
      var avatars = (CAST_AVATARS[s.id] || {});
      var cast = names.length
        ? '<div class="detail-cast"><p class="detail-cast-h">本篇主角</p><div class="detail-cast-row">' +
          names.map(function (n) {
            var img = avatars[n];
            var inner = (img
              ? '<img src="' + esc(root + 'wiki/' + s.id + '/assets/characters/' + img) + '" alt="' + esc(n) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + COVER_DIR + 'cover-placeholder.svg\'">'
              : '<span class="cast-initial" aria-hidden="true">' + esc(n.slice(0, 1)) + '</span>') +
              '<span class="cast-name">' + esc(n) + '</span>';
            return WIKI_LINKS[s.id]
              ? '<a class="cast-one cast-link" href="' + esc(root + WIKI_LINKS[s.id].href + '?from=book&book=' + encodeURIComponent(b.id) + '#char=' + encodeURIComponent(n)) + '" title="檢視' + esc(n) + '角色卡（可回書本詳情）">' + inner + '</a>'
              : '<span class="cast-one">' + inner + '</span>';
          }).join('') + '</div></div>'
        : '';
      var cp = '';
      if (cpKey) {
        var g = CP_GALLERY[cpKey];
        cp = '<div class="detail-cp"><p class="detail-cast-h">' + g.icon + esc(cpKey) + '</p>' +
          '<div class="detail-cp-row">' + g.thumbs.map(function (t) {
            return '<a href="' + esc(root + g.wiki + '#wiki-cp') + '"><img src="' + esc(root + g.wiki + 'assets/cp/' + t) + '" alt="' + esc(cpKey) + '美術館" loading="lazy"></a>';
          }).join('') +
          '<a class="detail-cp-more" href="' + esc(root + g.wiki + '#wiki-cp') + '">看全部 ' + g.count + ' 張 →</a></div></div>';
      }
      return cast + cp;
    }

    function commissionHtml(b) {
      var pieces = [];
      String(b.body || '').split('\n').forEach(function (line) {
        var m = line.match(/〈([^〉]+)〉(（R1[58]）)?・約\s*([\d,]+)\s*字/);
        if (m) pieces.push({ title: m[1], rating: m[2] || '', words: m[3], cat: ((b.commissionCat && b.commissionCat[m[1]]) || '劇情').split('/')[0], world: ((b.commissionCat && b.commissionCat[m[1]]) || '').split('/')[1] || '' });
      });
      var intro = String(b.body || '').split('\n').filter(function (l) { return l.trim() && l.indexOf('〈') < 0; })[0] || '';
      var cats = [['BG', '🌹 BG'], ['BL', '🌸 BL'], ['劇情', '📖 劇情']];
      return '<div class="commission-wrap"><p class="detail-text">' + esc(intro) + '</p>' + cats.map(function (c) {
        var list = pieces.filter(function (x) { return x.cat === c[0]; });
        if (!list.length) return '';
        return '<h3 class="commission-cat">' + c[1] + '（' + list.length + ' 篇）</h3><div class="commission-grid">' +
          list.map(function (x) {
            return '<div class="commission-piece"><span class="cp-title">〈' + esc(x.title) + '〉' + esc(x.rating) + (x.world ? '<small class="cp-world">' + esc(x.world) + '</small>' : '') + '</span><span class="cp-words">約 ' + esc(x.words) + ' 字</span></div>';
          }).join('') + '</div>';
      }).join('') + '</div>';
    }
    function detailHtml(b) {
      var s = b.series, idx = s.books.indexOf(b);
      var prev = s.books[idx - 1], next = s.books[idx + 1];
      var logoSrc = b.volumeLogo ? (GALLERY_DIR + 'logos/volumes/' + b.volumeLogo) : (s.logo ? (GALLERY_DIR + 'logos/' + s.logo) : '');
      var detailCoverFile = b.cover || (b.isMain ? s.cover : '');
      var detailCoverTitle = b.cover ? shortTitle(b.title) : s.title;
      var shown = buildShownSet(b.genres, b.orients, s.reader);
      var visibleGenres = b.genres.filter(function (g) { if (g === 'R18') return false; if (g === '戀愛' && b.orients.indexOf('BG') >= 0) return false; return true; });
      var uniqTags = b.kind === '委託合輯' ? [] : b.tags.filter(function (t) { if (b.groupKey && t === b.groupKey) return false; if (isRedundantTag(t, shown)) return false; shown[t] = true; return true; });
      var relAction = isHome ? '<a class="btn-outline" href="' + esc(SHELF_URL + '?tab=relations&series=' + s.id) + '">人物關係圖 →</a>' : '<button class="btn-outline" type="button" data-open-rel="' + esc(s.id) + '">人物關係圖 →</button>';
      var wikiAction = NO_WIKI_MAP[s.id] ? '' : (WIKI_LINKS[s.id] ? '<a class="btn-outline" href="' + esc(root + WIKI_LINKS[s.id].href) + '">進入' + esc(WIKI_LINKS[s.id].name) + ' WIKI →</a>' : '<span class="btn-disabled" aria-disabled="true">' + esc(TREE_NAME[s.id] || s.title) + ' WIKI 建置中</span>');
      var isCommission = b.kind === '委託合輯';
      var factsLine = ['類型 ' + b.kind,
        '篇幅 ' + (isCommission ? (b.stories.length + ' 篇') : (b.planned && !b.words ? '預計撰寫' : S.wordLabel(b.words))),
        '字數分類 ' + (isCommission ? '年度合輯' : (b.bucket ? b.bucket.label : '規劃中')),
        isCommission ? '委託合集' : '系列 ' + String(s.status || '').split('・')[0]].join(' · ');
      return '<div class="detail-layout">' +
        '<aside class="detail-side">' +
          '<div class="cover' + (b.cover ? ' has-subcover' : '') + '">' + (detailCoverFile ? '<img src="' + esc(COVER_DIR + (isCommission ? detailCoverFile : (s.cover || detailCoverFile))) + '" data-hover="' + esc(COVER_DIR + detailCoverFile) + '" alt="' + esc(detailCoverTitle) + ' 精裝書封" onerror="this.onerror=null;this.src=\'' + COVER_DIR + 'cover-placeholder.svg\'">' : spineHtml(b, '', true).replace(/<button/, '<div').replace(/<\/button>$/, '</div>')) + '</div>' +
          '<div class="detail-actions detail-side-actions">' +
            linkBtn(b.penana, b.penana && b.penana.indexOf('hackmd.io') >= 0 ? 'HackMD 古文目錄' : 'Penana 閱讀', 'Penana｜尚未上架', true) +
            linkBtn(b.ebook, 'Readmoo 電子書', '電子書｜尚未上架', false) +
            wikiAction + relAction +
          '</div>' +
        '</aside>' +
        '<div class="detail-main">' +
          (b.kind === '委託合輯' ? '<div class="commission-note" style="margin-bottom:1rem"><strong>委託作品</strong>｜原作・大綱設定：委託人／小說撰寫：森千琉</div>' : (s.commission ? '<div class="commission-note" style="margin-bottom:1rem"><strong>委託作品</strong>｜' + esc(s.commission) + '</div>' : '')) +
          (isCommission
            ? '<div class="series-line"><span class="detail-series-icon" aria-hidden="true">✦</span> 委託合集・COMMISSION COLLECTION</div>'
            : '<div class="series-line"><span class="detail-series-icon" aria-hidden="true">' + esc(SERIES_SHORT[s.id] || '✦') + '</span> ' + esc(s.title) + '・' + esc(s.english) + '</div>') +
          '<h2>' + esc(b.title) + '</h2>' +
          '<div class="chips">' +
            (isCommission
              ? '<span class="chip commission">委託</span>' + b.tags.filter(function (t) { return /^\d{4}$/.test(t); }).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('')
              : visibleGenres.map(function (g) { return '<span class="chip genre">' + esc(g) + '</span>'; }).join('') +
                (s.reader ? '<span class="chip reader">' + esc(s.reader) + '</span>' : '') +
                orientChips(b) +
                (b.r18 ? '<span class="chip r18">🔞 R18</span>' : '') +
                (b.planned ? '<span class="chip planned">規劃中・預計撰寫</span>' : '') +
                (b.recommended ? '<span class="chip solo">推薦</span>' : '<span class="chip">系列延展篇</span>')) +
            (b.groupKey && b.groupKey !== '本傳' ? '<span class="chip group-chip">#' + esc(b.groupKey) + (b.groupLabel ? '（' + esc(b.groupLabel) + '）' : '') + '</span>' : '') +
            uniqTags.map(function (t) { return '<span class="chip">#' + esc(t) + '</span>'; }).join('') +
          '</div>' +
          '<p class="detail-facts-line">' + esc(factsLine) + '</p>' +
          (b.isMain && s.hook ? '<p class="detail-text" style="font-family:var(--font-serif);font-size:1.08rem;color:var(--accent)">' + esc(s.hook) + '</p>' : '') +
          (b.kind === '委託合輯' ? commissionHtml(b) : '<div class="detail-text">' + S.block(b.body) + '</div>') +
          (b.penanaToc && b.penanaToc.length
            ? '<details class="penana-toc"><summary>收錄篇章（' + b.penanaToc.length + ' 篇）</summary>' +
              '<ol>' + b.penanaToc.map(function (t) {
                return '<li><a href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t.title) + ' <span aria-hidden="true">↗</span></a></li>';
              }).join('') + '</ol></details>'
            : '') +
                    (b._mergedSubs && b._mergedSubs.length
            ? '<div class="merged-subs"><h3>收納子篇</h3>' + b._mergedSubs.map(function (sub) {
                return '<div class="merged-sub"><strong>' + esc(shortTitle(sub.title)) + '</strong>' +
                  (sub.planned ? '<span class="chip planned">規劃中</span>' : '') +
                  (sub.body ? '<div class="detail-text">' + S.block(sub.body) + '</div>' : '') + '</div>';
              }).join('') + '</div>'
            : '') +
          detailCastHtml(b) +
          '<div class="detail-nav">' +
            (prev ? '<button class="pn-card pn-prev" type="button" data-book="' + esc(prev.id) + '"><img src="' + esc(COVER_DIR + (prev.cover || s.cover)) + '" alt="" loading="lazy"><span class="pn-text"><small>← 上一冊</small><strong>' + esc(prev.title) + '</strong></span></button>' : '<span></span>') +
            (next ? '<button class="pn-card pn-next" type="button" data-book="' + esc(next.id) + '"><span class="pn-text"><small>下一冊 →</small><strong>' + esc(next.title) + '</strong></span><img src="' + esc(COVER_DIR + (next.cover || s.cover)) + '" alt="" loading="lazy"></button>' : '<span></span>') +
          '</div>' +
        '</div></div>';
    }

    /* 點書脊在書架空白處浮出資訊卡片，不開抽屜、不改版面 */
    function showPopCard(b, anchor) {
      var host = document.querySelector('.showcase-booklist');
      if (!host || !b) return false;
      var card = host.querySelector('.showcase-popcard');
      if (!card) {
        card = document.createElement('div');
        card.className = 'showcase-popcard';
        card.setAttribute('role', 'dialog');
        host.appendChild(card);
      }
      card.innerHTML = '<button class="showcase-popcard-close" type="button" aria-label="關閉">×</button>' + detailHtml(b);
      card.scrollTop = 0;
      document.querySelectorAll('.showcase-spine.is-open').forEach(function (el) { el.classList.remove('is-open'); });
      var spine = document.querySelector('.showcase-spine[data-book="' + b.id + '"]');
      if (spine) spine.classList.add('is-open');
      var hostRect = host.getBoundingClientRect();
      var aRect = (anchor || spine || host).getBoundingClientRect();
      var cardW = Math.min(430, hostRect.width - 16);
      card.style.width = cardW + 'px';
      var left = aRect.left - hostRect.left + aRect.width / 2 - cardW / 2;
      left = Math.max(8, Math.min(left, hostRect.width - cardW - 8));
      card.style.left = left + 'px';
      card.style.top = (aRect.bottom - hostRect.top + 12) + 'px';
      return true;
    }
    function hidePopCard() {
      var card = document.querySelector('.showcase-popcard');
      if (card) card.remove();
      document.querySelectorAll('.showcase-spine.is-open').forEach(function (el) { el.classList.remove('is-open'); });
    }
    window.__fillShowcaseAsideDefault = hidePopCard;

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
        if (typeof window.__selectShowcaseSeries === 'function') window.__selectShowcaseSeries(sm[1], { scroll: true });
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
      if (e.target.closest && e.target.closest('.showcase-popcard-close')) { hidePopCard(); return; }
      if (!(e.target.closest && (e.target.closest('.showcase-popcard') || e.target.closest('.showcase-spine')))) hidePopCard();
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
    detail.addEventListener('click', function (e) {
      if (e.target === detail || (e.target.classList && e.target.classList.contains('detail-backdrop'))) closeToShelf();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && detail.classList.contains('open')) closeToShelf(); });
    window.addEventListener('hashchange', route);
    route();
  }

  function isHiddenShelfBook(b) {
    return !b ||
      (b.series && b.series.id === 'archive') ||
      String(b.title || '').indexOf('廢稿') >= 0 ||
      (Array.isArray(b.tags) && b.tags.indexOf('廢稿') >= 0);
  }

  /* ---------- 個人網站首頁分館預覽 ---------- */
  function renderHome(series) {
    var publicSeries = series.filter(function (s) { return s.id !== 'archive'; });
    var miniCovers = document.getElementById('home-novel-covers');
    if (miniCovers) {
      miniCovers.innerHTML = publicSeries.map(function (s) {
        return '<a class="pavilion-cover" href="' + esc(SHELF_URL + '#s=' + s.id) + '" title="' + esc(s.title + '（' + s.english + '）') + '">' +
          '<img src="' + esc(COVER_DIR + s.cover) + '" alt="' + esc(s.title) + ' 書封" loading="lazy" onerror="this.onerror=null;this.src=\'' + COVER_DIR + 'cover-placeholder.svg\'">' +
        '</a>';
      }).join('');
    }
  }

  /* ---------- 小說創作展示櫃 ---------- */
  function renderShelf(series) {
    mergeSubBooks(series);
    var publicSeries = series.filter(function (s) { return s.id !== 'archive'; });
    /* 6 大系列精裝 SVG 書封展示 + 下方互動簡介卡 */
    var svgGrid = document.getElementById('series-svg-grid');
    var introStage = document.getElementById('series-intro-stage');
    var seriesById = {};
    series.forEach(function (s) { seriesById[s.id] = s; });

    /* 展示櫃只保留一層書目：依類型列出作品，點書名開精簡詳情；
       世界觀、人物、關係圖與閱讀順序細節統一收進各系列 WIKI。 */
    function showcaseBookListHtml(s) {
      var order = ['本傳', '本傳・後傳', '前傳', '外傳', '黑街', '後傳', '番外', '特典', '委託合集'];
      var groups = {};
      s.books.forEach(function (b) {
        if (b.kind === '本傳' && s.books.some(function (x) { return x.kind === '本傳分冊' || x.kind === '本傳階段'; })) return;
        var key = (b.kind === '本傳分冊' || b.kind === '本傳階段') ? '本傳' : (b.kind || '其他');
        if (!groups[key]) groups[key] = [];
        groups[key].push(b);
        if (order.indexOf(key) < 0) order.push(key);
      });
      var tn = TREE_NAME[s.id] || s.title;
      function rowHtml(b) {
        var title = String(b.title).replace(/^[^｜]*｜/, '').trim();
        var badges = [];
        if (b.r18) badges.push('<span class="row-badge is-r18">R18</span>');
        (b.orients || []).forEach(function (t) { badges.push('<span class="row-badge is-' + esc(String(t).toLowerCase()) + '">' + esc(t) + '</span>'); });
        if (b.recommended) badges.push('<span class="row-badge is-rec">推薦</span>');
        if (b.planned) badges.push('<span class="row-badge">規劃中</span>');
        var tags = (b.tags || []).slice(0, 4).map(function (t) { return '#' + t; }).join(' ');
        return '<button class="showcase-book-row" type="button" data-book="' + esc(b.id) + '">' +
          '<span class="row-main">' + badges.join('') + esc((b.volNo ? displayNo(b.volNo) + ' ' : '') + title) + '</span>' +
          (tags ? '<small>' + esc(tags) + '</small>' : '') + '</button>';
      }
      return '<div class="showcase-booklist" id="showcase-booklist">' +
        '<p class="showcase-book-hint">點選分類逐層展開，每一冊都站在書架上；長篇本傳依部別分組。點書脊開啟詳情：</p>' +
        order.filter(function (key) { return groups[key] && groups[key].length; }).map(function (key) {
          var books = groups[key];
          var inner;
          if (key === '本傳' && books.some(function (b) { return b.stage; })) {
            var stages = [], byStage = {};
            books.forEach(function (b) { var st = b.stage || '本傳'; if (!byStage[st]) { byStage[st] = []; stages.push(st); } byStage[st].push(b); });
            inner = stages.map(function (st) {
              return '<details class="showcase-book-subgroup"><summary>' + esc(st) +
                '<span class="showcase-book-group-range">' + byStage[st].length + ' 冊</span></summary>' +
                '<div class="showcase-spine-shelf">' + sortByNo(byStage[st]).map(function (b) { return spineHtml(b, 'showcase-spine', true); }).join('') + '</div><div class="shelf-plank showcase-plank"></div></details>';
            }).join('');
          } else {
            inner = '<div class="showcase-spine-shelf">' + sortByNo(books).map(function (b) { return spineHtml(b, 'showcase-spine', true); }).join('') + '</div><div class="shelf-plank showcase-plank"></div>';
          }
          return '<details class="showcase-book-group">' +
            '<summary><span class="showcase-book-group-title">' + esc(tn + key) + '</span>' +
            '<span class="showcase-book-group-range">' + books.length + ' 冊</span></summary>' + inner + '</details>';
        }).join('') +
        (NO_WIKI_MAP[s.id] ? '' : '<p class="showcase-book-note">想看世界觀、人物與完整閱讀順序，請前往系列 WIKI。</p>') + '</div>';
    }

    function showcaseActionsHtml(s) { return ''; }

    /* 簡介舞台右側 WIKI 入口卡；雪櫻與費南伊連不顯示 */
    function stageWikiEntryHtml(s, logoSrc, tn) {
      if (NO_WIKI_MAP[s.id]) return '';
      var logo = logoSrc
        ? '<img class="stage-wiki-entry-logo" src="' + esc(logoSrc) + '" alt="' + esc(s.title) + '系列印象 LOGO" loading="lazy" onerror="this.onerror=null;this.src=\'' + COVER_DIR + 'cover-placeholder.svg\'">'
        : '';
      if (WIKI_LINKS[s.id]) {
        return '<a class="stage-wiki-entry" href="' + esc(root + WIKI_LINKS[s.id].href) + '" aria-label="進入' + esc(WIKI_LINKS[s.id].name) + ' WIKI">' + logo +
          '<span class="stage-wiki-entry-btn">' + esc((CFG.wiki && CFG.wiki.buttonLabel) || '前往 WIKI →') + '</span>' +
        '</a>';
      }
      return '<aside class="stage-wiki-entry is-soon" aria-label="' + esc(tn) + ' WIKI 建置中">' + logo +
        '<span class="stage-wiki-entry-desc">作品 WIKI 建置中</span>' +
      '</aside>';
    }

    /* 點系列卡：該系列書架出現在簡介下方 */
    function seriesShelfHtml(s) {
      var hasParts = s.books.some(function (b) { return b.kind === '本傳分冊' || b.kind === '本傳階段'; });
      var books = s.books.filter(function (b) { return !(hasParts && b.kind === '本傳') && b.kind !== '委託合輯'; });
      var order = ['本傳', '本傳・後傳', '前傳', '外傳', '黑街', '後傳', '番外', '特典', '委託合集'];
      var groups = {};
      books.forEach(function (b) {
        var key = (s.id === 'bride' && (b.kind === '本傳' || b.kind === '後傳')) ? '本傳・後傳'
          : ((b.stage && b.stage.indexOf('黑街') >= 0) ? '黑街'
          : ((b.kind === '委託合輯') ? '委託合集' : ((b.kind === '本傳分冊' || b.kind === '本傳階段' || b.kind === '本傳') ? '本傳' : (b.kind || '其他'))));
        if (!groups[key]) groups[key] = [];
        groups[key].push(b);
        if (order.indexOf(key) < 0) order.push(key);
      });
      if (s.id === 'archive') {
        var all = books.slice().sort(function (a, b) { return (b.words || 0) - (a.words || 0); });
        return '<div class="series-shelf"><p class="wall-layer-head">📚 ' + esc(s.title) + '</p>' +
          '<div class="wall-layer"><div class="wall-seg" style="flex:1 1 0"><span class="wall-seg-label">依字數排序</span>' +
          '<div class="wall-seg-books">' + all.map(function (b) { return spineHtml(b, 'wall-spine', true); }).join('') + '</div></div></div>' +
          '<div class="shelf-plank wall-plank"></div></div>';
      }
      var segs = order.filter(function (k) { return groups[k] && groups[k].length; })
        .map(function (k) { return { label: k, books: groups[k] }; });
      var merged = [];
      segs.forEach(function (seg) {
        var prev = merged[merged.length - 1];
        if (prev && prev.books.length === 1 && seg.books.length === 1) {
          prev.label += '・' + seg.label;
          prev.books = prev.books.concat(seg.books);
        } else merged.push({ label: seg.label, books: seg.books.slice() });
      });
      var mainCount = merged.filter(function (x) { return x.label === '本傳'; })
        .reduce(function (n, x) { return n + x.books.length; }, 0);
      var layers = mainCount >= 12
        ? [merged.filter(function (x) { return x.label === '本傳'; }),
           merged.filter(function (x) { return x.label !== '本傳'; })].filter(function (l) { return l.length; })
        : [merged];
      return '<div class="series-shelf">' + layers.map(function (layer) {
        var head = esc(SERIES_SHORT[s.id] || '✦') + ' ' + esc(s.title) + '・' +
          esc(layer.map(function (x) { return x.label === '黑街' ? '黑街二部曲' : x.label; }).join('・'));
        return '<p class="wall-layer-head">' + head + '</p>' +
          '<div class="wall-layer">' + layer.map(function (seg) {
            return '<div class="wall-seg" style="flex:' + seg.books.length + ' 1 0">' +
              '<span class="wall-seg-label">' + esc(seg.label === '黑街' ? '黑街二部曲' : seg.label) + '</span>' +
              '<div class="wall-seg-books">' + sortByNo(seg.books).map(function (b) { return spineHtml(b, 'wall-spine', true); }).join('') + '</div></div>';
          }).join('<div class="wall-bookend" aria-hidden="true"></div>') +
          '</div><div class="shelf-plank wall-plank"></div>';
      }).join('') + '</div>';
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
        '<div class="stage-inner">' +
        '<div class="stage-top' + (NO_WIKI_MAP[s.id] ? ' stage-top-single' : '') + '">' +
        '<div class="stage-top-main">' +
        '<div class="stage-head">' +
          '<div>' +
            '<span class="stage-en">' + esc(s.english) + '</span>' +
            '<div class="stage-title-row">' +
              '<span class="stage-title-icon" aria-hidden="true">' + esc({ bluemoon: '☾', requiem: '♪', nandu: '♜', bride: '🌹', cantis: '🌸', hades: '🪶' }[s.id] || '✦') + '</span>' +
              '<h3 id="stage-title-' + esc(s.id) + '">' + esc(s.title) + '</h3>' +
              '<span class="stage-status">' + esc(String(s.status || '').split('・')[0]) + '・' + esc(S.wordLabel(s.total)) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        (s.commission ? '<div class="commission-note"><strong>委託作品</strong>｜' + esc(s.commission) + '（大綱與世界觀設定屬原作所有，由森千琉負責小說撰寫）</div>' : '') +
        (s.hook ? '<p class="stage-hook">「' + esc(s.hook) + '」</p>' : '') +
        '<p class="stage-desc">' + S.inline(s.body.split('\n')[0] || '') + '</p>' +
        '<div class="chips" style="margin-top:.7rem">' +
          seriesAttrChips(s) +
        '</div>' +
        '</div>' +
        stageWikiEntryHtml(s, logoSrc, tn) +
        '</div>' +
        showcaseActionsHtml(s) +
        seriesShelfHtml(s) +
        '</div>';

      if (window.__fillShowcaseAsideDefault) window.__fillShowcaseAsideDefault();
      introStage.classList.remove('stage-in');
      void introStage.offsetWidth;
      introStage.classList.add('stage-in');
      if (opts && opts.scroll) {
        introStage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    window.__selectShowcaseSeries = selectSeries;

    if (svgGrid && introStage) {
      var disp = CFG.seriesDisplay || {};
      var fixedIds = disp.fixedFirst || [];
      var cardSeries = series.filter(function (s) { return s.id !== 'archive'; });
      var fixedPart = fixedIds.map(function (id) { return seriesById[id]; }).filter(Boolean);
      var restPart = cardSeries.filter(function (s) { return fixedIds.indexOf(s.id) < 0; });
      if (disp.shuffleRest) { var seed = new Date().toISOString().slice(0, 10).split('').reduce(function (a, c) { return a * 31 + c.charCodeAt(0); }, 7); restPart.sort(function (a, b) { var ha = (seed ^ (a.id.charCodeAt(0) * 2654435761)) >>> 0, hb = (seed ^ (b.id.charCodeAt(0) * 2654435761)) >>> 0; return ha - hb; }); }
      svgGrid.innerHTML = fixedPart.concat(restPart).map(function (s) { var idx = series.indexOf(s);
        var idxNo = idx < 9 ? '0' + (idx + 1) : String(idx + 1);
        var tier = s.total >= 100 ? '長篇' : (s.total >= 40 ? '中長篇' : (s.total >= 15 ? '中篇' : '短篇'));
        var tierCls = { '長篇': 'is-long', '中長篇': 'is-mlong', '中篇': 'is-medium', '短篇': 'is-short' }[tier];
        var statusShort = String(s.status || '').split('・')[0];
        return '<button class="series-svg-card" type="button" role="tab" ' +
          'data-select-series="' + esc(s.id) + '" aria-selected="false" tabindex="-1" ' +
          'style="--card-c:' + esc(s.color) + '">' +
          '<div class="sv-cover-wrap">' +
            '<img src="' + esc(COVER_DIR + s.cover) + '" alt="' + esc(s.title) + ' 精裝 SVG 書封">' +
            (s.commission
              ? '<span class="sv-tag-ribbon is-commission">委託</span>'
              : '<span class="sv-tag-ribbon ' + tierCls + '">' + esc(tier) + '</span>') +
            (statusShort ? '<span class="sv-status-seal' + (statusShort === '完結' ? ' is-done' : '') + '" aria-label="狀態：' + esc(statusShort) + '">' + esc(statusShort) + '</span>' : '') +
          '</div>' +
          '<div class="sv-meta">' +
            '<span class="sv-meta-top">' +
              '<span class="sv-series-no">系列 ' + idxNo + '</span>' +
              ((orientLabel(s) || s.orients[0]) ? '<span class="sv-cover-meta">' + esc(orientLabel(s) || s.orients[0]) + '</span>' : '') +
            '</span>' +
            '<span class="sv-meta-title">' +
              '<span class="sv-title">' + esc(s.title) + '</span>' +
            '</span>' +
          '</div>' +
        '</button>';
      }).join('');

      svgGrid.addEventListener('click', function (e) {
        var card = e.target.closest && e.target.closest('.series-svg-card[data-select-series]');
        if (card) selectSeries(card.getAttribute('data-select-series'), { scroll: true });
      });

      introStage.addEventListener('click', function (e) {
        var toggle = e.target.closest && e.target.closest('[data-toggle-booklist]');
        if (!toggle) return;
        var list = introStage.querySelector('#showcase-booklist');
        if (!list) return;
        var open = list.hidden;
        list.hidden = !open;
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.textContent = open ? '收起書目' : '查看書目';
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

    /* 分類挑書書架：本傳入口區＋篇幅三區，委託獨立，推薦改徽章 */
    var picksRow = document.getElementById('shelf-picks');
    if (picksRow) {
      /* 分類規則：委託系列書目只進委託區；本傳總覽進「本傳・從這裡開始」入口區；
         本傳分冊／本傳階段折疊進本傳總覽，不在分類書架單獨陳列（分冊收在上方系列書目，
         避免讀者跳冊閱讀）；其餘獨立作（前傳／外傳／後傳／番外／特典）依字數（萬字）
         分長篇 ≥10／中篇 3–10／短篇 <3。字數缺漏（皆為規劃中）沿用既有歸類：
         藍月後傳（中位數約 3.8 萬）→ 中篇；南都前傳／外傳／後傳（既有外傳約 0.6–1.6 萬）→ 短篇；
         其餘前傳／外傳／番外／特典 → 短篇。 */
      function classifyBook(b) {
        if (b.series.commission) return 'commission';
        if (b.kind === '本傳分冊' || b.kind === '本傳階段') return null;
        if (b.stage && b.stage.indexOf('黑街') >= 0) return null; /* 黑街二部曲獨立分段，不進分類挑書 */
        if (b.words >= 10) return 'long';
        if (b.words >= 3) return 'medium';
        if (b.words > 0) return 'short';
        if (b.kind === '後傳' && b.series.id !== 'nandu') return 'medium';
        return 'short';
      }

      var zoneBooks = { long: [], medium: [], short: [], commission: [] };
      publicSeries.forEach(function (s) {
        s.books.forEach(function (b) {
          if (isHiddenShelfBook(b)) return;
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
      function spinesOf(books) {
        return books.filter(function (b) { return b.kind !== '本傳'; }).map(function (b) { return spineHtml(b, 'bookend-spine', true); }).join('');
      }
      function zoneBody(books) { return mainEntriesHtml(books) + spinesOf(books); }
      function longBody() {
        return '<div class="long-layout">' +
          '<div class="long-series"><p class="long-col-label">系列本傳・挑一個世界</p><div class="long-series-grid">' +
          mainEntriesHtml(zoneBooks.long.filter(function (b) { return b.series.id !== 'cantis'; })) + '</div></div>' +
          '<div class="long-divider" aria-hidden="true"></div>' +
          '<div class="long-standalone"><p class="long-col-label">獨立作・可單獨閱讀</p><div class="long-standalone-books">' +
          spinesOf(zoneBooks.long) + '</div></div></div>';
      }
      function commissionBody() {
        return zoneBooks.commission.map(function (b) {
          return b.isMain ? faceHtml(b, null, 'bookend-face') : spineHtml(b, 'bookend-spine', true);
        }).join('');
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
      function mainEntriesHtml(books) {
        return books.filter(function (b) { return b.kind === '本傳'; }).map(function (b) {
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

      /* 全書牆：一個系列一層（上限 18 冊，超過依分類拆層），本傳／外傳／後傳書擋區隔，永遠一行不換行 */
      function wallBooksOf(s) {
        var hasParts = s.books.some(function (b) { return b.kind === '本傳分冊' || b.kind === '本傳階段'; });
        return s.books.filter(function (b) { return !isHiddenShelfBook(b) && !(hasParts && b.kind === '本傳'); });
      }
      function wallSegments(s) {
        var order = ['本傳', '本傳・後傳', '前傳', '外傳', '黑街', '後傳', '番外', '特典', '委託合集'];
        var groups = {};
        wallBooksOf(s).forEach(function (b) {
          var key = (s.id === 'bride' && (b.kind === '本傳' || b.kind === '後傳')) ? '本傳・後傳'
            : ((b.stage && b.stage.indexOf('黑街') >= 0) ? '黑街'
            : ((b.kind === '委託合輯') ? '委託合集' : ((b.kind === '本傳分冊' || b.kind === '本傳階段' || b.kind === '本傳') ? '本傳' : (b.kind || '其他'))));
          if (!groups[key]) groups[key] = [];
          groups[key].push(b);
          if (order.indexOf(key) < 0) order.push(key);
        });
        if (s.id === 'archive') return [{ label: '舊稿與短篇', books: wallBooksOf(s).slice().sort(function (a, b) { return (b.words || 0) - (a.words || 0); }) }];
        var segs = order.filter(function (k) { return groups[k] && groups[k].length; })
          .map(function (k) { return { label: k, books: groups[k] }; });
        /* 連續各只有 1 本的分類不切段，合併成一段（如安魂曲外傳＋番外） */
        var merged = [];
        segs.forEach(function (seg) {
          var prev = merged[merged.length - 1];
          if (prev && prev.books.length === 1 && seg.books.length === 1) {
            prev.label += '・' + seg.label;
            prev.books = prev.books.concat(seg.books);
          } else merged.push({ label: seg.label, books: seg.books.slice() });
        });
        return merged;
      }
      /* 同一個書架連續排滿：系列間大書擋、分類間小書擋；黑街單獨一列 */
      function wallHtml() {
        var max = window.innerWidth < 700 ? 10 : 18;
        /* 排法：大系列本傳一層、非本篇一層；小系列整套打包，一層最多兩個系列 */
        var layers = [];
        var packLayer = [], packCount = 0, packSeries = 0;
        function flushPack() { if (packLayer.length) layers.push(packLayer); packLayer = []; packCount = 0; packSeries = 0; }
        publicSeries.forEach(function (s) {
          var segs = wallSegments(s).map(function (seg, i) {
            return { series: s, label: seg.label, books: seg.books, seriesStart: i === 0 };
          });
          var mainSegs = segs.filter(function (x) { return x.label === '本傳'; });
          var mainCount = mainSegs.reduce(function (n, x) { return n + x.books.length; }, 0);
          var total = segs.reduce(function (n, x) { return n + x.books.length; }, 0);
          if (mainCount >= 12) {
            flushPack();
            layers.push(mainSegs);
            var nonMain = segs.filter(function (x) { return x.label !== '本傳'; });
            if (nonMain.length) layers.push(nonMain);
            return;
          }
          if (packCount > 0 && s.id !== 'archive' && (packSeries >= 2 || packCount + total > max)) flushPack(); /* 舊稿與短篇可作第三個系列同列 */
          segs.forEach(function (x) { packLayer.push(x); });
          packCount += total;
          packSeries += 1;
        });
        flushPack();
        return '<section class="book-wall" aria-label="全書牆">' +
          '<div class="book-wall-head"><h3>全書牆</h3><p>所有作品都在同一個書架上；大書擋分系列、小書擋分本傳／外傳／後傳，非本篇放一起。點書脊開書頁，×／空白處／ESC 關閉。</p></div>' +
          layers.map(function (layer) {
            var solo = layer.length === 1 && layer[0].solo;
            var headParts = [], seenSeries = {};
            layer.forEach(function (seg) {
              if (!seenSeries[seg.series.id]) { seenSeries[seg.series.id] = []; headParts.push({ s: seg.series, labels: seenSeries[seg.series.id] }); }
              seenSeries[seg.series.id].push(seg.label === '黑街' ? '黑街二部曲' : seg.label);
            });
            var head = headParts.map(function (h) {
              var lb = h.labels.filter(function (x) { return x !== h.s.title; }); return esc(SERIES_SHORT[h.s.id] || '✦') + ' ' + esc(h.s.title) + (lb.length ? '・' + esc(lb.join('・')) : '');
            }).join('　＋　');
            return '<p class="wall-layer-head">' + head + '</p>' +
              '<div class="wall-layer' + (solo ? ' wall-layer-solo' : '') + '">' + layer.map(function (seg) {
              var bookend = seg.seriesStart
                ? '<div class="wall-series-bookend" style="--wall-c:' + esc(seg.series.color) + '" aria-label="' + esc(seg.series.title) + '"><span class="wall-bookend-icon" aria-hidden="true">' + esc(SERIES_SHORT[seg.series.id] || '✦') + '</span><span class="wall-bookend-name">' + esc(seg.series.title) + '</span></div>'
                : '';
              return bookend + '<div class="wall-seg" style="flex:' + seg.books.length + ' 1 0">' +
                '<span class="wall-seg-label">' + esc(seg.label === '黑街' ? '黑街二部曲' : seg.label) + '</span>' +
                '<div class="wall-seg-books">' + sortByNo(seg.books).map(function (b) { return spineHtml(b, 'wall-spine', true); }).join('') + '</div></div>';
            }).join('<div class="wall-bookend" aria-hidden="true"></div>') + '</div><div class="shelf-plank wall-plank"></div>';
          }).join('') + '</section>';
      }
      if (!document.querySelector('.book-wall')) picksRow.insertAdjacentHTML('beforebegin', wallHtml());

      /* 分類挑書改篩選列：篇幅＋性向＋推薦，即時篩書脊 */
      var pickState = { zone: 'all', orient: '', rec: true, r18: false }; /* 一開始先展現推薦作品 */
      var pickBooks = [];
      /* 篩選時本傳分冊算同一本：藍月01–17、南都01–05、安息01–04 各以本傳總覽一張卡代表；黑街二部曲獨立一張 */
      publicSeries.forEach(function (s) {
        var hasParts = s.books.some(function (b) { return b.kind === '本傳分冊' || b.kind === '本傳階段'; });
        var blackStreetAdded = false;
        s.books.forEach(function (b) {
          if (isHiddenShelfBook(b)) return;
          var isPart = b.kind === '本傳分冊' || b.kind === '本傳階段';
          var isBlackStreet = b.stage && b.stage.indexOf('黑街') >= 0;
          if (hasParts && isPart && !isBlackStreet) return;
          if (isBlackStreet) {
            if (blackStreetAdded) return;
            blackStreetAdded = true;
            b = Object.assign({}, b, { _pickTitle: '黑街二部曲' });
          }
          pickBooks.push(b);
        });
      });
      function pickZone(b) {
        if (b.series.commission) return 'commission';
        if (b.words >= 10) return 'long';
        if (b.words >= 3) return 'medium';
        if (b.words > 0) return 'short';
        if (b.kind === '後傳' && b.series.id !== 'nandu') return 'medium';
        return 'short';
      }
      function pickChip(group, val, label) {
        var on = group === 'rec' ? pickState.rec : (group === 'r18' ? pickState.r18 : pickState[group] === val);
        return '<button type="button" class="pick-chip' + (on ? ' on' : '') + '" data-pick-group="' + group + '" data-pick-val="' + val + '">' + label + '</button>';
      }
      function renderPicks() {
        var list = pickBooks.filter(function (b) {
          if (pickState.zone !== 'all' && pickZone(b) !== pickState.zone) return false;
          if (pickState.orient && b.orients.indexOf(pickState.orient) < 0) return false;
          if (pickState.rec && !b.recommended) return false;
          if (pickState.r18 && !b.r18) return false;
          return true;
        });
        picksRow.innerHTML =
          '<div class="pick-filters" role="group" aria-label="挑書篩選">' +
            pickChip('zone', 'all', '篇幅不限') + pickChip('zone', 'long', '長篇') + pickChip('zone', 'medium', '中篇') +
            pickChip('zone', 'short', '短篇') + pickChip('zone', 'commission', '委託') +
            '<span class="pick-sep" aria-hidden="true"></span>' +
            pickChip('orient', '', '性向不限') + pickChip('orient', 'BG', 'BG') + pickChip('orient', 'BL', 'BL') + pickChip('orient', 'GL', 'GL') +
            '<span class="pick-sep" aria-hidden="true"></span>' + pickChip('rec', '1', '★ 推薦') + pickChip('r18', '1', '🔞 R18') +
            '<span class="pick-count">' + list.length + ' 冊</span></div>' +
          '<div class="pick-cards">' + (list.length
            ? list.map(function (b) {
                var zoneLabel = { long: '長篇', medium: '中篇', short: '短篇', commission: '委託' }[pickZone(b)];
                var isCom = b.kind === '委託合輯';
                return '<button type="button" class="pick-card" data-book="' + esc(b.id) + '" aria-label="' + esc(b.title) + '">' +
                  '<span class="pick-card-cover"><img src="' + esc(COVER_DIR + (isCom && b.cover ? b.cover : b.series.cover)) + '" data-hover="' + esc(COVER_DIR + (b.cover || b.series.cover)) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + COVER_DIR + 'cover-placeholder.svg\'">' +
                  (b.recommended ? '<span class="face-rec">推薦</span>' : '') + '</span>' +
                  '<span class="pick-card-title">' + esc(b._pickTitle || shortTitle(b.title)) + '</span>' +
                  '<span class="pick-card-meta">' + esc([isCom ? '委託合集' : b.series.title, isCom ? '' : (b.orients || []).join('/'), zoneLabel, b.planned ? '規劃中' : S.wordLabel(b.words)].filter(Boolean).join(' · ')) + '</span></button>';
              }).join('')
            : '<p class="pick-empty">這個組合沒有書，換個篩選看看。</p>') + '</div>';
      }
      picksRow.addEventListener('click', function (e) {
        var chip = e.target.closest && e.target.closest('[data-pick-group]');
        if (!chip) return;
        var g = chip.getAttribute('data-pick-group'), v = chip.getAttribute('data-pick-val');
        if (g === 'rec') pickState.rec = !pickState.rec;
        else if (g === 'r18') { pickState.r18 = !pickState.r18; if (pickState.r18) pickState.rec = false; }
        else { pickState[g] = v; pickState.rec = false; } /* 點分類自動取消推薦，否則看不到推薦以外 */
        renderPicks();
      });
      renderPicks();
    }

    initHubTabs();
    initDetailDrawer(series, false);
    if (window.__fillShowcaseAsideDefault) window.__fillShowcaseAsideDefault();
  }

  function fail(err) {
    var t = document.getElementById('load-error');
    if (t) { t.hidden = false; t.textContent = '作品資料讀取失敗（' + err.message + '）。請透過網站網址開啟，而不是直接開啟本機檔案。'; }
  }

  if (document.getElementById('series-svg-grid')) {
    S.load(root + 'content/works.md').then(function (md) {
      renderShelf(S.parseWorks(md));
    }).catch(fail);
  } else {
    S.load(root + 'content/works.md').then(function (md) {
      renderHome(S.parseWorks(md));
    }).catch(fail);
  }

  window.ShelfKit = { shortTitle: shortTitle };
})();
