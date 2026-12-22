/* 森千琉網站共用工具：markdown 解析、書本資料、回上一頁與回到頂端 */
(function () {
  var LINKS = {
    penanaAuthor: 'https://www.penana.com/user/66228/',
    readmoo: 'https://readmoo.com/publisher/2644?category_id=127&sort=1',
    tools: 'https://hsiulung.github.io/hsiulung417.github.io/'
  };

  var GENRES = ['奇幻', '冒險', '職人', '宮廷權謀', '戀愛', 'R18'];
  var ORIENTS = ['BG', 'BL', 'GL'];
  var ORIENT_LABELS = { BG: 'BG', BL: 'BL', GL: 'GL' };
  var BUCKETS = [
    { id: 'xs', label: '3 萬字以下', test: function (w) { return w <= 3; } },
    { id: 's', label: '10 萬字以下', test: function (w) { return w > 3 && w <= 10; } },
    { id: 'm', label: '30 萬字以下', test: function (w) { return w > 10 && w <= 30; } },
    { id: 'l', label: '50 萬字以上', test: function (w) { return w > 30; } }
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function safeUrl(u) {
    u = String(u || '').trim();
    return /^(https?:\/\/|\.{0,2}\/|#)/.test(u) ? u : '';
  }

  function inline(s) {
    var out = esc(s);
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
      var href = safeUrl(u.replace(/&amp;/g, '&'));
      if (!href) return t;
      var ext = /^https?:/.test(href);
      return '<a href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + t + '</a>';
    });
    return out;
  }

  /* 段落與清單 */
  function block(text) {
    var lines = String(text || '').split(/\r?\n/);
    var html = [], para = [], list = [];
    function flushP() { if (para.length) { html.push('<p>' + inline(para.join('')) + '</p>'); para = []; } }
    function flushL() { if (list.length) { html.push('<ul>' + list.map(function (li) { return '<li>' + inline(li) + '</li>'; }).join('') + '</ul>'); list = []; } }
    lines.forEach(function (raw) {
      var line = raw.trim();
      if (!line) { flushP(); flushL(); return; }
      var m = line.match(/^[-*]\s+(.*)$/);
      if (m) { flushP(); list.push(m[1]); return; }
      var h = line.match(/^#{4,6}\s+(.*)$/);
      if (h) { flushP(); flushL(); html.push('<h4>' + inline(h[1]) + '</h4>'); return; }
      flushL(); para.push(line);
    });
    flushP(); flushL();
    return html.join('');
  }

  function stripComments(md) { return String(md || '').replace(/<!--[\s\S]*?-->/g, ''); }

  function splitList(v) {
    return String(v || '').split(/[,，、]/).map(function (x) { return x.trim(); }).filter(Boolean);
  }

  /* 讀取「標題 + 欄位清單 + 本文」 */
  function readSection(lines) {
    var fields = {}, i = 0;
    while (i < lines.length && !lines[i].trim()) i++;
    for (; i < lines.length; i++) {
      var m = lines[i].match(/^\s*-\s*([^:：\s][^:：]{0,14})\s*[:：]\s*(.*)$/);
      if (!m) break;
      fields[m[1].trim()] = m[2].trim();
    }
    return { fields: fields, body: lines.slice(i).join('\n').trim() };
  }

  function bucketOf(w) {
    for (var i = 0; i < BUCKETS.length; i++) if (BUCKETS[i].test(w)) return BUCKETS[i];
    return BUCKETS[0];
  }

  function parseWorks(md) {
    var series = [], cur = null, curBook = null, buf = [];
    function close() {
      var sec = readSection(buf); buf = [];
      if (curBook) {
        var f = sec.fields, w = parseFloat(f['字數']) || 0;
        var kind = f['類型'] || '外傳';
        var rawNo = (f['編號'] || '').trim();
        if (!rawNo && kind !== '本傳') {
          var vm = curBook.title.match(/(?:藍月|南都|外傳|後傳|前傳|Vol\.)\s*(\d{1,2})\b/i);
          if (vm) rawNo = vm[1].length === 1 ? ('0' + vm[1]) : vm[1];
        }
        curBook.id = f.id || (cur.id + '-' + cur.books.length);
        curBook.kind = kind;
        curBook.volNo = rawNo;
        curBook.stage = (f['階段'] || '').trim();
        curBook.cover = (f['書封'] || f['封面'] || '').trim();
        curBook.impression = (f['印象圖'] || '').trim();
        curBook.volumeLogo = (f['分冊LOGO'] || '').trim();
        curBook.group = (f['角色組'] || f['關聯組'] || '').trim();
        if (curBook.group) {
          var gp = curBook.group.split(/[|｜]/);
          curBook.groupKey = (gp[0] || '').trim();
          curBook.groupLabel = (gp[1] || '').trim();
        } else {
          curBook.groupKey = '';
          curBook.groupLabel = '';
        }
        curBook.stories = String(f['收錄篇章'] || '').split(/\s*\|\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
        curBook.words = w;
        curBook.planned = /規劃中|預計|籌備/.test(f['狀態'] || '');
        curBook.bucket = (curBook.planned && !w) ? null : bucketOf(w);
        curBook.orients = splitList(f['性向']);
        curBook.tags = splitList(f['標籤']);
        curBook.recommended = /^(是|yes|y|true)$/i.test(f['推薦'] || f['獨立試讀'] || '');
        curBook.standalone = curBook.recommended;
        curBook.r18 = /18|R18|🔞/i.test(f['分級'] || '');
        curBook.rating = curBook.r18 ? '🔞' : '';
        curBook.penana = safeUrl(f.Penana || f.penana);
        curBook.penanaToc = String(f['Penana目錄'] || '').split(/\s*\|\s*/).map(function (x) {
          var i = x.lastIndexOf('=');
          if (i < 1) return null;
          var u = safeUrl(x.slice(i + 1));
          return u ? { title: x.slice(0, i).trim(), url: u } : null;
        }).filter(Boolean);
        curBook.ebook = safeUrl(f['電子書']);
        curBook.commissionCat = {};
        String(f['委託分類'] || '').split(/\s*\|\s*/).forEach(function (x) {
          var i = x.lastIndexOf('='); if (i > 0) curBook.commissionCat[x.slice(0, i).trim()] = x.slice(i + 1).trim();
        });
        curBook.body = sec.body;
        curBook.series = cur;
        curBook.isMain = curBook.kind === '本傳';
        cur.books.push(curBook);
        curBook = null;
      } else if (cur && !cur._done) {
        var g = sec.fields;
        cur.id = g.id || ('s' + series.length);
        cur.english = g['英文'] || '';
        cur.cover = g['封面'] || '';
        cur.logo = g['LOGO'] || g['logo'] || '';
        cur.impression = g['印象圖'] || '';
        cur.commission = g['委託'] || '';
        cur.color = /^#[0-9a-f]{3,8}$/i.test(g['色'] || '') ? g['色'] : '#6b5b4b';
        cur.genres = splitList(g['題材']);
        cur.reader = g['讀者向'] || '';
        cur.status = g['狀態'] || '';
        cur.total = parseFloat(g['總字數']) || 0;
        cur.hook = g['一句話'] || '';
        cur.body = sec.body;
        cur._done = true;
      }
    }
    stripComments(md).split(/\r?\n/).forEach(function (line) {
      var s = line.match(/^##\s+(.+)$/), b = line.match(/^###\s+(.+)$/);
      if (s && !b) { close(); cur = { title: s[1].trim(), books: [] }; series.push(cur); return; }
      if (b && cur) { close(); curBook = { title: b[1].trim() }; return; }
      buf.push(line);
    });
    close();
    series.forEach(function (s) {
      s.main = s.books.filter(function (b) { return b.isMain; })[0] || s.books[0];
      s.orients = [];
      s.hasR18 = false;
      s.books.forEach(function (b) {
        /* 委託合輯不等於所屬系列（如費南伊連的新娘）：不繼承系列題材，
           TAG 只寫「委託」，也不讓系列被標成含 R18。 */
        if (b.kind === '委託合輯') {
          b.genres = ['委託'];
        } else {
          var bg = s.genres.slice();
          if (b.r18 && bg.indexOf('R18') < 0) {
            bg.push('R18');
            s.hasR18 = true;
          }
          b.genres = bg;
        }
        b.orients.forEach(function (o) {
          if (ORIENTS.indexOf(o) >= 0 && s.orients.indexOf(o) < 0) s.orients.push(o);
        });
      });
    });
    return series;
  }

  function parseWorlds(md) {
    var worlds = [], cur = null, buf = [];
    function close() {
      if (!cur) return;
      var sec = readSection(buf);
      cur.mood = sec.fields['氛圍'] || '';
      cur.fit = sec.fields['適合'] || '';
      cur.html = block(sec.body);
      worlds.push(cur);
    }
    stripComments(md).split(/\r?\n/).forEach(function (line) {
      var m = line.match(/^##\s+([\w-]+)\s*\|\s*(.+)$/);
      if (m) { close(); cur = { id: m[1], title: m[2].trim() }; buf = []; return; }
      buf.push(line);
    });
    close();
    return worlds;
  }

  function load(url) {
    return fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 'v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.text(); });
  }

  /* 回上一頁：同站有上一頁就 history.back，否則回指定頁 */
  function goBack(fallback) {
    var sameOrigin = false;
    try { sameOrigin = document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    if (sameOrigin && history.length > 1) history.back();
    else location.href = fallback || '/';
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-back]');
    if (!el) return;
    e.preventDefault();
    goBack(el.getAttribute('data-back') || el.getAttribute('href'));
  });

  /* 回到頂端按鈕 */
  window.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('back-to-top')) return;
    var btn = document.createElement('button');
    btn.id = 'back-to-top';
    btn.className = 'back-to-top';
    btn.type = 'button';
    btn.setAttribute('aria-label', '回到頁面頂端');
    btn.innerHTML = '<svg class="btt-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg><span>TOP</span>';
    document.body.appendChild(btn);

    function syncTop() {
      var y = window.scrollY || window.pageYOffset || 0;
      btn.classList.toggle('is-visible', y > 320);
    }
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    window.addEventListener('scroll', syncTop, { passive: true });
    syncTop();
  });

  function wordRangeLabel(w) {
    var n = Number(w) || 0;
    if (n <= 0) return '規劃中';
    if (n < 1) return '約 1 萬字內';
    if (n <= 3) return '約 1–3 萬字';
    if (n <= 5) return '約 3–5 萬字';
    if (n <= 10) return '約 5–10 萬字';
    if (n <= 15) return '約 10–15 萬字';
    if (n <= 20) return '約 15–20 萬字';
    if (n <= 30) return '約 20–30 萬字';
    if (n <= 50) return '約 30–50 萬字';
    if (n <= 60) return '約 50–60 萬字';
    if (n <= 100) return '約 60–100 萬字';
    if (n <= 150) return '約 100–150 萬字';
    if (n <= 180) return '約 150–180 萬字';
    return '約 200 萬字以上';
  }
  function wordLabel(w) { return wordRangeLabel(w); }
  function totalRangeLabel(totalW) {
    var n = Number(totalW) || 0;
    if (n <= 0) return '0 萬';
    var lo = Math.floor(n / 20) * 20;
    var hi = lo + 20;
    return lo + '–' + hi + ' 萬';
  }

  window.Site = {
    LINKS: LINKS, GENRES: GENRES, ORIENTS: ORIENTS, ORIENT_LABELS: ORIENT_LABELS, BUCKETS: BUCKETS,
    esc: esc, inline: inline, block: block, parseWorks: parseWorks, parseWorlds: parseWorlds,
    load: load, goBack: goBack, wordLabel: wordLabel, wordRangeLabel: wordRangeLabel,
    totalRangeLabel: totalRangeLabel, bucketOf: bucketOf
  };
})();

/* header 打字輪播（2026-12-20） */
(function(){var el=document.querySelector('.brand-typing');if(!el)return;
var lines=['故事在書架上，日子在筆記裡。','寫小說的人，也寫投資筆記與生活日誌。'];var li=0,ci=0,del=false;
function tick(){var t=lines[li];ci+=del?-1:1;el.textContent=t.slice(0,ci);
var wait=del?45:110;if(!del&&ci===t.length){wait=2600;del=true}else if(del&&ci===0){del=false;li=(li+1)%lines.length;wait=500}
setTimeout(tick,wait)}tick()})();

/* 手機原站導覽收右上選單（2026-12-22；點外面/Esc/再點圖示關閉） */
(function(){var btn=document.getElementById('nav-menu-btn');if(!btn)return;
var links=document.querySelector('.nav-links');if(!links)return;
function setOpen(open){
  document.body.classList.toggle('nav-open',open);
  btn.setAttribute('aria-expanded',open?'true':'false');
  btn.setAttribute('aria-label',open?'關閉選單':'開啟選單');
}
btn.addEventListener('click',function(e){
  e.stopPropagation();
  setOpen(!document.body.classList.contains('nav-open'));
});
links.addEventListener('click',function(e){
  if(e.target.closest('a'))setOpen(false);
});
document.addEventListener('click',function(e){
  if(document.body.classList.contains('nav-open')&&!links.contains(e.target)&&e.target!==btn)setOpen(false);
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&document.body.classList.contains('nav-open'))setOpen(false);
});})();
