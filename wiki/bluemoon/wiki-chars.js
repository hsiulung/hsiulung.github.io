/* 人物卡資料：介紹取自站內公開資料（關係圖 S0 檔案、書目簡介）；數值為趣味評比 */
/* 人物設定已抽到 characters-config.js，改那邊即可 */

(function () {
var grid = document.getElementById('wiki-char-grid');
if (!grid) return;
var statNames = ['戰鬥力', '外表', '社交', '財富', '智慧', '禮儀'];
var GRADE_VAL = {'EX':100,'SSS+':97,'SSS':94,'SS+':90,'SS':86,'SS-':82,'S+':78,'S':74,'S-':70,'A+':66,'A':62,'A-':58,'B+':52,'B':48,'B-':44,'C+':38,'C':34,'C-':30};
/* routes 見 characters-config.js */
function esc(t) {
  return String(t).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function radar(c) {
  var g = CHAR_GRADES[c.name]; if (!g) return '';
  var stage = (c._stage === undefined) ? (g[2] ? 1 : 0) : c._stage;
  var vals = (stage === 1 && g[2]) ? g[2] : g[1];
  var cx = 126, cy = 90, R = 54;
  function pt(i, frac) { var a = -Math.PI / 2 + i * Math.PI / 3; return (cx + R * frac * Math.cos(a)).toFixed(1) + ',' + (cy + R * frac * Math.sin(a)).toFixed(1); }
  var out = '<div class="wiki-radar" role="img" aria-label="' + esc(c.name) + '六維能力圖"><svg viewBox="0 0 252 180">';
  [1, .75, .5, .25].forEach(function (f) { out += '<polygon class="radar-grid" points="' + statNames.map(function (_, i) { return pt(i, f); }).join(' ') + '"/>'; });
  statNames.forEach(function (_, i) { var q = pt(i, 1).split(','); out += '<line class="radar-axis" x1="' + cx + '" y1="' + cy + '" x2="' + q[0] + '" y2="' + q[1] + '"/>'; });
  out += '<polygon class="radar-shape" points="' + vals.map(function (v, i) { return pt(i, (GRADE_VAL[v] || 30) / 100); }).join(' ') + '"/>';
  statNames.forEach(function (k, i) {
    var a = -Math.PI / 2 + i * Math.PI / 3;
    var lx = cx + (R + 17) * Math.cos(a), ly = cy + (R + 15) * Math.sin(a);
    var anchor = Math.abs(Math.cos(a)) < .3 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end');
    out += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + anchor + '">' + k + '<tspan class="radar-val"> ' + vals[i] + '</tspan></text>';
  });
  return out + '</svg></div>';
}
/* CHAR_* / SLUGS 見 characters-config.js */
function card(c, route) {
  var slug = SLUGS[c.name];
  var avatar = slug
    ? '<img src="assets/characters/avatars/' + slug + '.webp" alt="' + esc(c.name) + '頭像" loading="lazy">'
    : '<span class="wiki-mini-emblem" aria-hidden="true">' + esc(c.emblem) + '</span>';
  var lead = c.name === route.lead;
  var hero = ['亞德','龍','由希'].indexOf(c.name) >= 0;
  var badge = (typeof CHAR_BADGE !== 'undefined' && CHAR_BADGE[c.name]) ? '<img class="wiki-badge" width="22" height="22" style="display:inline-block!important;width:1.35em!important;height:1.35em!important;min-height:0!important;max-width:1.35em!important;max-height:1.35em!important;aspect-ratio:1/1!important;border:0!important;border-radius:50%!important;vertical-align:-.28em;margin-right:.35em;object-fit:cover" src="assets/badges/' + CHAR_BADGE[c.name] + '.webp" alt="" title="' + esc(BADGE_NAMES[CHAR_BADGE[c.name]] || '') + '">' : '';
  var spanCls = c.name === '亞德' ? ' span-3' : ((c.name === '龍' || c.name === '由希') ? ' span-2' : '');
  if (hero) {
    var info = CHAR_INFO[c.name] || {};
    return '<button class="wiki-mini-card is-hero' + spanCls + '" type="button" data-char="' + esc(c.name) + '" style="--route-c:' + route.color + '" aria-expanded="false">' +
      '<span class="wiki-pennant" aria-hidden="true"><span class="wiki-pennant-crown">♛</span><span class="wiki-pennant-label">主線核心</span></span>' +
      avatar + '<span class="wiki-mini-text"><strong>' + badge + esc(info.full || c.name) + '</strong>' +
      (info.en ? '<span class="wiki-mini-en">' + esc(info.en) + '</span>' : '') +
      '<small>' + esc(CHAR_TITLES[c.name] || c.role) + '</small>' +
        ((info.intro || c.intro) ? '<span class="wiki-mini-intro">' + esc(info.intro || c.intro) + '</span>' : '') +
      '<span class="wiki-mini-hint">翻面看設定 ☾</span></span></button>';
  }
  return '<button class="wiki-mini-card" type="button" data-char="' + esc(c.name) + '" style="--route-c:' + route.color + '" aria-expanded="false">' +
    avatar + '<strong>' + badge + esc((CHAR_INFO[c.name] || {}).full || c.name) + (lead ? '<span class="wiki-lead-badge">★ 重要角色</span>' : '') + '</strong>' +
    ((CHAR_INFO[c.name] || {}).en ? '<span class="wiki-mini-en">' + esc(CHAR_INFO[c.name].en) + '</span>' : '') +
    '<small>' + esc(CHAR_TITLES[c.name] || c.role) + '</small>' + '</button>';
}
/* 2026-12-12 人物詳情全系列定案：主圖只留各階段半身（點圖切直式卡面），
   三視圖/設定圖依階段以方形縮圖顯示在主圖下方；戰鬥/場景/插圖不進詳情，
   橫版卡面只放美術館（資料保留在 CHAR_STAGES，美術館不受影響）。
   主要角色缺卡面/三視圖時預留方形待補槽，作者補圖後依標籤自動歸位。 */
function imgKind(label){
  var s=label||'';
  if(/橫版|橫式|橫向/.test(s)) return 'gallery';
  if(/半身/.test(s)) return 'half';
  if(/戰鬥/.test(s)) return 'gallery';
  if(/三視圖|正背面|繪製指南|武器設定|全身設定|設定圖|人設圖|冒險裝設定|洋裝設定/.test(s)) return 'setting';
  if(/卡面|卡片|人物卡/.test(s)) return 'card';
  if(/場景|插圖|競技場|龍化|劍盾|拔劍|施法|舉杖|臥讀|廚房|採藥|魔法|形態|衣櫃|Q版|AI立繪|小憩|休憩|夜話|王座|庭院|酒吧|圖書館|工房|教室|星空|廢墟|月夜|祈禱|跪禱|遺跡|走廊|採集|教學|森林|花田|花園|日常|書房/.test(s)) return 'gallery';
  if(/全身立繪|全身/.test(s)) return 'full';
  if(/頭像/.test(s)) return 'half';
  if(/代表圖|正面|立繪|印象圖/.test(s)) return 'main';
  return 'gallery';
}
function buildStage(name, items, c, allowRep){
  var seen={}, half=null, main=null, full=null, card=null, settings=[];
  (items||[]).forEach(function(v){
    var k=v[1].split('/').pop(); if(seen[k])return; seen[k]=1;
    var kind=imgKind(v[0]);
    if(kind==='half'){ if(!half||v[1]===c.img||(/代表|正面/.test(v[0])&&!/代表|正面/.test(half[0]))){ if(half&&half[1]!==v[1]) settings.push(half); half=v; } else settings.push(v); }
    else if(kind==='main'&&!main) main=v;
    else if(kind==='full'){ if(!full)full=v; settings.push(v); }
    else if(kind==='card'&&!card) card=v;
    else if(kind==='setting') settings.push(v);
  });
  var chosen=(main&&c.img&&main[1]===c.img)?main:(half||null);
  if(!chosen&&allowRep&&c.img&&c.img.indexOf('no-avatar')<0) chosen=['代表圖',c.img];
  if(!chosen) chosen=main||full||(settings.length?settings[0]:null);
  if(chosen) settings=settings.filter(function(v){return v[1]!==chosen[1];});
  var seenLab={}; settings=settings.filter(function(v){ if(seenLab[v[0]])return false; seenLab[v[0]]=1; return true; });
  return {name:name, main:chosen, card:card, settings:settings};
}
function charDetailModel(c, route){
  var slug=SLUGS[c.name], raw=CHAR_STAGES[slug]||[], variants=CHAR_VARIANTS[slug]||[];
  var stages=[], start=0;
  if(slug==='adel'){
    /* 主圖規則（2026-12-16 作者）：每階段第一張用頭像/胸像/半身，設定圖（指南/三視圖/正背面）只放下方小格 */
    stages=[buildStage('初期',[['初期・半身頭像','assets/characters/avatars/adel.webp'],['初期・直向半身介紹','assets/characters/variants/adel-14.webp'],['初期・三視圖設定','assets/characters/variants/adel-13.webp'],['初期・人設圖・繪製指南','assets/characters/variants/adel-1.jpg']],c,false),
            buildStage('中期・大公時期',[['中期・大公時期半身','assets/characters/variants/adel-12.webp'],['中期・大公時期人設圖','assets/characters/variants/adel-2.jpg']],c,false),
            buildStage('後期・滄雨時期',[['後期・直式半身','assets/characters/variants/adel-9.webp'],['後期・滄雨時期人設圖','assets/characters/variants/adel-3.jpg'],['服裝設定・正背面','assets/characters/variants/adel-8.webp']],c,false)];
    stages.forEach(function(st){ if(!st.settings.length) st.settings=[st.main]; });
    start=2;
  } else {
    var age=raw.filter(function(st){return /少年|少女|青年|成年|女帝|晚年|騎士團長/.test(st.name);});
    if(age.length>=2){
      stages=age.map(function(st){ return buildStage(st.name, st.items, c, false); });
      /* 代表圖所在階段為預設（成年/女帝/騎士團長） */
      stages.forEach(function(st,i){ if(st.main&&c.img&&st.main[1]===c.img) start=i; });
      if(!stages[start].main) start=stages.length-1;
    } else if(slug==='long'){
      var adult=[], young=[];
      raw.forEach(function(st){ if(/少年/.test(st.name)) young=young.concat(st.items); else adult=adult.concat(st.items); });
      stages=[buildStage('成年', adult.concat(variants), c, true), buildStage('少年時期', young, c, false)];
      start=0;
    } else {
      var all=[]; raw.forEach(function(st){ all=all.concat(st.items); });
      stages=[buildStage(raw.length?raw[0].name:'代表圖', all.concat(variants), c, true)];
      start=0;
    }
  }
  return {stages:stages, start:start, isMain:['adel','long','youxi'].indexOf(route.id)>=0};
}
function wardrobeTileHtml(c, series, label){
  var _w=(window.WIKI_UI||{}).wardrobe||{};
  var href='../../gallery/?series='+series+'&char='+encodeURIComponent(c.name)+(_w.galleryType?'&type='+encodeURIComponent(_w.galleryType):'');
  var svg='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8 7 15l5 7 4-2v20h16V20l4 2 5-7-10-7a7 7 0 0 1-14 0Z"/></svg>';
  return '<a class="char-setting-thumb is-wardrobe" href="'+href+'" title="'+esc(label||_w.label||'衣櫃')+'">'+svg+'<em>'+esc(label||_w.label||'衣櫃')+'</em></a>';
}
function imgTileHtml(v, label){
  return '<button type="button" class="char-setting-thumb" title="'+esc(v[0])+'"><img src="'+esc(v[1])+'" alt="'+esc(v[0])+'" loading="lazy" data-full="'+esc(v[1])+'" data-cap="'+esc(v[0])+'"><span>'+esc(label||v[0])+'</span></button>';
}
function settingRowHtml(st, isMain, idx, active, c, series){
  /* 人物詳情下方方形格：[設定圖1][設定圖2][卡面][衣櫃]，自動往下排、超過 maxRows 列隱藏。
     設定在 characters-config.js：WIKI_UI.detailTiles（全站）／CHAR_DETAIL_TILES[slug]（單人自訂格子，優先）。 */
  var ui=(window.WIKI_UI||{}), dt=ui.detailTiles||{};
  var cols=Math.max(1,dt.columns||4), maxRows=Math.max(1,dt.maxRows||2), maxTiles=cols*maxRows;
  var slug=(typeof SLUGS!=='undefined'&&SLUGS[c.name])||'';
  var custom=(typeof CHAR_DETAIL_TILES!=='undefined'&&CHAR_DETAIL_TILES[slug])||null;
  var tiles=[];
  if(custom&&custom.length){
    custom.slice(0,maxTiles).forEach(function(t){
      if(t.type==='wardrobe') tiles.push(wardrobeTileHtml(c,series,t.label));
      else if(t.img) tiles.push(imgTileHtml([t.label||'',t.img],t.label));
      else tiles.push('<span class="char-setting-thumb is-slot"><em>'+esc(t.label||'待補')+'</em></span>');
    });
  } else {
    var showCard=dt.showCard!==false&&(st.card||isMain||dt.cardSlotForMainOnly===false);
    var showWardrobe=dt.showWardrobe!==false;
    var reserve=(showCard?1:0)+(showWardrobe?1:0);
    if(dt.showSettings!==false){
      (st.settings||[]).slice(0,Math.max(0,maxTiles-reserve)).forEach(function(v,i){
        tiles.push(imgTileHtml(v,(dt.settingLabel||'設定圖')+(i+1)));
      });
    }
    if(showCard){
      if(st.card) tiles.push(imgTileHtml(st.card,dt.cardLabel||'卡面'));
      else tiles.push('<span class="char-setting-thumb is-slot" title="預留：直式卡面待補"><em>'+esc(dt.cardLabel||'卡面')+'<br>待補</em></span>');
    }
    if(showWardrobe) tiles.push(wardrobeTileHtml(c,series));
  }
  var style=' style="--tile-cols:'+cols+';--tile-size:'+(dt.tileSize||76)+'px"';
  return '<div class="char-setting-row" data-setting-row="'+idx+'"'+style+(active?'':' hidden')+'>'+tiles.join('')+'</div>';
}
function stagePills(model){
  var w=(window.WIKI_UI||{}).works||{};
  var btns=model.stages.map(function(st,i){
    var on=i===model.start;
    var label=i===0?'初期':st.name;
    return '<button type="button" data-stage-jump="'+i+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'">'+esc(label)+'</button>';
  });
  if(w.show!==false) btns.splice(1,0,'<button type="button" data-works-tab aria-pressed="false">'+esc(w.label||'主角作品')+'</button>');
  return '<div class="wiki-switch char-stage-switch" role="group" aria-label="切換階段">' + btns.join('') + '</div>';
}
function detailHtml(c, route) {
  var model=charDetailModel(c, route), st=model.stages[model.start], first=st.main||['圖待補',''];
  var dots=model.stages.length<2?'':model.stages.map(function(s,i){return '<button type="button" class="char-avatar-dot'+(i===model.start?' on':'')+'" data-avatar-dot="'+i+'" aria-label="切換到'+esc(s.name)+'"></button>';}).join('');
  var rows=model.stages.map(function(s,i){return settingRowHtml(s, model.isMain, i, i===model.start, c, 'bluemoon');}).join('');
  var dbadge=(typeof CHAR_BADGE!=='undefined'&&CHAR_BADGE[c.name])?'<img class="wiki-badge" src="assets/badges/'+CHAR_BADGE[c.name]+'.webp" alt="" title="'+esc(BADGE_NAMES[CHAR_BADGE[c.name]]||'')+'">':'';
  var watermark=dbadge?'<img class="char-dossier-watermark" src="assets/badges/'+CHAR_BADGE[c.name]+'.webp" alt="" aria-hidden="true">':'';
  return '<div class="char-detail-a" data-char-stage data-avatar-idx="'+model.start+'" data-card-mode="0" data-detail-model="' + esc(JSON.stringify(model)) + '">' + watermark +
    '<div class="char-a-left"><div class="char-avatar-carousel">' +
    '<button type="button" class="char-avatar-nav" data-avatar-prev aria-label="上一階段半身圖"' + (model.stages.length<2?' disabled':'') + '>‹</button>' +
    '<figure class="char-avatar-figure">' + (first[1] ? '<img data-avatar-img'+(st.card?' data-main-toggle title="點圖切換卡面"':'')+' src="'+esc(first[1])+'" alt="'+esc(c.name+' '+first[0])+'" loading="lazy">' : '<span class="char-avatar-empty">圖待補</span>') +
    '<figcaption><span data-avatar-cap>'+esc(first[0])+'</span>'+(model.stages.length>1?'<span class="char-avatar-count" data-avatar-count>'+(model.start+1)+' / '+model.stages.length+'</span>':'')+'</figcaption>' +
    (dots?'<div class="char-avatar-dots">'+dots+'</div>':'') +
    '<button type="button" class="char-card-hint" data-card-hint'+(st.card?'':' hidden')+'>點圖切換卡面 ⇄</button>' +
    '</figure>' +
    '<button type="button" class="char-avatar-nav" data-avatar-next aria-label="下一階段半身圖"' + (model.stages.length<2?' disabled':'') + '>›</button>' +
    '</div></div>' +
    '<div class="char-a-right"><div class="char-name-row"><h3>' + dbadge + esc((CHAR_INFO[c.name] || {}).full || c.name) + '</h3>' +
    ((CHAR_INFO[c.name] || {}).en ? '<p class="wiki-char-en">' + esc(CHAR_INFO[c.name].en) + '</p>' : '') + '</div>' + stagePills(model) +
    '<div data-pane="intro"><p class="wiki-char-role">' + esc(CHAR_TITLES[c.name] || c.role) + '</p>' +
    '<p class="wiki-char-intro">' + esc((CHAR_INFO[c.name] || {}).intro || c.intro) + '</p>'+'</div>' +
    '<div data-pane="works" hidden><p class="char-works-empty">主角作品載入中…</p></div>'+rows+'</div></div>';
}
function detailModelOf(detail){
  var block=detail.querySelector('[data-char-stage]'); if(!block) return null;
  try{ return {block:block, model:JSON.parse(block.getAttribute('data-detail-model'))}; }catch(e){ return null; }
}
function setAvatar(detail,idx){
  var dm=detailModelOf(detail); if(!dm) return;
  var model=dm.model, block=dm.block;
  idx=((idx%model.stages.length)+model.stages.length)%model.stages.length;
  var st=model.stages[idx], main=st.main||['圖待補',''];
  block.setAttribute('data-avatar-idx',idx); block.setAttribute('data-card-mode','0');
  var img=block.querySelector('[data-avatar-img]');
  if(img&&main[1]){ img.src=main[1]; img.alt=detail.getAttribute('data-detail')+' '+main[0];
    if(st.card){ img.setAttribute('data-main-toggle',''); img.title='點圖切換卡面'; }
    else { img.removeAttribute('data-main-toggle'); img.removeAttribute('title'); } }
  var cap=block.querySelector('[data-avatar-cap]'); if(cap)cap.textContent=main[0];
  var cnt=block.querySelector('[data-avatar-count]'); if(cnt)cnt.textContent=(idx+1)+' / '+model.stages.length;
  block.querySelectorAll('[data-avatar-dot]').forEach(function(d,i){d.classList.toggle('on',i===idx);});
  block.querySelectorAll('[data-setting-row]').forEach(function(r){ r.hidden=+r.getAttribute('data-setting-row')!==idx; });
  var hint=block.querySelector('[data-card-hint]');
  if(hint){ hint.hidden=!st.card; hint.textContent='點圖切換卡面 ⇄'; }
  detail.querySelectorAll('[data-stage-jump]').forEach(function(b,i){
    var on=i===idx; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);
  });
  var wp=detail.querySelector('[data-pane="works"]'), ip=detail.querySelector('[data-pane="intro"]'), wb=detail.querySelector('[data-works-tab]');
  if(wp&&!wp.hidden&&!wp.hasAttribute('data-works-inline')){ wp.hidden=true; if(ip)ip.hidden=false; }
  if(wb){ wb.classList.remove('on'); wb.setAttribute('aria-pressed','false'); }
}
function toggleCard(detail){
  var dm=detailModelOf(detail); if(!dm) return;
  var idx=+dm.block.getAttribute('data-avatar-idx'), st=dm.model.stages[idx];
  if(!st||!st.card||!st.main) return;
  var toCard=dm.block.getAttribute('data-card-mode')!=='1';
  dm.block.setAttribute('data-card-mode', toCard?'1':'0');
  var img=dm.block.querySelector('[data-avatar-img]'), v=toCard?st.card:st.main;
  if(img){ img.src=v[1]; img.alt=detail.getAttribute('data-detail')+' '+v[0]; img.title=toCard?'點圖切回半身':'點圖切換卡面'; }
  var cap=dm.block.querySelector('[data-avatar-cap]'); if(cap)cap.textContent=v[0];
  var hint=dm.block.querySelector('[data-card-hint]'); if(hint)hint.textContent=toCard?'點圖切回半身 ⇄':'點圖切換卡面 ⇄';
}
function handleTab(detail, tb) {
  var c = byName[detail.getAttribute('data-detail')];
  detail.querySelectorAll('[data-tab],[data-stage]').forEach(function(b){ var on = b===tb; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  var intro = tb.hasAttribute('data-tab');
  var pi = detail.querySelector('[data-pane="intro"]'), pr = detail.querySelector('[data-pane="radar"]');
  if (pi) pi.hidden = !intro;
  if (pr) pr.hidden = intro;
  if (!intro) {
    var st = +tb.getAttribute('data-stage'), g = CHAR_GRADES[c.name];
    var rd = detail.querySelector('[data-radar]'); if (rd) rd.innerHTML = radar({name:c.name,_stage:st});
    var note = detail.querySelector('[data-radar-note]'); if (note && g) note.textContent = g[0][st] + '・六維分級 EX～C';
    syncStage(detail, st);
  }
}

function stageSwitch(c){ var g=CHAR_GRADES[c.name]; if(!g) return ''; if(!g[2]) return '<p class="wiki-stage-note">'+esc(g[0][0])+'・六維分級 EX～C</p>';
 return '<div class="wiki-switch" data-stage-switch>' + g[0].map(function(lb,i){ return '<button type="button" data-stage="'+i+'" class="'+(i===0?'on':'')+'" aria-pressed="'+(i===0)+'">'+esc(lb)+'</button>'; }).join('') + '</div>'; }

function syncStage(detail,stage){ if(detail.getAttribute('data-detail')==='亞德') setAvatar(detail, stage===0?1:3); }
function variantBlock(c){ var slug=SLUGS[c.name]; var stages=CHAR_STAGES[slug]; if(slug==='adel'&&stages){stages=JSON.parse(JSON.stringify(stages));stages[0].items.sort(function(){return Math.random()-.5});} if(!stages){ var vs=CHAR_VARIANTS[slug]; if(!vs||!vs.length) return ''; stages=[{"name":"立繪","items":vs}]; }
  var st=stages[0];
  return '<div class="wiki-variant" data-stages="'+esc(JSON.stringify(stages))+'" data-stage-idx="0" data-charname="'+esc(c.name)+'"><h4>衣櫃</h4>' +
  '<div class="stage-head"><button type="button" class="stage-nav" data-stage-prev aria-label="上一個階段">‹</button><strong data-stage-name>'+esc(st.name)+'</strong><button type="button" class="stage-nav" data-stage-next aria-label="下一個階段">›</button></div>' +
  '<figure class="stage-main"><img data-stage-img src="'+esc(st.items[0][1])+'" alt="'+esc(c.name+' '+st.items[0][0])+'" data-full="'+esc(st.items[0][1])+'" data-cap="'+esc(c.name+'・'+st.items[0][0])+'"><figcaption data-stage-cap>'+esc(st.items[0][0])+'</figcaption></figure>' +
  '<div class="stage-thumbs" data-stage-thumbs>' + st.items.map(function(v,i){ return '<button type="button" class="stage-thumb'+(i===0?' on':'')+'" data-thumb="'+i+'"><img src="'+esc(v[1])+'" alt="'+esc(v[0])+'" loading="lazy"><span>'+esc(v[0])+'</span></button>'; }).join('') + '</div></div>'; }

var byName = {};
WIKI_CHARACTERS.forEach(function (c) { byName[c.name] = c; });
grid.classList.remove('wiki-char-grid');
grid.innerHTML = routes.map(function (route) {
  return '<section class="wiki-route is-' + route.id + ' ' + (['adel','long'].indexOf(route.id)>=0?'is-main':'is-support') + '" style="--route-c:' + route.color + '" aria-label="' + esc(route.title) + '">' +
    '<div class="wiki-route-head"><h3>' + esc(route.title) + '</h3><span>' + esc(route.desc) + '</span></div>' +
    '<div class="wiki-card-grid">' +
    route.members.map(function (name) { return byName[name] ? card(byName[name], route) : ''; }).join('') +
    '</div></section>';
}).join('');
var lightbox = document.createElement('div');
lightbox.className = 'wiki-lightbox'; lightbox.hidden = true;
lightbox.innerHTML = '<div class="wiki-lightbox-backdrop" data-close></div><div class="wiki-lightbox-panel" role="dialog" aria-modal="true"><button type="button" class="wiki-lightbox-close" data-close aria-label="關閉">×</button><div class="wiki-lightbox-body"></div></div>';
document.body.appendChild(lightbox);
function closeLightbox(){ lightbox.hidden = true; document.body.style.overflow=''; }
lightbox.addEventListener('click', function(ev){ if (ev.target.closest('[data-close]')) closeLightbox(); });
document.addEventListener('keydown', function(ev){ if (ev.key !== 'Escape') return; var ib = document.getElementById('img-lightbox'); if (ib && !ib.hidden) return; closeLightbox(); });
grid.addEventListener('click', function (ev) {
  var sb = ev.target.closest('[data-tab],[data-stage]'); var vb = ev.target.closest('[data-variant]');
  if (sb) { handleTab(sb.closest('.wiki-detail'), sb);
    return;
  }
  if (vb) { var d2 = vb.closest('.wiki-detail'); var c2 = byName[d2.getAttribute('data-detail')];
    var vs = CHAR_VARIANTS[SLUGS[c2.name]]; var v = vs[+vb.getAttribute('data-variant')];
    d2.querySelectorAll('[data-variant]').forEach(function(b){ b.classList.toggle('on', b===vb); });
    var img = d2.querySelector('[data-variant-img]'); img.src = v[1]; img.alt = c2.name + ' ' + v[0]; img.parentElement.href = v[1];
    return;
  }
  var btn = ev.target.closest('[data-char]'); if (!btn) return;
  var route = routes.filter(function (r) { return r.members.indexOf(btn.getAttribute('data-char')) >= 0; })[0];
  var body = lightbox.querySelector('.wiki-lightbox-body');
  body.className = 'wiki-lightbox-body wiki-detail';
  body.setAttribute('data-detail', btn.getAttribute('data-char'));
  body.style.setProperty('--route-c', route.color);
  body.innerHTML = detailHtml(byName[btn.getAttribute('data-char')], route);
  lightbox.hidden = false; document.body.style.overflow = 'hidden';
  lightbox.querySelector('.wiki-lightbox-panel').scrollTop = 0;
});
lightbox.addEventListener('click', function (ev) {
  var sj = ev.target.closest('[data-stage-jump]');
  if (sj) { setAvatar(sj.closest('.wiki-detail'), +sj.getAttribute('data-stage-jump')); return; }
  if (ev.target.closest('[data-main-toggle],[data-card-hint]')) { toggleCard(ev.target.closest('.wiki-detail')); return; }
  var avPrev = ev.target.closest('[data-avatar-prev]'), avNext = ev.target.closest('[data-avatar-next]'), avDot = ev.target.closest('[data-avatar-dot]');
  if (avPrev || avNext || avDot) { var ad = ev.target.closest('.wiki-detail'); var ab = ad.querySelector('[data-char-stage]'); var cur = +ab.getAttribute('data-avatar-idx');
    setAvatar(ad, avDot ? +avDot.getAttribute('data-avatar-dot') : cur + (avNext ? 1 : -1)); return; }
  var sb = ev.target.closest('[data-tab],[data-stage]'); var vb = ev.target.closest('[data-variant]');
  if (sb) { handleTab(sb.closest('.wiki-detail'), sb);
  }
  if (vb) { var d2 = vb.closest('.wiki-detail'); var c2 = byName[d2.getAttribute('data-detail')];
    var vs = CHAR_VARIANTS[SLUGS[c2.name]]; var v = vs[+vb.getAttribute('data-variant')];
    d2.querySelectorAll('[data-variant]').forEach(function(b){ b.classList.toggle('on', b===vb); });
    var img = d2.querySelector('[data-variant-img]'); img.src = v[1]; img.alt = c2.name + ' ' + v[0]; img.parentElement.href = v[1];
  }
});
})();

(function(){
 new MutationObserver(function(){
  var box=document.querySelector('.wiki-detail');if(!box||box.querySelector('.char-pn'))return;
  if(typeof WIKI_CHARACTERS==='undefined')return;
  var name=box.getAttribute('data-detail');
  var order=[].slice.call(document.querySelectorAll('[data-char]')).map(function(e){return e.getAttribute('data-char')}).filter(function(v,idx,a){return a.indexOf(v)===idx});var i=order.indexOf(name);if(i<0)return;var chars=order.map(function(n){return WIKI_CHARACTERS.find(function(c){return c.name===n})||{name:n,img:''}});
  var prev=chars[(i-1+chars.length)%chars.length];
  var next=chars[(i+1)%chars.length];
  var div=document.createElement('div');div.className='char-pn';
  div.innerHTML='<button type="button" class="pn-card" data-goto="'+prev.name+'"><img src="'+prev.img+'" alt=""><span>← 上一位<br><strong>'+prev.name+'</strong></span></button><button type="button" class="pn-card" data-goto="'+next.name+'"><span>下一位 →<br><strong>'+next.name+'</strong></span><img src="'+next.img+'" alt=""></button>';
  div.addEventListener('click',function(e){var b=e.target.closest('[data-goto]');if(!b)return;var t=b.getAttribute('data-goto');var cards=[].slice.call(document.querySelectorAll('[data-char],.wiki-card'));var el=cards.find(function(c){return (c.getAttribute('data-char')||'')===t})||cards.find(function(c){return c.textContent.includes(t)});if(el)el.click();});
  box.appendChild(div);
 }).observe(document.body,{childList:true,subtree:true});
})();

document.querySelectorAll('.wiki-route').forEach(function(sec){
 var h=sec.querySelector('h3');if(!h)return;var t=h.textContent.trim();
 if(t.indexOf('重要配角')===0||t==='隱藏'||t==='子世代'){
  var head=sec.querySelector('.wiki-route-head');if(!head||sec.dataset.done)return;sec.dataset.done='1';
  var body=document.createElement('div');while(head.nextSibling)body.appendChild(head.nextSibling);
  sec.appendChild(body);body.style.display='none';
  var ind=document.createElement('span');ind.textContent='展開 ▸';ind.style.cssText='float:right;cursor:pointer';head.appendChild(ind);
  head.style.cursor='pointer';head.addEventListener('click',function(){var o=body.style.display==='none';body.style.display=o?'':'none';ind.textContent=o?'收合 ▾':'展開 ▸';});
 }
});
