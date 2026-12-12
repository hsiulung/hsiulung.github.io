/* 世界觀地圖切換：主圖 ‹ › ／圓點／右側地點卡共用同一組 slides。
   新增地點只要在 .wiki-place-list 加一張 .wiki-place-card（data-map-target 指到第幾張圖），
   新增地圖只要在 .wiki-map-dots 加一顆 data-map-slide 按鈕，不必改程式。 */
(function () {
  document.querySelectorAll('[data-map-stage]').forEach(function (stage) {
    var layout = stage.closest('.wiki-world-layout') || stage.parentNode;
    var img = stage.querySelector('[data-map-img]');
    var cap = stage.querySelector('[data-map-cap]');
    var count = stage.querySelector('[data-map-count]');
    var slides = [].slice.call(stage.querySelectorAll('[data-map-slide]'));
    var places = [].slice.call(layout.querySelectorAll('.wiki-place-card'));
    if (!img || !slides.length) return;
    var idx = 0;

    function go(i, place) {
      idx = (i + slides.length) % slides.length;
      var s = slides[idx];
      img.src = s.getAttribute('data-src');
      img.alt = s.getAttribute('data-alt') || '';
      if (cap) cap.textContent = s.getAttribute('data-cap') || '';
      if (count) count.textContent = (idx + 1) + ' / ' + slides.length;
      slides.forEach(function (b, j) {
        b.classList.toggle('on', j === idx);
        b.setAttribute('aria-pressed', j === idx ? 'true' : 'false');
      });
      places.forEach(function (p) {
        var on = place ? p === place : false;
        p.classList.toggle('on', on);
        p.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var next = slides[(idx + 1) % slides.length];
      if (next) { var pre = new Image(); pre.src = next.getAttribute('data-src'); }
    }

    var prev = stage.querySelector('[data-map-prev]');
    var nextBtn = stage.querySelector('[data-map-next]');
    if (prev) prev.addEventListener('click', function () { go(idx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(idx + 1); });
    slides.forEach(function (b, j) { b.addEventListener('click', function () { go(j); }); });
    places.forEach(function (p) {
      p.addEventListener('click', function () {
        var t = parseInt(p.getAttribute('data-map-target'), 10);
        go(isNaN(t) ? 0 : t, p);
      });
    });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
    });
    go(0, places[0] || null);
  });
})();

/* 人物詳情：場景橫圖自動成卡片背景，右文字半透明（樣式在 wiki-fix.css .is-wide）。
   設定圖/人設圖/三視圖/時期圖即使橫向也不當背景（會被文字面板遮住細節），
   且門檻提高到寬>高×1.45，只讓真正的場景橫圖（如書房小憩）觸發。 */
(function () {
  var SHEET = /設定|人設|指南|三視圖|時期|立繪|頭像|代表圖|卡面|Q版/;
  function check(img) {
    if (!img || !img.matches || !img.matches('[data-avatar-img]')) return;
    var card = img.closest('.char-detail-a'); if (!card) return;
    var cap = card.querySelector('[data-avatar-cap]');
    var label = (cap ? cap.textContent : '') + ' ' + (img.alt || '');
    if (img.naturalWidth && img.naturalHeight) {
      card.classList.toggle('is-wide', !SHEET.test(label) && img.naturalWidth > img.naturalHeight * 1.45);
    }
  }
  document.addEventListener('load', function (e) { check(e.target); }, true);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.querySelectorAll) n.querySelectorAll('[data-avatar-img]').forEach(check);
        check(n);
      });
      if (m.type === 'attributes') check(m.target);
    });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
})();

/* 人物卡鍵盤提示：同頁只秀一次，3 秒淡出（CSS animation）後不再因切換角色重建 .char-pn 而重跳。 */
(function () {
  var seen = false;
  function check() {
    if (seen || !document.querySelector('.char-pn')) return;
    seen = true;
    setTimeout(function () { document.documentElement.classList.add('char-hint-done'); }, 3500);
  }
  new MutationObserver(check).observe(document.body, { childList: true, subtree: true });
  check();
})();
