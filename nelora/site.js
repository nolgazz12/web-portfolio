const find = selector => document.querySelector(selector);
const dialog = find('dialog');
const storageKey = 'nelora-demo-v1';
let english = new URLSearchParams(location.search).get('lang') === 'en';
let tab = 'inbox';
let filter = 'all';
const text = (ko, en) => english ? en : ko;
const safe = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const arrow = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const logo = '<a class="brand" href="#home"><span class="mark"><b></b><b></b><b></b></span>NELORA</a>';
const catalog = [
  {name:'Helix One', series:'Enzyme', code:'EN-01', volume:'1.0 mL', summary:['분자진단 연구용 효소','Enzymes for molecular research'], detail:['연구용 효소 라인의 기본 제품입니다. 제품 사양서, 공급 단위 또는 대량 주문에 관해 문의하실 수 있습니다.','Our core enzyme line for molecular research. Request a specification sheet, ask about pack sizes or discuss a volume order.']},
  {name:'Flux Duo', series:'Buffer', code:'BF-02', volume:'2.0 mL', summary:['연구용 완충 용액 세트','Paired research buffers'], detail:['두 가지 완충 용액을 한 세트로 구성했습니다. 제품별 사양과 단품 공급 가능 여부를 확인해 보세요.','Two research buffers in one set. Ask for individual specifications or check whether each item is available separately.']},
  {name:'Nova S', series:'Reagent', code:'RG-03', volume:'0.5 mL', summary:['소용량 연구 시약','Small-format research reagents'], detail:['소량 구매가 필요한 연구팀을 위한 시약입니다. 포장 옵션과 샘플 제공 여부를 담당자에게 문의해 보세요.','A compact format for teams ordering in small quantities. Ask about available packaging options and sample availability.']}
];
const seed = () => ({
  news:[
    {date:'2026.12.18',title:['넬로라, 국문·영문 통합 제품 카탈로그 공개','Explore our new bilingual product catalog'],body:['제품 상세 화면에서 언어를 바꿔도 선택한 제품이 유지됩니다. 제품별 문의를 시작하면 해당 제품명이 자동으로 입력됩니다.','Switch languages without losing your place. Each product page now opens an inquiry form with the correct item already selected.']},
    {date:'2026.11.06',title:['Nova S 소용량 패키지 출시 안내','Introducing the Nova S compact pack'],body:['Nova S 라인에 0.5 mL 규격이 추가되었습니다. 제품 소개에서 새 패키지를 확인하실 수 있습니다.','The Nova S line now includes a 0.5 mL size. View the new pack in the product catalog.']},
    {date:'2026.10.21',title:['해외 파트너 전용 영문 문의 창구 개설','English inquiries now available for global partners'],body:['영문 페이지에서 제품을 선택하고 견적이나 사양서를 요청하실 수 있습니다.','Choose a product on the English site to request a quotation or specification sheet.']}
  ],
  tickets:[{id:102,product:1,language:'KO',message:'Flux Duo의 개별 포장 견적을 부탁드립니다.',done:false},{id:101,product:2,language:'EN',message:'Could you share the specifications for Nova S?',done:true}]
});
let data = seed();
try { data = JSON.parse(localStorage.getItem(storageKey)) || data; } catch {}
let persistent = true;
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch { persistent = false; }
}
const inquiry = (product = 0, label = text('제품 문의하기','Inquire about this product')) => `<button class="cta" data-inquire="${product}">${label}${arrow}</button>`;
function frame(route) {
  document.documentElement.lang = english ? 'en' : 'ko';
  const links = [['about','회사 소개','About'],['products','제품 소개','Products'],['news','새 소식','News'],['contact','고객 지원','Support']];
  find('header').innerHTML = `${logo}<nav id="nav">${links.map(([key,ko,en])=>`<a href="#${key}" class="${route===key || key==='products' && route.startsWith('series-') ? 'on' : ''}">${text(ko,en)}</a>`).join('')}</nav>
    <div class="right"><div class="langs"><button aria-pressed="${!english}" data-lang="ko">KO</button><span></span><button aria-pressed="${english}" data-lang="en">EN</button></div>
    <button class="cta small" data-inquire="${route.startsWith('series-') ? Number(route.split('-')[1]) : Math.max(0,highlight-1)}">${text('문의하기','Contact us')}${arrow}</button>
    <button class="burger" aria-controls="nav" aria-expanded="false" aria-label="${text('메뉴','Menu')}"><svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M2 6h20M2 12h20M2 18h20"/></svg></button></div>`;
  find('footer').innerHTML = `<div class="foot">${logo}<p>${text('가상 브랜드로 제작한 포트폴리오입니다. 실제 판매 또는 상담은 진행하지 않습니다.','A fictional brand portfolio. No real products or support services are offered.')}</p><a class="link" href="${route==='desk'?'#home':'#desk'}">${route==='desk'?text('홈페이지 보기','View website'):text('관리자 데모','Admin demo')}${arrow}</a></div>`;
}
let highlight = 0;
const slideCount = catalog.length + 1;
function banner() {
  const index = highlight - 1;
  const item = catalog[index];
  const heading = item ? `${item.name}<br><span>${item.series} Series</span>` : text('분자진단 연구를 위한<br><span>효소와 시약.</span>', 'Enzymes & reagents<br><span>for research.</span>');
  const description = item ? `${text(...item.summary)} · ${item.volume}<br>${text('제품 코드','Item code')} ${item.code}` : text('제품 규격을 비교하고 연구에 필요한 수량만큼<br> 한 번에 견적을 요청하세요.','Compare specifications and request a quote<br> for your entire product selection.');
  return `<picture><source media="(max-width:780px)" srcset="${item?`campaign${index}`:'studio'}.webp"><img src="${item?`feature${index}`:'wide'}.webp" fetchpriority="high" alt="${item?item.name:'Helix One, Flux Duo, Nova S'}"></picture>
    <div class="heroText"><div class="eyebrow">${item?`Nelora / ${item.code}`:'Nelora Biosciences'}</div>
    <h1>${heading}</h1><p>${description}</p>
    <div class="buttons"><a class="cta" href="${item?`#series-${index}`:'#products'}">${item?text('제품 자세히 보기','View product'):text('제품 살펴보기','Explore products')}${arrow}</a><button class="link" data-compare>${text('제품 비교','Compare')}${compareIcon}</button></div></div>`;
}
const compareIcon = '<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 10h18"/></svg>';
function showcase() {
  return `<section class="hero" aria-label="${text('제품 하이라이트','Product highlights')}">
    <div id="banner" class="tone${highlight}" aria-live="polite">${banner()}</div>
    <div class="slides"><button data-step="-1" aria-label="${text('이전 배너','Previous slide')}">${arrow}</button>
    <span id="pageNumber">0${highlight+1}</span><div class="track">${Array.from({length:slideCount},(_,key)=>`<button data-focus="${key}" aria-label="${key?catalog[key-1].name:text('전 제품','Overview')}" aria-pressed="${highlight===key}"></button>`).join('')}</div><span>0${slideCount}</span>
    <button data-step="1" aria-label="${text('다음 배너','Next slide')}">${arrow}</button></div></section>`;
}
function changeSlide(next) {
  highlight = (next + slideCount) % slideCount;
  const stage = find('#banner');
  stage.className = `tone${highlight}`;
  stage.innerHTML = banner();
  find('#pageNumber').textContent = `0${highlight+1}`;
  document.querySelectorAll('[data-focus]').forEach((button,index)=>button.setAttribute('aria-pressed',String(index===highlight)));
  find('header [data-inquire]').dataset.inquire = String(Math.max(0,highlight-1));
}
let originTouch;
document.addEventListener('touchstart',event=>{
  originTouch = event.target.closest('#banner') && event.touches.length===1 ? event.touches[0] : null;
},{passive:true});
document.addEventListener('touchend',event=>{
  if (!originTouch || !find('#banner')) return;
  const end=event.changedTouches[0];
  const distance=originTouch.clientX-end.clientX;
  if (Math.abs(distance)>55 && Math.abs(distance)>Math.abs(originTouch.clientY-end.clientY)*1.5) changeSlide(highlight+Math.sign(distance));
  originTouch=null;
},{passive:true});
function home() {
  const first = data.news[0];
  return `${showcase()}
    ${first?`<div class="latest"><strong>NEWS</strong><a href="#news"><span>${safe(text(...first.title))}</span><time>${first.date}</time>${arrow}</a></div>`:''}
    <section class="block" id="products"><div class="sectiontitle"><div><div class="eyebrow">Product lines</div><h2>${text('제품 소개','Our products')}</h2></div><button class="compareLink" data-compare>${compareIcon}${text('제품 비교 및 견적','Compare & quote')}</button></div>
    <div class="grid">${catalog.map((item,index)=>`<a class="card" href="#series-${index}"><div class="photo"><img src="campaign${index}.webp" alt=""><em>${item.series} Series</em></div><div class="row"><h3>${item.name}</h3><span class="circle">${arrow}</span></div><p>${text(...item.summary)} · ${item.volume}</p></a>`).join('')}</div></section>
    <div class="story" id="about"><img src="close.webp" alt=""><section><div class="eyebrow">About Nelora</div><h2>${text('연구실과 구매팀이<br>같은 제품을 보도록.','One catalog for the lab<br>and the buying team.')}</h2><p>${text('넬로라는 연구용 효소와 시약을 공급합니다. 연구자가 고른 제품을 구매 담당자가 정확히 주문할 수 있도록, 국문과 영문 카탈로그에 같은 제품 코드와 규격을 표기합니다.','Nelora supplies enzymes and reagents for research. Our Korean and English catalogs use the same item codes and sizes, so procurement teams can order exactly what researchers selected.')}</p><a href="#products" class="link">${text('카탈로그 보기','Browse catalog')}${arrow}</a></section></div>
    <section class="block news" id="news"><div class="sectiontitle"><div><div class="eyebrow">Newsroom</div><h2>${text('새 소식','Latest news')}</h2></div></div>${data.news.map(item=>`<details><summary>${safe(text(...item.title))}<time>${item.date}</time></summary><p>${safe(text(...item.body))}</p></details>`).join('') || text('등록된 소식이 없습니다.','No news yet.')}</section>
    <section class="contact" id="contact"><h2>${text('어떤 제품을 찾고 계세요?','How can we help?')}</h2>${inquiry()}</section>`;
}
function productPage(index) {
  const item = catalog[index];
  const specs = [[text('제품 코드','Item code'),item.code],[text('포장 용량','Pack size'),item.volume],[text('구분','Category'),text('연구용','Research')]];
  return `<section class="product"><a class="back" href="#products">${arrow}${text('전체 제품','All products')}</a><div class="duo"><div class="gallery"><img id="mainImage" src="campaign${index}.webp" alt="${item.name}"><div class="images">${['campaign','series'].map((image,key)=>`<button data-photo="${image}${index}.webp" aria-pressed="${!key}" aria-label="${key?text('정면 사진','Front view'):text('연출 사진','Studio view')}"><img src="${image}${index}.webp" alt=""></button>`).join('')}</div></div><section><div class="eyebrow">${item.series} Series</div><h1>${item.name}</h1><p class="lead">${text(...item.detail)}</p><div class="meta">${specs.map(([label,value])=>`<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div><div class="buttons">${inquiry(index)}<a class="link" href="#series-${(index+1)%catalog.length}">${text('다음 제품','Next product')}${arrow}</a></div><p class="muted">${text('포트폴리오용 가상 제품입니다.','Fictional product for demonstration only.')}</p></section></div></section>`;
}
function openForm(title, fields, submit, handler) {
  dialog.innerHTML = `<div class="row"><h2 id="dialogTitle">${title}</h2><button class="close" aria-label="${text('닫기','Close')}">×</button></div><form>${fields}<button class="cta" type="submit">${submit}${arrow}</button></form>`;
  dialog.setAttribute('aria-labelledby','dialogTitle');
  find('dialog form').onsubmit = event => {event.preventDefault(); handler(new FormData(event.target));};
  dialog.showModal();
}
function compare() {
  dialog.classList.add('compare');
  const cards = catalog.map((item,index)=>`<div class="option"><img src="campaign${index}.webp" alt=""><div><small>${item.code} · ${item.volume}</small><h3>${item.name}</h3><p>${text(...item.summary)}</p></div>
    <label>${text('견적 수량','Quantity')}<input type="number" name="qty${index}" value="${index===Math.max(0,highlight-1)?1:0}" min="0" max="999" required></label></div>`).join('');
  openForm(text('제품 비교 및 견적','Compare & quote'),`<p class="muted">${text('필요한 수량을 입력하세요. 0으로 둔 제품은 견적에서 제외됩니다.','Enter quantities. Products with zero quantity are excluded.')}</p><div class="options">${cards}</div><p role="alert"></p>`,text('선택한 제품 문의하기','Inquire about selection'),values=>{
    const selection = catalog.map((item,key)=>({key,quantity:Number(values.get(`qty${key}`))})).filter(line=>line.quantity>0);
    if (!selection.length) {
      find('dialog [role=alert]').textContent=text('한 제품 이상 수량을 입력하세요.','Select at least one product.');
      return;
    }
    dialog.classList.remove('compare');
    contact(selection[0].key,selection);
  });
}
function itemsLabel(ticket) {
  if (!ticket.selection) return catalog[ticket.product].name;
  return ticket.selection.map(line=>`${catalog[line.key].name} × ${Number(line.quantity)}`).join(' · ');
}
function contact(index, selection = null) {
  const chosen = selection ? `<div class="chosen">${itemsLabel({selection})}</div>` : `<label>${text('관심 제품','Product')}<select name="product">${catalog.map((item,key)=>`<option value="${key}" ${index===key?'selected':''}>${item.name} · ${item.code}</option>`).join('')}</select></label>`;
  openForm(text('제품 문의','Product inquiry'),`<p class="hint">${text('체험용입니다. 개인정보를 입력하지 마세요. 이 브라우저에만 저장되며 메일은 발송되지 않습니다.','Demo only. Do not enter personal data. Stored in this browser only. No email is sent.')}</p>
    ${chosen}
    <label>${text('회신 이메일 (예시)','Reply email (sample)')}<input readonly value="buyer@example.com"></label>
    <label>${text('문의 내용','Message')}<textarea required name="message" maxlength="500" rows="3" placeholder="${text('제품 사양서와 견적을 요청합니다.','Please send a quote and specifications.')}">${selection?text('선택한 제품의 견적과 납기 일정을 요청합니다.','Please send a quote and lead times for the selected items.'):''}</textarea></label>
    <label class="check"><input required type="checkbox">${text('예시 문의를 이 브라우저에 저장하는 데 동의합니다.','I agree to store this sample inquiry in my browser.')}</label>`,text('데모 문의 등록','Submit demo inquiry'),values=>{
      const message = values.get('message').trim();
      if (!message) return find('textarea').focus();
      const item = {id:data.tickets[0].id+1,product:selection?index:Number(values.get('product')),selection,language:text('KO','EN'),message,done:false};
      data.tickets.unshift(item); save(); tab='inbox'; filter='all';
      dialog.innerHTML = `<div class="success"><div class="tick">✓</div><h2 id="dialogTitle">${text('데모 문의가 등록됐습니다.','Demo inquiry saved.')}</h2><p>#${item.id} · ${itemsLabel(item)} · ${item.language}<br>${text('실제 외부로 전송되지 않았습니다.','Nothing was sent externally.')}</p><a class="cta" href="#desk">${text('관리자 화면에서 확인','View in admin')}${arrow}</a><button class="close" style="font-size:15px;margin-top:18px">${text('닫기','Close')}</button></div>`;
      find('dialog .cta').focus();
    });
}
dialog.addEventListener('close',()=>dialog.classList.remove('compare'));
function editNews(index) {
  const post = data.news[index] || {title:['',''],body:['','']};
  const fields = ['KO','EN'].map((language,key)=>`<label>${language} · ${text('제목','Title')}<input required name="title${key}" maxlength="75" value="${safe(post.title[key])}"></label><label>${language} · ${text('본문','Body')}<textarea required name="body${key}" maxlength="650" rows="2">${safe(post.body[key])}</textarea></label>`).join('');
  openForm(text('소식 편집','Edit news'),fields,text('저장하기','Save'),values=>{
    const updated = {date:post.date || new Date().toLocaleDateString('sv-SE').replaceAll('-','.'),title:[values.get('title0'),values.get('title1')],body:[values.get('body0'),values.get('body1')]};
    if (index<0) data.news.unshift(updated); else data.news[index]=updated;
    dialog.close(); save(); render(false);
  });
}
function admin() {
  const tickets = data.tickets.filter(item=>filter==='all' || item.done===(filter==='done'));
  const inbox = tab==='inbox';
  const controls = inbox ? `<select id="filter" aria-label="${text('상태','Status')}">${[['all','전체 문의','All inquiries'],['new','미처리','Open'],['done','처리 완료','Resolved']].map(([key,ko,en])=>`<option value="${key}" ${filter===key?'selected':''}>${text(ko,en)}</option>`).join('')}</select>` : `<button data-edit="-1">＋ ${text('소식 추가','Add news')}</button>`;
  const rows = inbox ? tickets.map(item=>`<article class="ticket"><div><span class="status ${item.done?'done':''}">${item.done?text('처리 완료','Resolved'):text('신규 접수','New')}</span><strong>#${item.id} · ${item.language}</strong></div><div><strong>${itemsLabel(item)}</strong><small>buyer@example.com</small></div><p>${safe(item.message)}</p><button data-ticket="${item.id}">${item.done?text('다시 열기','Reopen'):text('처리 완료로 변경','Mark resolved')}</button></article>`).join('') : data.news.map((item,index)=>`<article class="ticket post"><strong>${safe(text(...item.title))}<small>${item.date}</small></strong><button data-edit="${index}">${text('수정','Edit')}</button><button data-remove="${index}">${text('삭제','Delete')}</button></article>`).join('');
  return `<section class="admin"><div class="eyebrow">Nelora / Admin demo</div><h1>${text('홈페이지 관리','Site management')}</h1><p class="lead">${persistent?text('이 브라우저에서만 변경되는 데모입니다. 초기화하면 예시 데이터로 돌아갑니다.','Changes are local to this browser. Reset to restore sample data.'):text('저장 공간 제한으로 현재 화면에서만 변경됩니다.','Storage unavailable. Changes last only for this session.')}</p><div class="tabs"><button class="${inbox?'active':''}" data-tab="inbox">${text('문의 관리','Inquiries')} (${data.tickets.length})</button><button class="${inbox?'':'active'}" data-tab="news">${text('새 소식 관리','News editor')}</button></div><div class="toolbar">${controls}<button id="reset">${text('데모 초기화','Reset demo')}</button></div>${rows || `<p class="empty">${text('표시할 항목이 없습니다.','Nothing to show.')}</p>`}</section>`;
}
function render(move=true) {
  const route = location.hash.slice(1) || 'home';
  const match = /^series-([0-2])$/.exec(route);
  frame(route);
  find('main').innerHTML = match ? productPage(Number(match[1])) : route==='desk'?admin():home();
  document.title = `${match?catalog[match[1]].name:route==='desk'?'Admin demo':'NELORA'} — ${match||route==='desk'?'NELORA':'Biosciences'}`;
  if (!move) return;
  if (['about','products','news','contact'].includes(route)) document.getElementById(route).scrollIntoView();
  else window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
  const action = event.target.closest('button,a');
  if (!action) return;
  const info = action.dataset;
  if (action.matches('.burger')) return action.setAttribute('aria-expanded',String(find('nav').classList.toggle('open')));
  find('nav').classList.remove('open'); find('.burger').setAttribute('aria-expanded','false');
  if (action.matches('.close,a')) dialog.close();
  if (action.hash==='#home') {
    highlight=0;
    if (find('#banner')) changeSlide(0);
  }
  if (action.hash && action.hash===location.hash && !find('.hero')) {event.preventDefault(); render();}
  if (action.hash && find('.hero') && ['#products','#about','#news','#contact','#home'].includes(action.hash)) {
    event.preventDefault();
    if (action.hash!==location.hash) history.pushState(null,'',action.hash);
    frame(action.hash.slice(1));
    const target = action.hash==='#home'?0:find(action.hash).getBoundingClientRect().top+scrollY-find('header').offsetHeight;
    window.scrollTo({top:target,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
  if (info.lang) {
    const route = location.hash.slice(1);
    english = info.lang==='en';
    const url = new URL(location.href);
    if (english) url.searchParams.set('lang','en'); else url.searchParams.delete('lang');
    if (url.protocol!=='file:') history.replaceState(null,'',url);
    render(['products','about','news','contact'].includes(route) && Math.abs(document.getElementById(route).getBoundingClientRect().top-find('header').offsetHeight)<100);
  }
  if (info.inquire) contact(Number(info.inquire));
  if (info.step) changeSlide(highlight + Number(info.step));
  if (info.focus) changeSlide(Number(info.focus));
  if (action.hasAttribute('data-compare')) compare();
  if (info.photo) {
    find('#mainImage').src=info.photo;
    document.querySelectorAll('[data-photo]').forEach(button=>button.setAttribute('aria-pressed',String(button===action)));
  }
  if (info.tab) {tab=info.tab; render(false);}
  if (info.edit) editNews(Number(info.edit));
  if (info.ticket) {
    const item=data.tickets.find(ticket=>ticket.id===Number(info.ticket));
    item.done=!item.done; save(); render(false);
  }
  if (info.remove && confirm(text('이 소식을 삭제할까요?','Delete this post?'))) {data.news.splice(Number(info.remove),1); save(); render(false);}
  if (action.id==='reset' && confirm(text('이 브라우저의 데모 기록을 초기화할까요?','Reset local demo data?'))) {data=seed(); filter='all'; save(); render(false);}
});
document.addEventListener('change',event=>{if(event.target.id==='filter'){filter=event.target.value; render(false);}});
window.addEventListener('hashchange',()=>{
  dialog.close();
  if (location.protocol!=='file:') english=new URLSearchParams(location.search).get('lang')==='en';
  render();
});
render();
