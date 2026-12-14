/* 美術館 TAG 篩選、批次載入與燈箱控制器 */
(function () {
var ITEMS = window.GALLERY_ITEMS || [];
var series='all',char='全部',cp='全部',type='全部',group='全部',charOpen=false;
var BM_GROUPS=[['亞德路線',['亞德','珞緹雅','聖','翼姬']],['龍路線',['龍','伊芙蕾希雅','徹','艾歐娜']],['由希・紫晶路線',['由希','琉璃','尤爾','紫晶','沙']],['重要配角・神族勢力',['希尼斯','拉娜','威尼爾','亞瑟','優華']],['重要配角・魔族勢力',['星澄','露','新','奈','維亞']],['重要配角・其他未知',['龍刑','龍霞','龍翔','溫']],['隱藏',['月']],['子世代',['月凝','瑀','璇']]];
function groupOf(c){for(var k=0;k<BM_GROUPS.length;k++){if(BM_GROUPS[k][1].indexOf(c)>=0)return BM_GROUPS[k][0]}return '全部'}
function groupMembers(g){for(var k=0;k<BM_GROUPS.length;k++){if(BM_GROUPS[k][0]===g)return BM_GROUPS[k][1]}return null}
var S=[['all','全部'],['bluemoon','☾ 藍月傳說'],['nandu','♜ 南都冒險譚'],['requiem','♪ 安魂曲']];
function uniq(a){return ['全部'].concat([...new Set(a.filter(Boolean))])}
function btns(el,list,cur,attr){el.innerHTML=list.map(function(t){return '<button type="button" aria-pressed="'+(cur===t)+'" class="'+(cur===t?'on':'')+'" data-'+attr+'="'+t+'">'+t+'</button>'}).join('')}

var PAGE=24,currentList=[],shown=0;
ITEMS=ITEMS.filter(function(i,idx){return ITEMS.findIndex(function(j){return j.src===i.src})===idx});
function figHtml(i){return '<figure><img loading="lazy" decoding="async" data-i="'+ITEMS.indexOf(i)+'" src="'+i.src+'" alt="'+i.title+'"><figcaption>'+i.title+'<br><small>'+i.sname+'・'+i.tag+'</small></figcaption></figure>'}
function appendBatch(){
 var next=currentList.slice(shown,shown+PAGE);
 if(next.length)grid.insertAdjacentHTML('beforeend',next.map(figHtml).join(''));
 shown+=next.length;
 count.textContent='顯示 '+shown+' / '+currentList.length+' 張';
 var more=document.getElementById('more');
 more.hidden=shown>=currentList.length;
 if(!more.hidden)more.textContent='載入更多（還剩 '+(currentList.length-shown)+' 張）';
}
document.getElementById('more').onclick=appendBatch;
if(typeof IntersectionObserver!=='undefined'){
 new IntersectionObserver(function(es){if(es[0].isIntersecting&&shown<currentList.length)appendBatch()},{rootMargin:'600px'}).observe(document.getElementById('sentinel'));
}
function render(){
 tabs.innerHTML=S.map(function(x){return '<button type="button" aria-pressed="'+(series===x[0])+'" class="'+(series===x[0]?'on':'')+'" data-s="'+x[0]+'">'+x[1]+'</button>'}).join('');
 var pool=ITEMS.filter(function(i){return series==='all'||i.series===series});
 var present=[...new Set(pool.map(function(i){return i.char}).filter(Boolean))];
 var isBM=(series==='bluemoon');
 document.getElementById('grouprow').style.display=isBM?'':'none';
 document.getElementById('charpanel').hidden=!charOpen;
 document.getElementById('chartoggle').innerHTML='<button type="button" id="char-toggle-btn" aria-expanded="'+charOpen+'" aria-controls="charpanel" class="'+(char!=='全部'?'on':'')+'">'+(charOpen?'收合角色 ▴':(char!=='全部'?char+'・展開角色 ▾':'展開角色頭像 ▾'))+'</button>';
 if(!isBM)group='全部';
 var glist=['全部'].concat(BM_GROUPS.filter(function(g){return g[1].some(function(c){return present.indexOf(c)>=0})}).map(function(g){return g[0]}));
 if(glist.indexOf(group)<0)group='全部';
 btns(document.getElementById('groups'),glist,group,'g');
 var members=groupMembers(group);
 var ordered=isBM?BM_GROUPS.reduce(function(a,g){return a.concat(g[1])},[]).filter(function(c){return present.indexOf(c)>=0}).concat(present.filter(function(c){return groupOf(c)==='全部'})):present;
 var chars=['全部'].concat(members?ordered.filter(function(c){return members.indexOf(c)>=0}):ordered);
 var cps=uniq(pool.map(function(i){return i.cp})),types=uniq(pool.map(function(i){return i.type}));
 if(chars.indexOf(char)<0)char='全部'; if(cps.indexOf(cp)<0)cp='全部'; if(types.indexOf(type)<0)type='全部';
 document.getElementById('chars').innerHTML=chars.map(function(c){
   if(c==='全部')return '<button type="button" class="avatar-btn'+(char===c?' on':'')+'" data-c="全部" aria-pressed="'+(char===c)+'" title="全部角色"><span class="avatar-all" aria-hidden="true">✦</span><span class="an">全部</span><span class="ac">'+pool.length+' 張</span></button>';
   var mine=pool.filter(function(i){return i.char===c});
   var first=mine.filter(function(i){return i.type==='衣櫃'})[0]||mine[0];
   return '<button type="button" class="avatar-btn'+(char===c?' on':'')+'" data-c="'+c+'" aria-pressed="'+(char===c)+'" title="只看'+c+'"><img loading="lazy" decoding="async" src="'+first.src+'" alt=""><span class="an">'+c+'</span><span class="ac">'+mine.length+' 張</span></button>';
 }).join('');
 btns(document.getElementById('cps'),cps,cp,'p');btns(document.getElementById('types'),types,type,'t');
 var list=pool.filter(function(i){return (!members||members.indexOf(i.char)>=0)&&(char==='全部'||i.char===char)&&(cp==='全部'||i.cp===cp)&&(type==='全部'||i.type===type)});
 currentList=list; shown=0; grid.innerHTML=list.length?'':'<p class="empty">這個篩選下還沒有圖，換個條件看看。</p>'; appendBatch();
}
tabs.onclick=function(e){if(e.target.dataset.s){series=e.target.dataset.s;group=char=cp=type='全部';render()}};
document.body.onclick=function(e){if(e.target.id==='char-toggle-btn'){charOpen=!charOpen;render();return}var el=e.target.closest?e.target.closest('[data-g],[data-c],[data-p],[data-t]'):null;if(!el)return;var d=el.dataset;if(d.g){group=d.g;char='全部'}if(d.c)char=d.c;if(d.p)cp=d.p;if(d.t)type=d.t;render()};
document.getElementById('clear').onclick=function(){series='all';group=char=cp=type='全部';charOpen=false;render()};
var LB_ACCENT={bluemoon:'#2c4c70',nandu:'#14532d',requiem:'#6d28d9'};
function esc(t){return String(t||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function openLb(item){
 var pos=currentList.indexOf(item); if(pos<0)pos=0;
 var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','圖片大圖檢視，Esc 關閉，左右鍵切換');
 function cardHtml(i){
  var who=i.char||i.cp||i.sname.replace(/^[☾♜♪]\s*/,'');
  var mine=i.char?ITEMS.filter(function(x){return x.char===i.char&&x.series===i.series}):(i.cp?ITEMS.filter(function(x){return x.cp===i.cp&&x.series===i.series}):[]);
  var thumb=(mine.filter(function(x){return x.type==='衣櫃'})[0]||i).src;
  var wiki='../wiki/'+i.series+'/'+(i.char?'#char='+encodeURIComponent(i.char):'');
  var filterBtn=i.char?'<button type="button" data-act="char">只看'+esc(i.char)+'</button>':(i.cp?'<button type="button" data-act="cp">只看'+esc(i.cp)+'</button>':'');
  return '<div class="who"><img src="'+esc(thumb)+'" alt=""><div><h2>'+esc(who)+'</h2><div class="series">'+esc(i.sname)+(mine.length?'・共 '+mine.length+' 張':'')+'</div></div></div>'
   +'<div class="ttl">'+esc(i.title)+'</div><div class="meta">'+esc(i.tag)+(i.type?'・'+esc(i.type):'')+'</div>'
   +'<div class="acts">'+filterBtn+'<a href="'+wiki+'">前往 WIKI →</a></div><button type="button" class="x" data-act="hide" aria-label="收起介紹卡">×</button>';
 }
 function draw(){
  var i=currentList[pos]; if(!i)return;
  lb.style.setProperty('--lb-accent',LB_ACCENT[i.series]||'#8a6d2f');
  lb.innerHTML='<img class="main" src="'+esc(i.src)+'" alt="'+esc(i.title)+'">'
   +'<button type="button" class="lb-nav lb-prev" data-act="prev" aria-label="上一張">‹</button>'
   +'<button type="button" class="lb-nav lb-next" data-act="next" aria-label="下一張">›</button>'
   +'<button type="button" class="lb-close" data-act="close" aria-label="關閉">×</button>'
   +'<span class="lb-count">'+(pos+1)+' / '+currentList.length+'</span>'
   +'<aside class="lb-card" aria-label="人物介紹卡">'+cardHtml(i)+'</aside>'
   +'<button type="button" class="lb-show" data-act="show" hidden>人物介紹</button>';
 }
 function close(){lb.remove();document.removeEventListener('keydown',keys)}
 function keys(e){
  if(e.key==='Escape')close();
  else if(e.key==='ArrowLeft'){pos=(pos-1+currentList.length)%currentList.length;draw()}
  else if(e.key==='ArrowRight'){pos=(pos+1)%currentList.length;draw()}
 }
 lb.onclick=function(e){
  var b=e.target.closest?e.target.closest('[data-act]'):null;
  if(!b){if(e.target===lb)close();return}
  var act=b.dataset.act,i=currentList[pos];
  if(act==='close')close();
  else if(act==='prev'){pos=(pos-1+currentList.length)%currentList.length;draw()}
  else if(act==='next'){pos=(pos+1)%currentList.length;draw()}
  else if(act==='hide'){lb.querySelector('.lb-card').hidden=true;lb.querySelector('.lb-card').classList.remove('open');lb.querySelector('.lb-show').hidden=false}
  else if(act==='show'){var c=lb.querySelector('.lb-card');c.hidden=false;c.classList.add('open');lb.querySelector('.lb-show').hidden=true}
  else if(act==='char'||act==='cp'){
   series=i.series;group='全部';
   if(act==='char'){char=i.char;cp='全部';charOpen=true;if(series==='bluemoon')group=groupOf(char)}else{cp=i.cp;char='全部'}
   type='全部';close();render();window.scrollTo({top:0,behavior:'smooth'});
  }
 };
 document.addEventListener('keydown',keys);
 draw();document.body.appendChild(lb);
}
grid.onclick=function(e){if(e.target.tagName!=='IMG')return;var i=ITEMS[+e.target.dataset.i];if(i)openLb(i)};
var q=new URLSearchParams(location.search);if(q.get('series'))series=q.get('series');if(q.get('char')){char=q.get('char');charOpen=true}if(q.get('tag')){cp=q.get('tag')}if(q.get('type')){type=q.get('type')}if(char==='斐斯特蕾雅')char='紫晶';if(q.get('group'))group=q.get('group');else if(series==='bluemoon'&&char!=='全部')group=groupOf(char);render();
})();
