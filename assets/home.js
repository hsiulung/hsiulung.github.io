/* 首頁互動腳本（取代 Typed.js 與 GSAP，改為原生輕量打字機、IntersectionObserver 與 SheetTimeline） */
(function () {
  // 1. 最近完成便條牆（透過共用 SheetTimeline）
  if (window.SheetTimeline && document.getElementById('news-list')) {
    var NEWS_CFG = (window.SITE_CONFIG && window.SITE_CONFIG.news) || {};
    var esc = function (x) {
      return String(x).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    };
    window.SheetTimeline.load({ basePath: './' }).then(function (res) {
      var top = (res.items || []).filter(function (x) { return x.month > 0; }).slice(0, NEWS_CFG.limit || 5);
      if (!top.length) return;
      document.getElementById('news-list').innerHTML = top.map(function (x) {
        var y = x.year, mo = x.month;
        var link = '';
        var links = NEWS_CFG.links || {};
        Object.keys(links).forEach(function (k) { if (!link && x.title.indexOf(k) >= 0) link = links[k]; });
        var body = link
          ? '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer" title="開啟閱讀">' + esc(x.title) + '</a>'
          : '<span>' + esc(x.title) + '</span>';
        return '<li><time datetime="' + y + '-' + (mo < 10 ? '0' : '') + mo + '">' + y + '年' + mo + '月</time>' + body + '</li>';
      }).join('');
    }).catch(function () {});
  }

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = window.matchMedia && window.matchMedia('(max-width:700px)').matches;

  // 2. 原生輕量打字機
  var typedEl = document.getElementById('typed');
  if (typedEl && !reduced) {
    var phrases = ['寫小說的人，也寫投資筆記與生活日誌。', '故事在書架上，日子在筆記裡。'];
    var pIdx = 0, chIdx = phrases[0].length, deleting = true;
    setTimeout(function tick() {
      var cur = phrases[pIdx];
      if (deleting) {
        chIdx -= 1;
        typedEl.textContent = cur.slice(0, Math.max(0, chIdx));
        if (chIdx <= 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tick, 360);
        } else {
          setTimeout(tick, 28);
        }
      } else {
        chIdx += 1;
        typedEl.textContent = cur.slice(0, chIdx);
        if (chIdx >= cur.length) {
          deleting = true;
          setTimeout(tick, 2600);
        } else {
          setTimeout(tick, 58);
        }
      }
    }, 2600);
  }

  // 3. 原生淡入進場（IntersectionObserver，無外部 GSAP 相依）
  var reveals = document.querySelectorAll('.reveal');
  if (!reduced && !mobile && 'IntersectionObserver' in window && reveals.length) {
    reveals.forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity .55s ease, transform .55s ease';
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '';
          entry.target.style.transform = '';
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      reveals.forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; });
    }, 1800);
  }

  // 4. 同站 View Transitions 轉場
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !document.startViewTransition) return;
    try {
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || a.target === '_blank') return;
      e.preventDefault();
      document.startViewTransition(function () { location.href = u.href; });
    } catch (err) {}
  });
})();
