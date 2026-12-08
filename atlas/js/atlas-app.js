(function () {
  var data = window.PORTAL_DATA;
  if (!data || !data.maps || !window.L) return;

  var tabsEl = document.getElementById('atlas-tabs');
  var sheetsEl = document.getElementById('atlas-sheets');
  var titleEl = document.getElementById('atlas-title');
  var subtitleEl = document.getElementById('atlas-subtitle');
  var slotEl = document.getElementById('atlas-slot');
  var rawBtn = document.getElementById('atlas-raw');
  var resetBtn = document.getElementById('atlas-reset');
  var listEl = document.getElementById('landmark-list');

  var seriesOrder = data.series.map(function (s) { return s.id; });
  var params = new URLSearchParams(window.location.search);
  var initialId = params.get('series');
  var initialSheetId = params.get('sheet');
  var currentId = (initialId && data.maps[initialId]) ? initialId : seriesOrder[0];
  var currentSheetId = initialSheetId || null;

  var map = L.map('atlas-map', {
    crs: L.CRS.Simple,
    minZoom: -2,
    maxZoom: 3,
    zoomSnap: 0.25,
    attributionControl: false
  });

  var currentOverlay = null;
  var markerLayer = L.layerGroup().addTo(map);
  var currentBounds = null;
  var markerRefs = [];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getSheets(cfg) {
    if (Array.isArray(cfg.sheets) && cfg.sheets.length) return cfg.sheets;
    return [{
      id: 'overview',
      label: 'S0 導覽總圖',
      kind: 'S0 互動總圖',
      image: cfg.image,
      width: cfg.width || 1600,
      height: cfg.height || 1000,
      subtitle: cfg.subtitle,
      useSeriesPins: true
    }];
  }

  function renderTabs() {
    tabsEl.innerHTML = data.series.map(function (s) {
      var active = s.id === currentId;
      return (
        '<button class="tab-btn" type="button" role="tab" ' +
          'aria-selected="' + (active ? 'true' : 'false') + '" ' +
          'data-series="' + escapeHtml(s.id) + '">' +
          escapeHtml(s.title) +
        '</button>'
      );
    }).join('');
  }

  function renderSheets(sheets, activeSheetId) {
    if (!sheetsEl) return;
    sheetsEl.innerHTML = sheets.map(function (sh) {
      var active = sh.id === activeSheetId;
      return (
        '<button class="sheet-btn" type="button" role="tab" ' +
          'aria-selected="' + (active ? 'true' : 'false') + '" ' +
          'data-sheet="' + escapeHtml(sh.id) + '">' +
          '<span>' + escapeHtml(sh.label) + '</span>' +
          '<span class="sheet-kind">· ' + escapeHtml(sh.kind) + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function svgToLatLng(px, py, height) {
    return [height - py, px];
  }

  function loadSeriesMap(id, requestedSheetId) {
    var cfg = data.maps[id];
    if (!cfg) return;
    currentId = id;

    var sheets = getSheets(cfg);
    var activeSheet = sheets[0];
    if (requestedSheetId) {
      for (var i = 0; i < sheets.length; i++) {
        if (sheets[i].id === requestedSheetId) {
          activeSheet = sheets[i];
          break;
        }
      }
    }
    currentSheetId = activeSheet.id;

    titleEl.textContent = cfg.title + (sheets.length > 1 ? ' · ' + activeSheet.label : '');
    subtitleEl.textContent = activeSheet.subtitle || cfg.subtitle;
    if (slotEl) {
      slotEl.textContent = activeSheet.kind + ' · ' + (activeSheet.width || 1600) + '×' + (activeSheet.height || 1000);
    }
    if (rawBtn) {
      rawBtn.setAttribute('href', activeSheet.image);
    }

    var h = activeSheet.height || 1000;
    var w = activeSheet.width || 1600;
    currentBounds = [[0, 0], [h, w]];

    if (currentOverlay) {
      map.removeLayer(currentOverlay);
    }
    markerLayer.clearLayers();
    markerRefs = [];

    currentOverlay = L.imageOverlay(activeSheet.image, currentBounds).addTo(map);
    map.setMaxBounds([[-180, -180], [h + 180, w + 180]]);
    map.fitBounds(currentBounds);

    var listHtml = [];
    var showPins = Boolean(activeSheet.useSeriesPins) && Array.isArray(cfg.pins);

    if (showPins) {
      listHtml.push('<li class="landmark-divider">互動圖釘地標（點擊定位）</li>');
      cfg.pins.forEach(function (pin, idx) {
        var latLng = svgToLatLng(pin.x, pin.y, h);
        var icon = L.divIcon({
          className: '',
          iconSize: [0, 0],
          html: '<div class="map-pin-badge"><span class="map-pin-dot"></span><span>' + escapeHtml(pin.name) + '</span></div>'
        });

        var popupHtml =
          '<div style="max-width:250px;">' +
            '<div style="font-size:0.74rem;color:var(--accent);font-weight:600;margin-bottom:2px;">' + escapeHtml(pin.region) + '</div>' +
            '<div style="font-family:var(--font-serif);font-size:1rem;font-weight:700;margin-bottom:6px;">' + escapeHtml(pin.name) + '</div>' +
            '<div style="font-size:0.84rem;line-height:1.55;color:var(--ink-muted);">' + escapeHtml(pin.mood) + '</div>' +
          '</div>';

        var marker = L.marker(latLng, { icon: icon }).bindPopup(popupHtml);
        marker.addTo(markerLayer);
        markerRefs.push({ marker: marker, latLng: latLng });

        listHtml.push(
          '<li>' +
            '<button class="landmark-btn" type="button" data-pin-idx="' + idx + '">' +
              '<strong>' + escapeHtml(pin.name) + '</strong>' +
              '<span>' + escapeHtml(pin.region) + '</span>' +
            '</button>' +
          '</li>'
        );
      });
    }

    if (sheets.length > 1) {
      listHtml.push('<li class="landmark-divider">同系列全部圖幅（' + sheets.length + ' 張）</li>');
      sheets.forEach(function (sh) {
        var isCurr = sh.id === currentSheetId;
        listHtml.push(
          '<li>' +
            '<button class="landmark-btn" type="button" data-jump-sheet="' + escapeHtml(sh.id) + '" ' +
              (isCurr ? 'style="border-color:var(--accent);background:var(--accent-soft);"' : '') + '>' +
              '<strong>' + escapeHtml(sh.label) + (isCurr ? '（目前）' : '') + '</strong>' +
              '<span>' + escapeHtml(sh.kind) + '</span>' +
            '</button>' +
          '</li>'
        );
      });
    }

    if (!showPins && Array.isArray(cfg.pins) && cfg.pins.length) {
      listHtml.push('<li class="landmark-divider">S0 地理風土補充（切回導覽總圖可看座標）</li>');
      cfg.pins.forEach(function (pin) {
        listHtml.push(
          '<li style="padding:0.55rem 0.7rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--bg);">' +
            '<div style="font-size:0.84rem;font-weight:600;color:var(--ink);">' + escapeHtml(pin.name) + ' <span style="font-weight:400;color:var(--ink-soft);font-size:0.75rem;">· ' + escapeHtml(pin.region) + '</span></div>' +
            '<div style="font-size:0.78rem;color:var(--ink-muted);line-height:1.5;margin-top:0.2rem;">' + escapeHtml(pin.mood) + '</div>' +
          '</li>'
        );
      });
    }

    listEl.innerHTML = listHtml.join('');
    renderTabs();
    renderSheets(sheets, currentSheetId);

    if (window.history && window.history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set('series', id);
      url.searchParams.set('sheet', currentSheetId);
      window.history.replaceState({}, '', url.toString());
    }
  }

  tabsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-series]');
    if (!btn) return;
    loadSeriesMap(btn.getAttribute('data-series'), null);
  });

  if (sheetsEl) {
    sheetsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-sheet]');
      if (!btn) return;
      loadSeriesMap(currentId, btn.getAttribute('data-sheet'));
    });
  }

  listEl.addEventListener('click', function (e) {
    var jumpBtn = e.target.closest('[data-jump-sheet]');
    if (jumpBtn) {
      loadSeriesMap(currentId, jumpBtn.getAttribute('data-jump-sheet'));
      return;
    }
    var btn = e.target.closest('[data-pin-idx]');
    if (!btn) return;
    var ref = markerRefs[parseInt(btn.getAttribute('data-pin-idx'), 10)];
    if (!ref) return;
    map.flyTo(ref.latLng, 0, { duration: 0.45 });
    setTimeout(function () {
      ref.marker.openPopup();
    }, 280);
  });

  resetBtn.addEventListener('click', function () {
    if (currentBounds) map.fitBounds(currentBounds);
  });

  loadSeriesMap(currentId, currentSheetId);
})();
