/* 森千琉官網・關於我互動模組（左頭像名片＋2系列書封輪播＋atlas/data 時間軸＋委託設定） */
(function () {
  var DEFAULT_GROUPS = [
    { id: '2026-plus', label: '2026 以後', min: 2026, max: null },
    { id: '2021-2025', label: '2025-2021', min: 2021, max: 2025 },
    { id: '2016-2020', label: '2020-2016', min: 2016, max: 2020 },
    { id: 'pre-2015', label: '2015 以前', min: null, max: 2015 }
  ];

  var DEFAULT_SERIES_ORDER = [
    '藍月傳說',
    '南都冒險譚',
    '獻給人偶的安魂曲',
    '費南伊連的新娘',
    '坎提西諾爾',
    '冥王的契約渡鴉',
    '委託合集',
    '舊稿與短篇'
  ];

  var state = {
    seriesTab: 'completed',
    carouselPage: 0,
    items: [],
    groups: [],
    groupId: '2026-plus',
    series: 'all',
    sourceInfo: ''
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function cloneGroups(arr) {
    return (arr || []).map(function (g) {
      return {
        id: g.id || ('g-' + Math.random().toString(36).slice(2, 7)),
        label: String(g.label || '未命名組別'),
        min: (g.min === '' || g.min == null || isNaN(Number(g.min))) ? null : Number(g.min),
        max: (g.max === '' || g.max == null || isNaN(Number(g.max))) ? null : Number(g.max)
      };
    });
  }

  function loadInitialGroups() {
    var dataGroups = window.ABOUT_TIMELINE_DATA && window.ABOUT_TIMELINE_DATA.groups;
    var cfg = window.SITE_CONFIG && window.SITE_CONFIG.about && window.SITE_CONFIG.about.timelineGroups;
    var base = (Array.isArray(dataGroups) && dataGroups.length)
      ? dataGroups
      : ((Array.isArray(cfg) && cfg.length) ? cfg : DEFAULT_GROUPS);
    return cloneGroups(base);
  }

  /* 1. 左頭像與認識我標籤區 */
  function initProfile() {
    var aboutCfg = (window.SITE_CONFIG && window.SITE_CONFIG.about) || {};
    var avImg = document.getElementById('about-avatar-img');
    var nameEl = document.getElementById('about-avatar-name');
    var subEl = document.getElementById('about-avatar-sub');
    var traitsEl = document.getElementById('about-traits');

    if (avImg && aboutCfg.avatar) avImg.src = aboutCfg.avatar;
    if (nameEl && aboutCfg.penname) nameEl.textContent = aboutCfg.penname;
    if (subEl && aboutCfg.subname) subEl.textContent = aboutCfg.subname;
    if (traitsEl && Array.isArray(aboutCfg.traits)) {
      traitsEl.innerHTML = aboutCfg.traits.map(function (t) {
        return '<div class="trait-item"><strong>' + esc(t.k) + '</strong><span>' + esc(t.v) + '</span></div>';
      }).join('');
    }
  }

  /* 2. 兩系列書封輪播區（已完成 / 待連載・創作中） */
  function getSeriesList() {
    var aboutCfg = (window.SITE_CONFIG && window.SITE_CONFIG.about) || {};
    var tabs = aboutCfg.seriesTabs || {};
    var list = tabs[state.seriesTab];
    return Array.isArray(list) ? list : [];
  }

  function renderCarousel() {
    var grid = document.getElementById('series-pair-grid');
    var pageInd = document.getElementById('carousel-page-indicator');
    var completedBtn = document.getElementById('tab-completed');
    var ongoingBtn = document.getElementById('tab-ongoing');
    if (!grid) return;

    var aboutCfg = (window.SITE_CONFIG && window.SITE_CONFIG.about) || {};
    var tabs = aboutCfg.seriesTabs || {};
    if (completedBtn) {
      completedBtn.classList.toggle('active', state.seriesTab === 'completed');
      completedBtn.setAttribute('aria-selected', state.seriesTab === 'completed');
      completedBtn.textContent = '已完成系列 (' + ((tabs.completed || []).length) + ')';
    }
    if (ongoingBtn) {
      ongoingBtn.classList.toggle('active', state.seriesTab === 'ongoing');
      ongoingBtn.setAttribute('aria-selected', state.seriesTab === 'ongoing');
      ongoingBtn.textContent = '待連載 / 創作中 (' + ((tabs.ongoing || []).length) + ')';
    }

    var list = getSeriesList();
    var perPage = 2;
    var totalPages = Math.max(1, Math.ceil(list.length / perPage));
    if (state.carouselPage >= totalPages) state.carouselPage = 0;
    if (state.carouselPage < 0) state.carouselPage = totalPages - 1;

    var start = state.carouselPage * perPage;
    var slice = list.slice(start, start + perPage);
    if (pageInd) pageInd.textContent = (state.carouselPage + 1) + ' / ' + totalPages;

    grid.innerHTML = slice.map(function (s) {
      return '<article class="series-cover-card">' +
        '<a class="series-cover-thumb" href="' + esc(s.href || '../shelf/') + '" aria-label="' + esc(s.title) + ' 書封">' +
          '<img src="' + esc(s.cover) + '" alt="' + esc(s.title) + ' 書封" decoding="async">' +
        '</a>' +
        '<div class="series-card-body">' +
          '<div class="series-title-row">' +
            '<h3 class="series-card-title">' + esc(s.title) + '</h3>' +
            '<span class="series-words-badge">' + esc(s.words) + '</span>' +
          '</div>' +
          '<div class="series-status-line">' + esc(s.status) + '</div>' +
          '<p class="series-card-desc">' + esc(s.desc) + '</p>' +
          '<div class="series-chip-row">' +
            (s.tags || []).map(function (tg) { return '<span class="series-chip">' + esc(tg) + '</span>'; }).join('') +
          '</div>' +
          '<div class="series-card-links">' +
            '<a href="' + esc(s.href || '../shelf/') + '">前往書架看書目 →</a>' +
            (s.wiki ? '<a href="' + esc(s.wiki) + '">系列 WIKI ↗</a>' : '') +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function bindCarouselEvents() {
    var cBtn = document.getElementById('tab-completed');
    var oBtn = document.getElementById('tab-ongoing');
    var prevBtn = document.getElementById('carousel-prev');
    var nextBtn = document.getElementById('carousel-next');

    if (cBtn) cBtn.addEventListener('click', function () { state.seriesTab = 'completed'; state.carouselPage = 0; renderCarousel(); });
    if (oBtn) oBtn.addEventListener('click', function () { state.seriesTab = 'ongoing'; state.carouselPage = 0; renderCarousel(); });
    if (prevBtn) prevBtn.addEventListener('click', function () {
      var list = getSeriesList();
      var total = Math.max(1, Math.ceil(list.length / 2));
      state.carouselPage = (state.carouselPage - 1 + total) % total;
      renderCarousel();
    });
    if (nextBtn) nextBtn.addEventListener('click', function () {
      var list = getSeriesList();
      var total = Math.max(1, Math.ceil(list.length / 2));
      state.carouselPage = (state.carouselPage + 1) % total;
      renderCarousel();
    });
  }

  /* 3. 每年度完成作品時間軸（4 大時代可編輯分組） */
  function itemInGroup(it, g) {
    if (!g) return true;
    if (g.min != null && it.year < g.min) return false;
    if (g.max != null && it.year > g.max) return false;
    return true;
  }

  function renderTimeline() {
    var yearWrap = document.getElementById('year-pills');
    var seriesWrap = document.getElementById('series-filters');
    var statsEl = document.getElementById('timeline-stats');
    var listEl = document.getElementById('timeline-list');
    if (!yearWrap || !listEl) return;

    var activeGroup = null;
    if (state.groupId !== 'all') {
      state.groups.forEach(function (g) { if (g.id === state.groupId) activeGroup = g; });
      if (!activeGroup && state.groups.length) {
        activeGroup = state.groups[0];
        state.groupId = activeGroup.id;
      }
    }

    var groupPillsHtml = state.groups.map(function (g) {
      var count = state.items.filter(function (it) { return itemInGroup(it, g); }).length;
      var active = state.groupId === g.id;
      return '<button type="button" class="year-pill' + (active ? ' active' : '') + '" data-group-id="' + esc(g.id) + '" aria-pressed="' + active + '">' + esc(g.label) + ' <span style="opacity:.78">(' + count + ')</span></button>';
    }).join('') +
      '<button type="button" class="year-pill' + (state.groupId === 'all' ? ' active' : '') + '" data-group-id="all" aria-pressed="' + (state.groupId === 'all') + '">全部 (' + state.items.length + ')</button>';
    yearWrap.innerHTML = groupPillsHtml;

    var seriesMap = {};
    state.items.forEach(function (it) {
      if (it.series) seriesMap[it.series] = true;
    });
    if (seriesWrap) {
      var orderList = (window.ABOUT_TIMELINE_DATA && Array.isArray(window.ABOUT_TIMELINE_DATA.seriesOrder))
        ? window.ABOUT_TIMELINE_DATA.seriesOrder
        : DEFAULT_SERIES_ORDER;
      var keys = Object.keys(seriesMap).sort(function (a, b) {
        var ia = orderList.indexOf(a);
        var ib = orderList.indexOf(b);
        if (ia < 0) ia = 999;
        if (ib < 0) ib = 999;
        return ia !== ib ? ia - ib : a.localeCompare(b, 'zh-Hant');
      });
      var sList = ['全部系列'].concat(keys);
      seriesWrap.innerHTML = sList.map(function (s, idx) {
        var val = idx === 0 ? 'all' : s;
        var active = state.series === val;
        return '<button type="button" class="series-pill' + (active ? ' active' : '') + '" data-series="' + esc(val) + '" aria-pressed="' + active + '">' + esc(s) + '</button>';
      }).join('');
    }

    var filtered = state.items.filter(function (it) {
      if (state.groupId !== 'all' && !itemInGroup(it, activeGroup)) return false;
      if (state.series !== 'all' && it.series !== state.series) return false;
      return true;
    });

    var gLabel = state.groupId === 'all' ? '歷年合計' : (activeGroup ? activeGroup.label : '');
    if (statsEl) {
      statsEl.innerHTML = (gLabel ? esc(gLabel) + '：' : '') + '共 <strong>' + filtered.length + '</strong> 篇完成作品' + (state.sourceInfo ? ' · <span style="opacity:.82">' + esc(state.sourceInfo) + '</span>' : '');
    }

    if (!filtered.length) {
      listEl.innerHTML = '<div class="timeline-item"><span class="tl-title">此時代組別或系列尚無公開完成作品紀錄，可點選上方其他年份組別查看。</span></div>';
      return;
    }

    var byYear = {}, yearsOrder = [];
    filtered.forEach(function (it) {
      if (!byYear[it.year]) { byYear[it.year] = []; yearsOrder.push(it.year); }
      byYear[it.year].push(it);
    });
    yearsOrder.sort(function (a, b) { return b - a; });

    var links = (window.SITE_CONFIG && window.SITE_CONFIG.news && window.SITE_CONFIG.news.links) || {};
    listEl.innerHTML = yearsOrder.map(function (yr) {
      var arr = byYear[yr];
      return '<div class="year-bucket">' +
        '<div class="year-bucket-head"><span>' + esc(yr) + ' 年</span><span class="year-bucket-count">' + arr.length + ' 篇</span></div>' +
        '<ul class="year-items-ul">' +
          arr.map(function (it) {
            var dateText = it.month && it.month > 0 ? (it.year + ' 年 ' + it.month + ' 月') : (it.year + ' 年');
            var link = '';
            Object.keys(links).forEach(function (k) { if (!link && it.title.indexOf(k) >= 0) link = links[k]; });
            var titleHtml = link
              ? '<a class="tl-title" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(it.title) + ' ↗</a>'
              : '<span class="tl-title">' + esc(it.title) + '</span>';
            return '<li class="timeline-item"><div class="tl-main"><time class="tl-date" datetime="' + esc(it.date || String(it.year)) + '">' + esc(dateText) + '</time>' + titleHtml + '</div><span class="tl-series">' + esc(it.series || '作品') + '</span></li>';
          }).join('') +
        '</ul></div>';
    }).join('');
  }

  function bindTimelineEvents() {
    var yearWrap = document.getElementById('year-pills');
    var seriesWrap = document.getElementById('series-filters');

    if (yearWrap) yearWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-group-id]');
      if (!btn) return;
      state.groupId = btn.getAttribute('data-group-id');
      renderTimeline();
    });
    if (seriesWrap) seriesWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-series]');
      if (!btn) return;
      state.series = btn.getAttribute('data-series');
      renderTimeline();
    });
  }

  function initTimeline() {
    state.groups = loadInitialGroups();
    state.groupId = state.groups[0] ? state.groups[0].id : 'all';
    bindTimelineEvents();
    if (!window.SheetTimeline) return;
    window.SheetTimeline.load({ basePath: '../' }).then(function (res) {
      state.items = res.items || [];
      state.sourceInfo = res.liveCount > 0 ? '已同步即時表單＋存目資料' : '資料來源：atlas/data';
      renderTimeline();
    });
  }

  /* 4. 委託設定讀取 */
  function initCommission() {
    var cfg = (window.SITE_CONFIG && window.SITE_CONFIG.commission) || null;
    if (!cfg) return;
    var badgeEl = document.getElementById('comm-badge');
    var sumEl = document.getElementById('comm-summary');
    var cliboEl = document.getElementById('comm-clibo-wrap');
    var itemsEl = document.getElementById('comm-items');
    var stepsEl = document.getElementById('comm-steps');

    if (badgeEl) {
      badgeEl.textContent = cfg.badge || (cfg.status === 'paused' ? '目前暫停接單' : '開放洽詢');
      badgeEl.classList.toggle('is-paused', cfg.status === 'paused');
    }
    if (sumEl && cfg.summary) sumEl.textContent = cfg.summary;
    if (cliboEl && cfg.clibo && cfg.clibo.url) {
      var cleanLabel = String(cfg.clibo.label || '前往 Clibo 委託頁').replace(/\s*↗\s*$/, '');
      cliboEl.innerHTML =
        '<a class="pub-bookplate" href="' + esc(cfg.clibo.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' +
            '<span class="pub-bookplate-kicker">CLIBO COMMISSION</span>' +
            '<span class="pub-bookplate-title">' + esc(cleanLabel) + '</span>' +
          '</span>' +
          '<span class="pub-bookplate-go">查看委託項目 ↗</span>' +
        '</a>';
    }
    if (itemsEl && Array.isArray(cfg.items)) {
      itemsEl.innerHTML = cfg.items.map(function (it) {
        return '<div class="comm-item-card"><strong>' + esc(it.title) + '</strong><p>' + esc(it.desc) + '</p></div>';
      }).join('');
    }
    if (stepsEl && Array.isArray(cfg.steps)) {
      stepsEl.innerHTML = cfg.steps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('');
    }
  }

  window.addEventListener('DOMContentLoaded', function () {
    initProfile();
    bindCarouselEvents();
    renderCarousel();
    initTimeline();
    initCommission();
  });
})();
