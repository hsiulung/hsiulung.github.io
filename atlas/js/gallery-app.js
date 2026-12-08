(function () {
  var data = window.PORTAL_DATA;
  if (!data) return;

  var galleryGrid = document.getElementById('gallery-grid');
  var galleryCount = document.getElementById('gallery-count');
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-filter]'));
  var ostMetaBox = document.getElementById('ost-meta-box');
  var ostGrid = document.getElementById('ost-grid');
  var activeCat = 'all';
  var lightbox = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initLightbox() {
    if (lightbox && typeof lightbox.destroy === 'function') {
      lightbox.destroy();
      lightbox = null;
    }
    if (typeof window.PhotoSwipeLightbox !== 'undefined' && typeof window.PhotoSwipe !== 'undefined') {
      lightbox = new window.PhotoSwipeLightbox({
        gallery: '#gallery-grid',
        children: 'article:not([hidden]) a.plate-thumb',
        pswpModule: function () { return Promise.resolve(window.PhotoSwipe); },
        initialZoomLevel: 'fit',
        secondaryZoomLevel: 2,
        maxZoomLevel: 3,
        bgOpacity: 0.92
      });
      lightbox.init();
    }
  }

  var EXCLUDED_IDS = { 'world-bride-svg': true, 'plate-04-bride': true };
  var galleryItems = Array.isArray(data.gallery)
    ? data.gallery.filter(function (item) { return !EXCLUDED_IDS[item.id]; })
    : [];

  var CAT_LABELS = {
    all: '全部圖版',
    cover: '作品書封',
    logo: '作品 LOGO',
    art: '宣傳彩繪',
    impression: '世界與子系列印象圖',
    map: '世界全圖'
  };

  function updateFilterLabels() {
    var counts = { all: galleryItems.length };
    galleryItems.forEach(function (item) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    filterBtns.forEach(function (btn) {
      var cat = btn.getAttribute('data-gallery-filter');
      if (CAT_LABELS[cat]) {
        btn.textContent = CAT_LABELS[cat] + ' (' + (counts[cat] || 0) + ')';
      }
    });
  }

  var assetBase = document.documentElement.getAttribute('data-asset-base') || './';
  function resolveSrc(p) {
    if (p && p.indexOf('./') === 0) return assetBase + p.slice(2);
    return p || '';
  }

  function renderGallery() {
    if (!galleryGrid || !galleryItems.length) return;

    galleryGrid.innerHTML = galleryItems.map(function (item) {
      var isLogo = item.category === 'logo';
      var isCover = item.category === 'cover';
      var thumbStyle = isLogo
        ? 'background:#fbf8f1;padding:0.85rem;aspect-ratio:16/10;'
        : (isCover ? 'aspect-ratio:3/4;' : 'aspect-ratio:16/10;');
      var imgStyle = isLogo || isCover
        ? 'object-fit:contain;'
        : 'object-fit:cover;';
      var src = resolveSrc(item.src);

      return (
        '<article class="plate-card" data-gallery-cat="' + escapeHtml(item.category) + '">' +
          '<a class="plate-thumb" ' +
             'style="' + thumbStyle + '" ' +
             'href="' + escapeHtml(src) + '" ' +
             'data-pswp-width="' + (item.width || 1200) + '" ' +
             'data-pswp-height="' + (item.height || 800) + '" ' +
             'title="' + escapeHtml(item.title) + '">' +
            '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(item.title) + '" style="' + imgStyle + '" loading="lazy">' +
          '</a>' +
          '<div class="plate-body">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.25rem;">' +
              '<span class="plate-cat">' + escapeHtml(item.categoryLabel) + '</span>' +
              '<span class="plate-series">' + escapeHtml(item.series) + '</span>' +
            '</div>' +
            '<h3 class="plate-title">' + escapeHtml(item.title) + '</h3>' +
            '<p class="plate-caption">' + escapeHtml(item.caption) + '</p>' +
          '</div>' +
        '</article>'
      );
    }).join('');
    updateFilterLabels();
  }

  function applyGalleryFilter() {
    var cards = galleryGrid ? Array.prototype.slice.call(galleryGrid.querySelectorAll('.plate-card')) : [];
    var visible = 0;
    cards.forEach(function (card) {
      var cat = card.getAttribute('data-gallery-cat');
      var show = activeCat === 'all' || cat === activeCat;
      card.hidden = !show;
      if (show) visible++;
    });
    if (galleryCount) {
      galleryCount.textContent = '顯示 ' + visible + ' / ' + galleryItems.length + ' 張圖版 · 點擊圖片可放大檢視';
    }
    initLightbox();
  }

  function renderOst() {
    if (ostMetaBox && data.ostMeta) {
      ostMetaBox.innerHTML =
        '<div class="ost-callout-title">' +
          '<strong>原創音樂產製工具說明</strong>' +
          '<span class="ost-tool-badge">' + escapeHtml(data.ostMeta.tools) + '</span>' +
        '</div>' +
        '<p>' + escapeHtml(data.ostMeta.summary) + '</p>';
    }

    if (!ostGrid || !Array.isArray(data.ost)) return;

    ostGrid.innerHTML = data.ost.map(function (album) {
      var linksHtml = (album.links || []).map(function (lk, idx) {
        var cls = idx === 0 ? 'btn-primary' : 'btn-outline';
        return (
          '<a class="' + cls + '" href="' + escapeHtml(lk.url) + '" target="_blank" rel="noopener noreferrer">' +
            escapeHtml(lk.label) +
          '</a>'
        );
      }).join('');

      var frameHtml = album.iframeSrc
        ? '<iframe class="ost-frame" src="' + escapeHtml(album.iframeSrc) + '" title="' + escapeHtml(album.title) + '" loading="lazy" allow="encrypted-media"></iframe>'
        : '<div class="ost-flow-note">本歌單收錄於 Google Flow Music（Lyria 3 / 3.5 模型生成・無劇透意象詞曲），歡迎點擊下方按鈕前往官方播放器完整收聽。</div>';

      var toolBadge = album.tool
        ? '<span class="ost-tool-badge">' + escapeHtml(album.tool) + '</span>'
        : '';

      return (
        '<article class="ost-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">' +
            '<span class="ost-series">' + escapeHtml(album.series) + '</span>' +
            toolBadge +
          '</div>' +
          '<h3>' + escapeHtml(album.title) + '</h3>' +
          '<p class="ost-desc">' + escapeHtml(album.desc) + '</p>' +
          frameHtml +
          '<div class="ost-links">' + linksHtml + '</div>' +
        '</article>'
      );
    }).join('');
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeCat = btn.getAttribute('data-gallery-filter') || 'all';
      filterBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      applyGalleryFilter();
    });
  });

  renderGallery();
  applyGalleryFilter();
  renderOst();
  window.GalleryKit = { refreshLightbox: initLightbox };
})();
