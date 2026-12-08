(function () {
  var data = window.PORTAL_DATA;
  if (!data) return;

  var galleryGrid = document.getElementById('gallery-grid');
  var ostGrid = document.getElementById('ost-grid');
  var countEl = document.getElementById('gallery-count');
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-filter]'));

  var cards = [];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderGallery() {
    if (!galleryGrid || !Array.isArray(data.gallery)) return;

    galleryGrid.innerHTML = data.gallery.map(function (item) {
      var ext = (item.src || '').split('.').pop().toUpperCase() || 'IMG';
      var dimText = (item.width && item.height) ? (item.width + '×' + item.height + ' · ' + ext) : ext;
      return (
        '<article class="plate-card" data-category="' + escapeHtml(item.category) + '">' +
          '<a class="plate-thumb" href="' + escapeHtml(item.src) + '" ' +
            'data-pswp-width="' + escapeHtml(item.width) + '" ' +
            'data-pswp-height="' + escapeHtml(item.height) + '">' +
            '<img src="' + escapeHtml(item.src) + '" alt="' + escapeHtml(item.title) + '" loading="lazy">' +
          '</a>' +
          '<div class="plate-body">' +
            '<div class="plate-meta">' + escapeHtml(item.categoryLabel) + ' · ' + escapeHtml(item.series) + '</div>' +
            '<h3 class="plate-title">' + escapeHtml(item.title) + '</h3>' +
            '<p class="plate-caption">' + escapeHtml(item.caption) + '</p>' +
            '<div class="plate-slot">' + escapeHtml(dimText) + '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    cards = Array.prototype.slice.call(galleryGrid.querySelectorAll('.plate-card'));
    if (countEl) {
      countEl.textContent = '顯示 ' + cards.length + ' 張圖版 · 點擊圖片可放大檢視';
    }

    if (window.PhotoSwipeLightbox && window.PhotoSwipe) {
      var lightbox = new window.PhotoSwipeLightbox({
        gallery: '#gallery-grid',
        children: 'a.plate-thumb',
        pswpModule: function () { return Promise.resolve(window.PhotoSwipe); }
      });
      lightbox.init();
    }
  }

  function renderOst() {
    if (!ostGrid || !Array.isArray(data.ost)) return;

    ostGrid.innerHTML = data.ost.map(function (album) {
      var linksHtml = (album.links || []).map(function (l) {
        return '<a class="btn-outline" style="height:32px;font-size:0.8rem;" href="' + escapeHtml(l.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(l.label) + ' ↗</a>';
      }).join('');

      return (
        '<article class="ost-card">' +
          '<div class="ost-series">' + escapeHtml(album.series) + '</div>' +
          '<h3>' + escapeHtml(album.title) + '</h3>' +
          '<p class="ost-desc">' + escapeHtml(album.desc) + '</p>' +
          '<iframe class="ost-frame" src="' + escapeHtml(album.iframeSrc) + '" title="' + escapeHtml(album.title) + '" allow="encrypted-media" loading="lazy"></iframe>' +
          '<div class="ost-links">' + linksHtml + '</div>' +
        '</article>'
      );
    }).join('');
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-gallery-filter') || 'all';
      filterBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });

      var visible = 0;
      cards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-category') === f;
        card.hidden = !show;
        if (show) visible++;
      });

      if (countEl) {
        countEl.textContent = '顯示 ' + visible + ' 張圖版 · 點擊圖片可放大檢視';
      }
    });
  });

  renderGallery();
  renderOst();
})();
