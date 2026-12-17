'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 panel:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>',
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 file:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 cards:'<path d="M5 17 2 7l13-4 1 3"/><rect x="6" y="8" width="16" height="12" rx="2"/><path d="M11 14h6m-3-3v6"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 right:'<path d="m9 6 6 6-6 6"/>',up:'<path d="m6 15 6-6 6 6"/>',
 ext:'<path d="M6 18 18 6M7 6h11v11"/>',
 moon:'<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5m11-11L19 5"/>',
 save:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.8 2.8 5.2-5.6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 fire:'<path d="M12 2c2 5-2 7-4 9-.4-1-.6-2-1.8-3.2C5 10 3 12.2 4.3 16.5a8 8 0 0 0 15.4-1.7C20.4 9.4 16.4 5 12 2Z"/><path d="M12 21c-4-1-4-4-.7-7 1.8-1.7 1.7-2.5 1.7-2.5s6 6.7-1 9.5Z"/>',
 fold:'<path d="m6 3 6 6 6-6M6 21l6-6 6 6"/>',open:'<path d="m6 9 6-6 6 6M6 15l6 6 6-6"/>',
 ask:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 3.9 2.3c-1 .7-1.4 1.2-1.4 2.3M12 17h.01"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>'
};
const ic=k=>'<svg class="i '+(k==="ext"?"ext":"icon-"+k)+'" aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>';
$$('[data-i]').forEach(e=>e.outerHTML=ic(e.dataset.i));
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=s=>s.split('\x60').map((p,i)=>i%2?'<code>'+esc(p)+'</code>':esc(p).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')).join('');
const snippet=s=>s?'<pre>'+s.split('\n').map(line=>{
 const [core,...comment]=line.split('//');
 return esc(core).replace(/\b(int|void|double|class|struct|if|while|return|for|bool|else|new|delete|const|virtual|template|try|throw|catch|auto|char|static|public|private|override|this|nullptr|false|true)\b/g,'<b>$1</b>')+(comment.length?'<em>//'+esc(comment.join('//'))+'</em>':'');
}).join('\n')+'</pre>':'';
const {ch,items,papers,refs}=pack, pad=n=>String(n).padStart(2,'0'), distinct=arr=>Array.from(new Set(arr)), range=(a,b)=>a+(b>a?'–'+b:'');
// Only the reader's current tab can use the selected PDFs. Never persist file names or blob URLs.
const localPdfs = new Map();
const reader = $('#reader'), picker = $('#docFile'), pdfAction = $('#openPdf');
const link = (doc,page) => 'href="#reader" data-doc="'+doc+'" data-page="'+page+'" aria-haspopup="dialog"';
let reading = null;
function readerReady(){
  const {doc,page}=reading, url=localPdfs.get(doc);
  pdfAction.hidden=!url;
  $('#fileLabel').textContent=url?'更换 PDF':'选择本机 PDF';
  if(url) pdfAction.href=url+'#page='+page;
  else pdfAction.removeAttribute('href');
  pdfAction.textContent='打开 PDF 第 '+page+' 页';
  $('#readerStatus').textContent=url?'已选择本机文件。若浏览器未自动定位，请按上方 PDF 页序查找。':'';
}
function showReader(doc,page){
  reading={doc,page};
  $('#readerTitle').textContent=doc?papers[doc]+' 学年真题':'教材原文';
  $('#filePrompt').textContent=doc?'试卷标记「'+papers[doc]+'」':'《C++程序设计——思想与方法》慕课版第 4 版';
  $('#pageGuide').textContent=doc?'PDF 第 '+page+' 页':(page>9?'书上第 '+(page-9)+' 页　·　':'目录　·　')+'PDF 第 '+page+' 页';
  picker.value='';
  readerReady();
  reader.showModal();
}
picker.addEventListener('change',async()=>{
  const file=picker.files[0], selected=reading;
  if(!file || !selected)return;
  const {doc}=selected;
  try{
    const start=await file.slice(0,16).text();
    if(reading!==selected || picker.files[0]!==file)return;
    if(!start.trimStart().startsWith('%PDF-'))throw Error('Invalid PDF');
    if(localPdfs.has(doc))URL.revokeObjectURL(localPdfs.get(doc));
    localPdfs.set(doc,URL.createObjectURL(file.slice(0,file.size,'application/pdf')));
    readerReady();
    pdfAction.focus();
  }catch{
    if(reading===selected)$('#readerStatus').textContent='无法打开该文件，请选择有效的 PDF。';
  }
});
$('#readerClose').onclick=()=>reader.close();
reader.addEventListener('close',()=>{reading=null;picker.value=''});
reader.addEventListener('click',e=>{
  const r=reader.getBoundingClientRect();
  if(e.target===reader && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))reader.close();
});
pdfAction.addEventListener('click',()=>reader.close());
const data=items.map(([id,title,pages,x,y,code,q,a])=>{
 const r=refs.filter(t=>t[4].includes(id)).sort((a,b)=>b[0]-a[0]), years=distinct(r.map(t=>t[0])),c=Math.floor(id/10);
 const search=[title,x,y,code,q,a,ch[c][0],...r.map(t=>t[2]+' '+t[3])].join(' ').toLowerCase();
 return {id,title,pages,x,y,code,q,a,c,r,years,search,recent:years.filter(n=>n>=12).length,hot:years.length>=8};
});
const get=id=>data.find(m=>m.id===+id);
const short=['全部章节','绪论','程序的基本组成','分支程序设计','循环程序设计','函数','数组','指针','结构体与链表','模块化开发','创建新的类型','运算符重载','组合与继承','模板','输入/输出与文件','异常处理','容器和迭代器'];
const dlg=$('#dialog'), body=$('#body'), input=$('#find'), key='cpp-review-4-v1', phone=()=>matchMedia('(max-width:940px)').matches;
let saved={},persist=true;
try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{persist=false}
const validIds=ids=>Array.isArray(ids)?ids.filter(id=>typeof id==='number'&&get(id)):[];
const done=new Set(validIds(saved.done)),bookmarks=new Set(validIds(saved.bookmarks)),collapsed=new Set();
let recentOnly=false,dark=!!saved.dark, chapter=0, tab=0, visible=[], qz, timer, lastPaper=16;
function store(){try{localStorage.setItem(key,JSON.stringify({done:[...done],bookmarks:[...bookmarks],dark}))}catch{persist=false}}
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('visible'),1750)}
function theme(){document.documentElement.classList.toggle('dark',dark);$('#theme').innerHTML=ic(dark?'sun':'moon');$('#theme').title=dark?'切换浅色模式':'切换深色模式'}
function stats(){$('#progress').textContent=done.size+' / '+data.length;$('.meter span').style.width=(done.size/data.length*100)+'%'}
function nav(){
 $('#nav').innerHTML=short.map((s,c)=>'<a data-ch="'+c+'" class="navItem" href="#'+(c?'ch'+c:'all')+'" title="'+(c?'第 '+c+' 章 '+ch[c][0]:s)+'">'+(c?'<span class="num">'+pad(c)+'</span>':ic('grid'))+s+'<small>'+data.filter(m=>!c||m.c===c).length+'</small></a>').join('');
}
function match(m,term){
 if(!term)return true;
 return term.split(/\s+/).every(s=>/^(19|20)\d\d/.test(s)?m.years.some(n=>papers[n].includes(s.replaceAll('–','-'))):m.search.includes(s));
}
const passes=(m,t)=>[true,m.hot,!done.has(m.id),bookmarks.has(m.id)][t];
function view(){
 const word=input.value.trim().toLowerCase(),scope=data.filter(m=>(!chapter||m.c===chapter)&&match(m,word));
 visible=scope.filter(m=>passes(m,tab)&&(!recentOnly||tab!==1||m.recent===5));
 $$('.navItem').forEach(n=>{const sel=+n.dataset.ch===chapter;n.classList.toggle('active',sel);if(sel)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')});
 $('h1').textContent=chapter?'第 '+chapter+' 章　'+short[chapter]:'C++ 期末背诵清单';
 const here=data.filter(m=>!chapter||chapter===m.c),num=distinct(here.flatMap(m=>m.years)).length;
 $('#meta').innerHTML=(num?'<span>'+ic('file')+num+' 份真题</span>':'<span>教材补充</span>')+'<i></i><span>'+ic('book')+(chapter?'教材 '+range(ch[chapter][1],ch[chapter][2])+' 页':'16 个章节')+'</span><i></i><span>'+ic('layers')+here.length+' 个考点</span>';
 $('#quizLabel').textContent=word||tab?'按筛选自测':chapter?'本章自测':'开始自测';
 $('[data-do="quiz"]').disabled=!visible.length;
 $('#tabs').innerHTML=['全部考点','高频必背','待掌握','我的收藏'].map((t,n)=>'<button data-tab="'+n+'" class="'+(tab===n?'sel':'')+'" aria-pressed="'+(tab===n)+'">'+(n?ic(['','fire','clock','save'][n]):'')+t+(tab===n?'<b>'+visible.length+'</b>':'')+'</button>').join('');
 const msg=[];
 if(tab===1)msg.push('至少 8 份真题涉及，同一份卷只计一次。','<label class="recent" title="2018–2019 至 2022–2023"><input type="checkbox" id="recent" '+(recentOnly?'checked':'')+'>近五份卷都考过</label>');
 if(word)msg.push('“'+esc(input.value.trim())+'” 匹配 '+visible.length+' 个考点');
 if(!persist)msg.push('当前浏览器只在本次打开时保留记录。');
 $('#notice').innerHTML=msg.length?'<div class="hint">'+ic('info')+msg.join(' ')+(word?'<button data-do="clear">清除搜索</button>':'')+'</div>':'';
 $('#list').innerHTML=distinct(visible.map(m=>m.c)).map(c=>{
  const group=visible.filter(m=>m.c===c);
  return '<section id="section'+c+'"><div class="chapterHead"><span class="id" aria-label="第'+c+'章">'+pad(c)+'</span><h2>'+ch[c][0]+'</h2><small>'+group.length+' 个考点</small><a class="infoLink" '+link(0,ch[c][1]+9)+'>'+ic('book')+'教材 '+ch[c][1]+'–'+ch[c][2]+' 页'+ic('ext')+'</a></div>'+group.map(card).join('')+'</section>';
 }).join('')||'<div class="empty"><h3>'+(word?'没有找到匹配考点':tab===3?'还没有收藏，点击考点右上角的书签即可加入':tab===2?'当前范围已全部掌握': '本章没有达到高频标准的考点')+'</h3><button class="subtle" data-do="reset">查看全部考点</button></div>';
 foldText();stats();
}
function card(m){
 const id=m.id,f=m.years.length,close=collapsed.has(id),[a,b]=m.pages[0];
 const tag=m.hot?'<span class="hot">'+ic('fire')+'高频必背</span>':'<span class="normal">'+(f>=4?'常考':'了解')+'</span>';
 return '<article id="p'+id+'" class="'+(close?'closed':'')+'" data-id="'+id+'"><div class="cardHead"><h3><button data-do="expand" aria-expanded="'+!close+'">'+m.title+(f?tag:'<span class="normal">教材补充</span>')+'</button></h3><button data-do="save" aria-label="收藏'+m.title+'" aria-pressed="'+bookmarks.has(id)+'" class="ico '+(bookmarks.has(id)?'saved':'')+'" title="收藏考点">'+ic('save')+'</button><button data-do="expand" aria-label="展开或收起考点" aria-expanded="'+!close+'" class="ico arrow">'+ic('up')+'</button></div><div class="content"><ul class="bullets"><li>'+fmt(m.x)+'</li><li>'+fmt(m.y)+'</li></ul>'+snippet(m.code)+'</div><div class="cardFoot"><a '+link(0,a)+' title="教材第 '+range(a-9,b-9)+' 页，对应 PDF 第 '+range(a,b)+' 页">'+ic('book')+'教材 '+range(a-9,b-9)+' 页'+ic('ext')+'</a><button data-do="ref" title="查看教材 PDF 页码和对应真题">'+ic('file')+(f?f+' 份真题':'页码详情')+ic('right')+'</button><button class="cardQuiz" data-do="single" title="自测这一点">'+ic('ask')+'自测</button><button class="master" data-do="done" data-yes="'+done.has(id)+'" aria-pressed="'+done.has(id)+'">'+ic('check')+(done.has(id)?'已掌握':'标为掌握')+'</button></div></article>';
}
function foldText(){
 const btn=$('#fold'),all=visible.every(m=>collapsed.has(m.id));
 btn.disabled=!visible.length;btn.title=all?'全部展开':'全部收起';btn.innerHTML=ic(all?'open':'fold')+btn.title;
}
function toggle(k,v){
 const node=$('#p'+k);
 if(!node)return;
 if(v)collapsed.add(k);else collapsed.delete(k);
 node.classList.toggle('closed',v);
 node.querySelectorAll('[data-do="expand"]').forEach(b=>b.setAttribute('aria-expanded',!v));
}
function go(c,write=true){
 chapter=c;tab=0;recentOnly=false;input.value='';if(phone())document.body.classList.remove('narrow');
 if(write)history.pushState(null,'','#'+(c?'ch'+c:'all'));
 view();window.scrollTo(0,0);
 const curr=$('.navItem.active'),nav=$('#nav');
 if(curr.offsetTop+curr.offsetHeight>nav.offsetTop+nav.clientHeight+nav.scrollTop||curr.offsetTop<nav.offsetTop+nav.scrollTop)nav.scrollTop=curr.offsetTop-nav.offsetTop-12;
}
function route(){const m=/^#ch(\d+)$/.exec(location.hash);go(m&&ch[+m[1]]?+m[1]:0,false)}
function jump(k){if(dlg.open)dlg.close();collapsed.delete(k);go(get(k).c);const el=$('#p'+k);el.scrollIntoView({block:'start'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1600)}
function modal(title,html){$('#modalTitle').textContent=title;body.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function bookRefs(m){
 return m.pages.map(([a,b],i)=>'<a class="sourceLine" '+link(0,a)+'><span><b>'+(i?'关联阅读':'教材')+'　第 '+range(a-9,b-9)+' 页</b></span><span class="go">PDF '+range(a,b)+' 页'+ic('ext')+'</span></a>').join('');
}
function questionLink([n,p,q,t],year=true){
 q=q.replace(/^([一二三四五六])(.+)$/,'第$1大题 · $2').replace(/^读程/,'程序阅读 ');
 return '<a class="sourceLine" '+link(n,p)+'><span><b>'+(year?papers[n]+'　':'')+esc(q)+'</b><small>'+esc(t)+'</small></span><span class="go">PDF '+p+' 页'+ic('ext')+'</span></a>';
}
function sources(k){
 const m=get(k);modal(m.title,bookRefs(m)+'<h3>对应真题'+(m.r.length?' · '+m.years.length+' 份':'')+'</h3><p class="minor">'+(m.r.length?'最近五份卷中有 '+m.recent+' 份涉及这一考点。点击题号可对照自己的试卷 PDF。':'本次索引未找到直接考题，作为教材补充。')+'</p>'+m.r.map(r=>questionLink(r)).join('')+'<div class="actions"><button data-do="single" data-id="'+k+'" class="primary">'+ic('cards')+'自测这一点</button></div>');
}
function papersView(n=lastPaper){
 lastPaper=+n;
 const list=refs.filter(r=>r[0]===lastPaper);
 const note=({10:'文件共 9 页，卷面标为 10 页。',12:'每个 PDF 页可能含两张卷面页。',14:'每个 PDF 页可能含两张卷面页。',15:'文件有 18 页，卷面标为 20 页，索引只覆盖可见内容。'})[lastPaper]||'';
 modal('历年真题索引','<div class="countrow"><select id="paper" aria-label="选择试卷">'+papers.map((name,i)=>i?'<option value="'+i+'" '+(i===lastPaper?'selected':'')+'>'+name+'</option>':'').reverse().join('')+'</select><a class="subtle" '+link(lastPaper,1)+'>对照原卷'+ic('ext')+'</a></div><p class="minor">同学年不同试卷按编号区分，页码指 PDF 页序。'+note+'点击题号可选择本机 PDF。点击考点回到笔记。</p>'+list.map(r=>'<div class="paperRow">'+questionLink(r,false)+'<div class="topics">'+r[4].map(k=>'<button data-jump="'+k+'">'+get(k).title+'</button>').join('')+'</div></div>').join(''));
 $('#paper').onchange=e=>papersView(e.target.value);
}
function about(){
 if(phone())document.body.classList.remove('narrow');
 modal('教材与页码说明',
  '<h3>《C++程序设计——思想与方法》</h3><p>翁惠玉、俞勇　慕课版第 4 版</p>'+
  '<a '+link(0,6)+' class="subtle">'+ic('book')+'对照教材目录'+ic('ext')+'</a>'+
  '<p>卡片上标注的是印刷页码。参考版本的书页 1–312 对应 PDF 第 10–321 页，换算时加 9。不同版本可能有偏差。点击真题份数可查书页、PDF 页序和题号。</p>'+
  '<p>网站提供考点笔记、代码示例和自测，不含原版教材或试卷。点击页码可以选择自己的 PDF。在本页打开期间，再点同一份资料的页码即可直接查看。</p>'+
  (localPdfs.size?'<button class="secondary" data-do="forget">取消关联本机 PDF（'+localPdfs.size+' 份）</button>':'')+
  '<p>示例按 C++17 说明，片段默认已经包含所需头文件，未写名字空间时按使用 <code>std</code> 处理。</p>'+
  '<h3>优先级怎样计算</h3>'+
  '<p>按 16 份试卷分别统计。同学年不同试卷分开计数。综合题可对应多个考点，同一考点在同一份卷中只计一次。</p>'+
  '<p>8 份及以上为高频必背，4–7 份为常考，1–3 份为了解。“近五份卷”指 2018–2019 至 2022–2023 学年的五份试卷。第 16 章为教材补充。频次仅供安排复习顺序。</p>'+
  '<p>2016–2017 卷可见 9 页，卷面标 10 页。2021–2022 卷可见 18 页，卷面标 20 页。索引只涵盖可见内容，合并扫描页按 PDF 页序定位。</p>'+
  '<h3>个人记录</h3><p>收藏、掌握进度和主题只保存在当前浏览器，不会跨设备同步。按 / 搜索，按 Esc 关闭弹窗。</p>'+
  '<button data-do="papers" class="primary">查看真题索引</button>');
}
function progress(){
 modal('复习进度','<p class="minor">已掌握 '+done.size+' / '+data.length+' 个考点。选一章继续复习。</p>'+ch.slice(1).map(([name],i)=>{
 const group=data.filter(m=>m.c===i+1);
 return '<button class="sourceLine" data-ch="'+(i+1)+'"><span>'+pad(i+1)+'　'+name+'</span><span class="go">'+group.filter(m=>done.has(m.id)).length+' / '+group.length+ic('right')+'</span></button>'
 }).join(''));
}
function start(pool){
 if(!pool.length)return;
 const list=[...pool];
 for(let j=list.length-1;j>0;j--){let r=Math.floor(Math.random()*(j+1));[list[r],list[j]]=[list[j],list[r]]}
 qz={list,at:0,miss:[],ok:0};showQuestion();
}
function showQuestion(answer=false){
 const {list,at}=qz;
 if(at===list.length){
 modal('自测完成','<h3>本轮掌握 '+qz.ok+' / '+at+' 个考点</h3><p>掌握状态已同步到清单。'+(qz.miss.length?'下面这些还可以再练一次。':'这一轮的考点都已掌握。')+'</p>'+qz.miss.map(m=>'<button class="sourceLine" data-jump="'+m.id+'"><span>'+m.title+'</span><span class="go">回看笔记'+ic('right')+'</span></button>').join('')+'<div class="actions"><button data-do="close" class="secondary">返回清单</button><button class="primary" data-do="again">'+(qz.miss.length?'只练未掌握':'再测一次')+'</button></div>');return;
 }
 const m=list[at];
 modal('背诵自测　'+(at+1)+' / '+list.length,'<div class="minor">第 '+m.c+' 章　'+m.title+'</div><div class="quizProgress"><b style="width:'+((at+1)*100/list.length)+'%"></b></div>'+snippet(m.code)+'<p class="q">'+fmt(m.q)+'</p>'+(answer?'<div class="answer">'+fmt(m.a)+'</div>'+bookRefs(m)+'<div class="actions"><button class="secondary" data-do="gradeNo">还没记住</button><button class="primary" data-do="gradeYes">'+ic('check')+'已掌握</button></div>':'<div class="actions"><button data-do="reveal" class="primary">查看答案</button></div>'));
}
function update(k,isDone){
 if(isDone)done.add(k);else done.delete(k);store();stats();
 const btn=$('#p'+k+' .master');
 if(btn){btn.setAttribute('aria-pressed',isDone);btn.dataset.yes=isDone;btn.innerHTML=ic('check')+(isDone?'已掌握':'标为掌握')}
 if(tab===2)view();
}
function doAction(action,el){
 const k=Number(el.closest('[data-id]')?.dataset.id);
 switch(action){
 case 'rail':document.body.classList.toggle('narrow');break;
 case 'theme':dark=!dark;theme();store();break;
 case 'about':about();break;
 case 'forget':
  for (const url of localPdfs.values()) URL.revokeObjectURL(url);
  localPdfs.clear(); pdfAction.removeAttribute('href'); about();break;
 case 'papers':papersView();break;
 case 'progress':progress();break;
 case 'close':dlg.close();break;
 case 'top':window.scrollTo(0,0);break;
 case 'ref':sources(k);break;
 case 'save':{
 const add=!bookmarks.has(k);
 if(add)bookmarks.add(k);else bookmarks.delete(k);
 el.setAttribute('aria-pressed',add);el.classList.toggle('saved',add);store();
 if(tab===3)view();toast(add?'已加入我的收藏':'已取消收藏');break;
 }
 case 'done':update(k,!done.has(k));toast(done.has(k)?'已标为掌握':'已移回待掌握');break;
 case 'fold':{const hide=visible.some(m=>!collapsed.has(m.id));visible.forEach(m=>toggle(m.id,hide));foldText();break}
 case 'expand':toggle(k,!collapsed.has(k));foldText();break;
 case 'quiz':start(visible);break;
 case 'single':start([get(k)]);break;
 case 'reveal':showQuestion(true);break;
 case 'gradeYes':case 'gradeNo':{
 const m=qz.list[qz.at++],ok=action==='gradeYes';if(ok)qz.ok++;else qz.miss.push(m);
 update(m.id,ok);showQuestion();break;
 }
 case 'again':start(qz.miss.length?qz.miss:qz.list);break;
 case 'reset':go(0);break;
 case 'clear':input.value='';view();window.scrollTo(0,0);break;
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(!el)return;
 const d=el.dataset;
 if(d.doc!==undefined){
  e.preventDefault();
  const doc=+d.doc, page=+d.page;
  if(localPdfs.has(doc)){
   window.open(localPdfs.get(doc)+'#page='+page,'_blank','noopener,noreferrer');
  }else showReader(doc,page);
 }
 else if(d.ch!==undefined){e.preventDefault();if(dlg.open)dlg.close();go(+d.ch)}
 else if(d.tab!==undefined){tab=+d.tab;recentOnly=false;view()}
 else if(d.jump)jump(+d.jump);
 else if(d.do)doAction(d.do,el);
});
$('#shade').onclick=()=>document.body.classList.remove('narrow');
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
input.oninput=()=>{chapter=0;tab=0;recentOnly=false;if(location.hash!=='#all')history.replaceState(null,'','#all');view();window.scrollTo(0,0)};
document.addEventListener('change',e=>{if(e.target.id==='recent'){recentOnly=e.target.checked;view()}});
document.addEventListener('keydown',e=>{
 if(dlg.open||reader.open)return;
 if(e.key==='/'&&document.activeElement!==input&&!e.ctrlKey&&!e.metaKey){e.preventDefault();input.focus()}
 if(e.key==='Escape'){if(phone())document.body.classList.remove('narrow');if(document.activeElement===input&&!input.value)input.blur()}
});
window.addEventListener('scroll',()=>$('#back').classList.toggle('visible',scrollY>500),{passive:true});
window.addEventListener('popstate',route);
matchMedia('(max-width:940px)').onchange=()=>document.body.classList.remove('narrow');
theme();nav();route();
