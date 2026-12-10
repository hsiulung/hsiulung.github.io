(function () {
  var data = window.PORTAL_DATA;
  if (!data || !data.maps) return;

  var tabsEl = document.getElementById('atlas-tabs');
  var worldIntroEl = document.getElementById('world-intro');
  var titleEl = document.getElementById('atlas-title');
  var subtitleEl = document.getElementById('atlas-subtitle');
  var counterEl = document.getElementById('atlas-counter');
  var prevBtn = document.getElementById('atlas-prev');
  var nextBtn = document.getElementById('atlas-next');
  var zoomBtn = document.getElementById('atlas-zoom');
  var rawBtn = document.getElementById('atlas-raw');
  var featuredTrigger = document.getElementById('atlas-featured-trigger');
  var featuredImg = document.getElementById('atlas-featured-img');
  var activeRegionEl = document.getElementById('atlas-active-region');
  var activeNameEl = document.getElementById('atlas-active-name');
  var activeMoodEl = document.getElementById('atlas-active-mood');
  var placesCountEl = document.getElementById('atlas-places-count');
  var placesGridEl = document.getElementById('atlas-places-grid');

  if (!tabsEl || !placesGridEl) return;

  var ALLOWED_SERIES = data.series.filter(function (s) { return s.id !== 'bride' && s.id !== 'cantis' && data.maps[s.id]; });
  var seriesOrder = ALLOWED_SERIES.map(function (s) { return s.id; });
  var seriesMap = {};
  ALLOWED_SERIES.forEach(function (s) { seriesMap[s.id] = s; });

  var params = new URLSearchParams(window.location.search);
  var initialId = params.get('series');
  var initialPlaceId = params.get('place');
  var currentId = (initialId && seriesMap[initialId]) ? initialId : seriesOrder[0];
  var activePlaceIdx = 0;
  var lightbox = null;
  var worldsById = {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderWorldIntro(id) {
    if (!worldIntroEl) return;
    var w = worldsById[id];
    var s = seriesMap[id];
    if (!w) {
      worldIntroEl.innerHTML = '<p style="margin:0;color:var(--ink-soft);">載入世界觀文字導覽中…</p>';
      return;
    }
    worldIntroEl.innerHTML =
      '<div class="world-intro-head">' +
        '<div>' +
          '<h2>' + escapeHtml(w.title) + '</h2>' +
          '<div class="chips" style="margin-top:.35rem;">' +
            (w.mood ? '<span class="chip genre">氛圍：' + escapeHtml(w.mood) + '</span>' : '') +
            (w.fit ? '<span class="chip">適合：' + escapeHtml(w.fit) + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<a class="btn-outline" style="height:32px;font-size:.82rem;" href="../shelf/#s=' + escapeHtml(id) + '">前往《' + escapeHtml(s ? s.title : id) + '》書架 →</a>' +
      '</div>' +
      '<div>' + w.html + '</div>';
  }

  function renderTabs() {
    tabsEl.innerHTML = ALLOWED_SERIES.map(function (s) {
      var active = s.id === currentId;
      return (
        '<button class="tab-btn" type="button" role="tab" ' +
          'aria-selected="' + (active ? 'true' : 'false') + '" ' +
          'data-series="' + escapeHtml(s.id) + '">' +
          escapeHtml(s.roman + ' · ' + s.title) +
        '</button>'
      );
    }).join('');
  }

  function getPlaces(cfg) {
    return Array.isArray(cfg.places) ? cfg.places : [];
  }

  function setFeaturedPlace(idx) {
    var cfg = data.maps[currentId];
    var places = getPlaces(cfg);
    if (!places.length) return;
    activePlaceIdx = ((idx % places.length) + places.length) % places.length;
    var p = places[activePlaceIdx];

    if (featuredImg) {
      featuredImg.src = p.image;
      featuredImg.alt = p.name + ' — ' + p.region;
    }
    if (activeRegionEl) activeRegionEl.textContent = p.region;
    if (activeNameEl) activeNameEl.textContent = p.name;
    if (activeMoodEl) activeMoodEl.textContent = p.mood;
    if (counterEl) counterEl.textContent = (activePlaceIdx + 1) + ' / ' + places.length;
    if (rawBtn) rawBtn.href = p.image;

    var cards = placesGridEl.querySelectorAll('.atlas-place-card');
    cards.forEach(function (card, cardIdx) {
      card.classList.toggle('is-active', cardIdx === activePlaceIdx);
    });

    if (window.history && window.history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set('series', currentId);
      url.searchParams.set('place', p.id);
      window.history.replaceState({}, '', url.toString());
    }
  }

  function initLightbox() {
    if (lightbox && typeof lightbox.destroy === 'function') {
      lightbox.destroy();
      lightbox = null;
    }
    if (typeof window.PhotoSwipeLightbox === 'undefined' || typeof window.PhotoSwipe === 'undefined') {
      return;
    }
    lightbox = new window.PhotoSwipeLightbox({
      gallery: '#atlas-places-grid',
      children: 'a.pswp-place-link',
      pswpModule: function () { return Promise.resolve(window.PhotoSwipe); },
      initialZoomLevel: 'fit',
      secondaryZoomLevel: 2,
      maxZoomLevel: 3,
      loop: true,
      bgOpacity: 0.92
    });
    lightbox.on('change', function () {
      if (lightbox.pswp && typeof lightbox.pswp.currIndex === 'number') {
        setFeaturedPlace(lightbox.pswp.currIndex);
      }
    });
    lightbox.init();
  }

  function openLightboxAt(idx) {
    if (lightbox && typeof lightbox.loadAndOpen === 'function') {
      lightbox.loadAndOpen(idx);
    } else {
      var cfg = data.maps[currentId];
      var p = getPlaces(cfg)[idx];
      if (p && p.image) window.open(p.image, '_blank', 'noopener');
    }
  }

  function loadSeriesMap(id, requestedPlaceId) {
    if (!seriesMap[id]) id = seriesOrder[0];
    var cfg = data.maps[id];
    if (!cfg) return;
    currentId = id;
    var places = getPlaces(cfg);

    if (titleEl) titleEl.textContent = cfg.title;
    if (subtitleEl) subtitleEl.textContent = cfg.subtitle || '';
    if (placesCountEl) placesCountEl.textContent = '共 ' + places.length + ' 處地點';

    placesGridEl.innerHTML = places.map(function (p, idx) {
      return (
        '<article class="atlas-place-card" data-place-idx="' + idx + '">' +
          '<a class="atlas-place-thumb pswp-place-link" ' +
             'href="' + escapeHtml(p.image) + '" ' +
             'data-pswp-width="' + (p.width || 1600) + '" ' +
             'data-pswp-height="' + (p.height || 1000) + '" ' +
             'data-pswp-caption="' + escapeHtml(p.name + '｜' + p.region + ' — ' + p.mood) + '" ' +
             'title="開啟燈箱縮放：' + escapeHtml(p.name) + '">' +
            '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
          '</a>' +
          '<button class="atlas-place-meta" type="button" data-select-place="' + idx + '">' +
            '<span class="atlas-place-region">' + escapeHtml(p.region) + '</span>' +
            '<strong>' + escapeHtml(p.name) + '</strong>' +
            '<span class="atlas-place-mood">' + escapeHtml(p.mood) + '</span>' +
          '</button>' +
        '</article>'
      );
    }).join('');

    var targetIdx = 0;
    if (requestedPlaceId) {
      for (var i = 0; i < places.length; i++) {
        if (places[i].id === requestedPlaceId) {
          targetIdx = i;
          break;
        }
      }
    }

    renderTabs();
    renderWorldIntro(currentId);
    setFeaturedPlace(targetIdx);
    initLightbox();
  }

  tabsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-series]');
    if (!btn) return;
    loadSeriesMap(btn.getAttribute('data-series'), null);
  });

  placesGridEl.addEventListener('click', function (e) {
    var selectBtn = e.target.closest('[data-select-place]');
    if (selectBtn) {
      setFeaturedPlace(parseInt(selectBtn.getAttribute('data-select-place'), 10) || 0);
      return;
    }
    var thumbLink = e.target.closest('a.pswp-place-link');
    if (thumbLink) {
      var card = thumbLink.closest('.atlas-place-card');
      if (card) {
        setFeaturedPlace(parseInt(card.getAttribute('data-place-idx'), 10) || 0);
      }
    }
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      setFeaturedPlace(activePlaceIdx - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      setFeaturedPlace(activePlaceIdx + 1);
    });
  }

  if (zoomBtn) {
    zoomBtn.addEventListener('click', function () {
      openLightboxAt(activePlaceIdx);
    });
  }

  if (featuredTrigger) {
    featuredTrigger.addEventListener('click', function () {
      openLightboxAt(activePlaceIdx);
    });
    featuredTrigger.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightboxAt(activePlaceIdx);
      }
    });
  }

  if (window.Site && typeof window.Site.load === 'function') {
    window.Site.load('../content/worlds.md').then(function (md) {
      var list = window.Site.parseWorlds(md);
      list.forEach(function (w) { worldsById[w.id] = w; });
      renderWorldIntro(currentId);
    }).catch(function () {
      if (worldIntroEl) {
        worldIntroEl.innerHTML = '<p style="margin:0;color:var(--ink-soft);">世界觀導覽讀取失敗，請透過網站網址瀏覽。</p>';
      }
    });
  }

  loadSeriesMap(currentId, initialPlaceId);
})();
