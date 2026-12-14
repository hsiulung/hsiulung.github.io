/* 三座 WIKI 共用互動外掛（差分切換、圖框放大、鍵盤導覽、深連結與主角作品） */

document.addEventListener('click', function(e){ var img = e.target.closest('img[data-full]'); var box = document.getElementById('img-lightbox'); if (img) { box.querySelector('img').src = img.getAttribute('data-full'); box.querySelector('figcaption').textContent = img.getAttribute('data-cap') || ''; box.hidden = false; return; } if (!box.hidden && box.contains(e.target)) box.hidden = true; });
document.addEventListener('keydown', function(e){ if (e.key === 'Escape') document.getElementById('img-lightbox').hidden = true; });
document.addEventListener('click', function(e){
  var root = e.target.closest('[data-stages]'); if (!root) return;
  var stages = JSON.parse(root.getAttribute('data-stages'));
  var idx = +root.getAttribute('data-stage-idx');
  function render(){
    var st = stages[idx]; root.setAttribute('data-stage-idx', idx);
    root.querySelector('[data-stage-name]').textContent = st.name;
    var img = root.querySelector('[data-stage-img]');
    img.src = st.items[0][1]; img.setAttribute('data-full', st.items[0][1]);
    img.setAttribute('data-cap', root.getAttribute('data-charname') + '・' + st.items[0][0]);
    root.querySelector('[data-stage-cap]').textContent = st.items[0][0];
    root.querySelector('[data-stage-thumbs]').innerHTML = st.items.map(function(v,i){ return '<button type="button" class="stage-thumb'+(i===0?' on':'')+'" data-thumb="'+i+'"><img src="'+v[1]+'" alt="'+v[0]+'" loading="lazy"><span>'+v[0]+'</span></button>'; }).join('');
  }
  if (e.target.closest('[data-stage-prev]')) { idx = (idx - 1 + stages.length) % stages.length; render(); }
  else if (e.target.closest('[data-stage-next]')) { idx = (idx + 1) % stages.length; render(); }
  else { var th = e.target.closest('[data-thumb]'); if (!th) return; var st = stages[idx]; var v = st.items[+th.getAttribute('data-thumb')];
    var img = root.querySelector('[data-stage-img]'); img.src = v[1]; img.setAttribute('data-full', v[1]);
    img.setAttribute('data-cap', root.getAttribute('data-charname') + '・' + v[0]);
    root.querySelector('[data-stage-cap]').textContent = v[0];
    root.querySelectorAll('[data-thumb]').forEach(function(b){ b.classList.toggle('on', b === th); }); }
});

document.querySelectorAll('.wiki-variant[data-stages]').forEach(function(root){
 if(root.querySelector('.stage-main'))return;
 var stages;try{stages=JSON.parse(root.getAttribute('data-stages'))}catch(e){return}
 root.setAttribute('data-stage-idx','0');
 function render(){
  var idx=+root.getAttribute('data-stage-idx'),st=stages[idx];
  root.innerHTML='<div class="stage-tabs">'+stages.map(function(x,i){return '<button type="button" class="stage-tab'+(i==idx?' on':'')+'" data-stage-tab="'+i+'">'+x.name+'</button>'}).join('')+'</div><div class="stage-head"><button type="button" class="stage-nav" data-stage-prev>‹</button><strong data-stage-name>'+st.name+'</strong><button type="button" class="stage-nav" data-stage-next>›</button></div>'
  +'<figure class="stage-main"><img data-stage-img src="'+st.items[0][1]+'" alt="'+st.items[0][0]+'" data-full="'+st.items[0][1]+'" data-cap="'+st.items[0][0]+'"><figcaption data-stage-cap>'+st.items[0][0]+'</figcaption></figure>'
  +'<div class="stage-thumbs" data-stage-thumbs>'+st.items.map(function(it,i){return '<button type="button" class="stage-thumb'+(i==0?' on':'')+'" data-thumb="'+i+'"><img src="'+it[1]+'" alt="'+it[0]+'" loading="lazy"><span>'+it[0]+'</span></button>'}).join('')+'</div>';
 }
 render();
 root.addEventListener('click',function(e){
  var idx=+root.getAttribute('data-stage-idx');
  if(e.target.closest('[data-stage-prev]')){root.setAttribute('data-stage-idx',(idx-1+stages.length)%stages.length);render();}
  var tab=e.target.closest('[data-stage-tab]');if(tab){root.setAttribute('data-stage-idx',tab.getAttribute('data-stage-tab'));render();}
  if(e.target.closest('[data-stage-next]')){root.setAttribute('data-stage-idx',(idx+1)%stages.length);render();}
 });
});
var bt=document.createElement('button');bt.className='wiki-backtop';bt.textContent='↑';bt.title='回到上面';bt.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};document.body.appendChild(bt);

document.querySelectorAll('.wiki-part-imgs').forEach(function(box){
 var imgs=[].slice.call(box.querySelectorAll('img')); if(imgs.length<=3)return;
 var page=0,pages=Math.ceil(imgs.length/3);
 box.style.position='relative';
 function show(){imgs.forEach(function(im,i){im.style.display=(i>=page*3&&i<page*3+3)?'':'none'})}
 var btn=document.createElement('button');btn.textContent='›';btn.title='下一組';
 btn.style.cssText='position:absolute;right:.2rem;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;cursor:pointer;border:1px solid var(--border);background:var(--surface);color:inherit;font-size:1.1rem';
 btn.onclick=function(){page=(page+1)%pages;show()};
 box.appendChild(btn);show();
});

/* 圖片放大：統一使用 #img-lightbox（單一圖層，點一次或 Esc 即關閉）。
   有 data-full 的圖由上方 #img-lightbox 腳本處理；切卡面主圖、上一位/下一位、角色卡按鈕不放大。 */
document.addEventListener('click',function(e){
 var img=e.target.closest('.stage-thumb img,.wiki-cp-section img,.char-detail img,.wiki-char-detail img,.stage-main img,.wiki-detail img,.wiki-card img');
 if(!img||img.hasAttribute('data-main-toggle')||img.hasAttribute('data-full')||img.closest('.pn-card,[data-char],#img-lightbox'))return;
 var box=document.getElementById('img-lightbox');if(!box)return;
 box.querySelector('img').src=img.currentSrc||img.src;
 box.querySelector('figcaption').textContent=img.getAttribute('data-cap')||'';
 box.hidden=false;
});

new MutationObserver(function(){
 document.querySelectorAll('.stage-thumbs').forEach(function(g){
  if(g.dataset.pick5)return;g.dataset.pick5='1';
  var items=[].slice.call(g.children);if(items.length<=5)return;
  var rest=items.slice(1).sort(function(){return Math.random()-.5}).slice(0,4);
  items.forEach(function(el,i){if(i!==0&&rest.indexOf(el)<0)el.style.display='none'});
 });
}).observe(document.body,{childList:true,subtree:true});

if(matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
(location.pathname.indexOf('/bluemoon')>=0?document.querySelectorAll('.wiki-mini-card:not(.is-hero)'):document.querySelectorAll('.wiki-mini-card')).forEach(function(c){
c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();var px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;c.style.transform='perspective(1200px) rotateY('+((px-.5)*10)+'deg) rotateX('+((.5-py)*8)+'deg)';});
c.addEventListener('pointerleave',function(){c.style.transform='';});
});}

/* 主角深連結：#char=名字 開角色卡；?from=book&book=id 顯示回書本詳情 */
(function(){
 var q=new URLSearchParams(location.search);
 if(q.get('from')==='book'&&/^[\w-]+$/.test(q.get('book')||'')){
  var back=document.createElement('a');back.className='wiki-return-book';
  back.href='../../shelf/#b='+encodeURIComponent(q.get('book'));
  back.textContent='← 回書本詳情';document.body.appendChild(back);
 }
 var m=location.hash.match(/^#char=(.+)$/);if(!m)return;
 var name=decodeURIComponent(m[1]);
 function open(){
  var cards=[].slice.call(document.querySelectorAll('[data-char]'));
  var el=cards.filter(function(c){return c.getAttribute('data-char')===name})[0]
      ||cards.filter(function(c){return c.getAttribute('data-char').indexOf(name)===0})[0];
  if(!el)return;
  var p=el;while(p){if(p.tagName==='DETAILS')p.open=true;if(p.hidden)p.hidden=false;p=p.parentElement;}
  el.click();
  var sec=document.getElementById('wiki-characters');if(sec)sec.scrollIntoView();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(open,60)});
 else setTimeout(open,60);
})();

/* 人物卡開啟時：鍵盤 ← → 切換上一位／下一位角色（優先於階段圖／地圖的左右鍵） */
document.addEventListener('keydown',function(e){
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 var t=e.target;
 if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
 var imgLb=document.getElementById('img-lightbox');
 if(imgLb&&!imgLb.hidden)return;
 if(document.querySelector('body>div[style*="z-index: 9999"],body>div[style*="z-index:9999"]'))return;
 var detail=document.querySelector('.wiki-lightbox:not([hidden]) .wiki-detail[data-detail]');
 if(!detail)return;
 var cards=detail.querySelectorAll('.char-pn .pn-card[data-goto]');
 var btn=cards.length?cards[e.key==='ArrowLeft'?0:cards.length-1]:null;
 if(!btn){
  var order=[].slice.call(document.querySelectorAll('[data-char]')).map(function(el){return el.getAttribute('data-char')}).filter(function(v,i,a){return a.indexOf(v)===i});
  var i=order.indexOf(detail.getAttribute('data-detail'));if(i<0||order.length<2)return;
  var name=order[(i+(e.key==='ArrowRight'?1:-1)+order.length)%order.length];
  btn=document.querySelector('[data-char="'+name.replace(/"/g,'\\"')+'"]');
 }
 if(!btn)return;
 e.preventDefault();e.stopPropagation();
 btn.click();
},true);

/* 主角作品：併入階段切換列（初期/大公時期/…/主角作品）。設定在 characters-config.js：
   WIKI_UI.works（show/label/hideTypes）／CHAR_WORKS[名字或slug] 單人自訂 [{title,id|href}]。
   本傳分冊預設隱藏、本傳只列總覽一筆，後傳/外傳/前傳列篇名。 */
(function(){
 var cfg=(window.WIKI_UI||{}).works||{}; if(cfg.show===false) return;
 var works=null;
 function matchTokens(group){
  return String(group||'').split(/[｜×&、,，（）()\s]+/).map(function(x){
   return x.trim().replace(/(?:夫人)?外傳$/, '');
  }).filter(Boolean);
 }
 function listFor(name){
  var slug=(typeof SLUGS!=='undefined'&&SLUGS[name])||'';
  var custom=(typeof CHAR_WORKS!=='undefined'&&(CHAR_WORKS[name]||CHAR_WORKS[slug]))||null;
  if(custom) return custom;
  if(!works) return null;
  var hide=cfg.hideTypes||['本傳分冊'], seen={}, out=[];
  works.forEach(function(w){
   var names=matchTokens(w.group);
   if(names.indexOf(name)<0||hide.indexOf(w.type)>=0||seen[w.id])return;
   seen[w.id]=1; out.push(w);
  });
  return out;
 }
 function fill(){
  var box=document.querySelector('.wiki-detail'); if(!box) return;
  var name=box.getAttribute('data-detail'); if(!name) return;
  var pane=box.querySelector('[data-pane="works"]');
  if(!pane||pane.dataset.worksLoaded==='1') return;
  var list=listFor(name); if(!list) return;
  pane.dataset.worksLoaded='1';
  var btn=box.querySelector('[data-works-tab]');
  if(!list.length){
   pane.innerHTML='<p class="char-works-empty">主角作品整理中</p>';
   if(btn&&location.pathname.indexOf('/bluemoon')>=0) btn.hidden=false;
   return;
  }
  var links='<div class="char-works-list">'+list.map(function(x){
   var href=x.href||('../../shelf/#b='+x.id);
   return '<a href="'+href+'">'+x.title+'</a>';
  }).join('')+'</div>';
  if(pane.hasAttribute('data-works-inline')){ pane.innerHTML='<h4 class="char-works-head">'+(cfg.label||'主角作品')+'</h4>'+links; pane.hidden=false; return; }
  if(!btn) return;
  pane.innerHTML=links;
  btn.hidden=false;
 }
 fetch('../../content/works.md').then(function(r){return r.text()}).then(function(md){
  works=[]; var cur=null;
  md.split(/\r?\n/).forEach(function(line){
   if(/^##\s+/.test(line)){ if(cur&&cur.id&&cur.group)works.push(cur); cur=null; return; }
   var m=line.match(/^###\s+(.+)$/);
   if(m){ if(cur&&cur.id&&cur.group)works.push(cur); cur={title:m[1].trim(),id:'',group:'',type:''}; return; }
   if(!cur) return;
   var i=line.match(/^- id: (\S+)/); if(i)cur.id=i[1];
   var t=line.match(/^- 類型: (.+)$/); if(t)cur.type=t[1].trim();
   var g=line.match(/^- 角色組: (.+)$/); if(g)cur.group=g[1];
  });
  if(cur&&cur.id&&cur.group)works.push(cur);
  fill();
 }).catch(function(){ works=[]; fill(); });
 new MutationObserver(fill).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('click',function(e){
  var btn=e.target.closest('[data-works-tab]'); if(!btn) return;
  fill();
  var box=btn.closest('.wiki-detail'); if(!box) return;
  var pane=box.querySelector('[data-pane="works"]'), intro=box.querySelector('[data-pane="intro"]');
  if(!pane||!pane.hidden) return; var show=true;
  pane.hidden=!show; if(intro)intro.hidden=show;
  btn.classList.toggle('on',show); btn.setAttribute('aria-pressed',show);
  if(show) box.querySelectorAll('[data-stage-jump]').forEach(function(b){b.classList.remove('on');b.setAttribute('aria-pressed','false');});
 });
})();
