/* 首頁互動腳本（取代 Typed.js 與 GSAP，改為原生輕量打字機、IntersectionObserver 與 SheetTimeline） */
(function () {
  // 1. 便條牆「第一次來？」推薦入口（資料在 site-config.js homeRecommend，琉可編輯）
  (function () {
    var cfg = (window.SITE_CONFIG && window.SITE_CONFIG.homeRecommend) || null;
    var list = document.getElementById('news-list');
    if (!cfg || !list) return;
    var esc = function (x) {
      return String(x).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    };
    var titleEl = document.getElementById('note-wall-title');
    if (titleEl && cfg.title) titleEl.textContent = cfg.title;
    list.innerHTML = (cfg.notes || []).map(function (n) {
      var ext = /^https?:\/\//.test(n.href) && n.href.indexOf(location.origin) !== 0;
      return '<li><a class="note-link" href="' + esc(n.href) + '"' +
        (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' +
        '<span class="note-ic" aria-hidden="true">' + esc(n.icon || '') + '</span>' +
        '<strong class="note-title">' + esc(n.title) + '</strong>' +
        (n.desc ? '<span class="note-desc">' + esc(n.desc) + '</span>' : '') +
        '</a></li>';
    }).join('');
    var recentEl = document.getElementById('note-recent');
    if (recentEl && cfg.recent) {
      recentEl.innerHTML = '<a href="' + esc(cfg.recent.href) + '" target="_blank" rel="noopener noreferrer">' +
        esc(cfg.recent.label) + '</a>';
    }
  })();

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
