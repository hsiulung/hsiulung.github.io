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
