const languages = () => text('ko','en');
const menu = [ ['about','회사 소개','About'], ['technology','핵심 기술','Technology'], ['products','제품','Products'], ['global','글로벌','Global'], ['journal','뉴스룸','Newsroom'], ['resources','자료실','Downloads'] ];
const regions = [ ['아시아·태평양','Asia Pacific','APAC',85.3,32.4], ['유럽','Europe','EMEA',52.2,23.3], ['북미','North America','NA',24.2,28.6] ];
const chapters = [
  ['01','분자 연구','Molecular research','연구 목적에 맞게 효소와 완충 용액, 시약을 구분합니다. 각 제품에 고유 코드를 부여해 연구실과 구매팀이 같은 규격을 확인할 수 있습니다.','Our enzymes, buffers and reagents each have a distinct catalog code. Researchers and purchasing teams can refer to the same specification.','EN-01'],
  ['02','제품 설계','Product design','제품군마다 캡과 라벨의 색을 맞추고, 이름과 용량을 앞면에 배치했습니다. 여러 품목을 함께 살펴볼 때에도 제품을 구분하기 쉽습니다.','Caps and labels share a color for each product family. Front-facing names and pack sizes make similar items easier to distinguish.','BF-02'],
  ['03','품질 관리','Quality management','포장에 적힌 제품 코드와 용량을 국문·영문 사양서에서 대조해 보세요. 구매 전 확인해야 할 정보를 한 장에 담았습니다.','Check the item code and volume on the label against the Korean and English specification sheets. Each sheet brings the key ordering details together.','RG-03']
];
const downloadIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>';
const magnifier = '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
const pill = (label, product='') => `<button class="cta" data-quote="${product}">${label}${arrow}</button>`;
const asset = (index,style='campaign') => `../nelora/${style}${index}.webp`;
const pdf = (code,language=languages()) => `${code}-${language}.pdf`;
const infoTitle = (caption,heading) => `<div><div class="kicker">${caption}</div><h2>${heading}</h2></div>`;
let region = 0;
let category = 'all';
let search = '';
let currentSlide = 0;
let chapter = 0;

let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame() {
  document.documentElement.lang=languages();
  find('header').innerHTML=`${logo}<nav id="navigation">${menu.map(([key,ko,en])=>`<a href="#${key}">${text(ko,en)}</a>`).join('')}</nav><div class="right"><div class="langs"><button data-lang="ko" aria-pressed="${!english}">KO</button><span></span><button data-lang="en" aria-pressed="${english}">EN</button></div>${pill(text('견적 문의','Get a quote'))}<button class="burger" aria-controls="navigation" aria-expanded="false" aria-label="${text('메뉴','Menu')}"><svg width="25" height="25" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7"><path d="M2 6h20M2 12h20M2 18h20"/></svg></button></div>`;
  find('footer').innerHTML=`<div class="foot">${logo}<p>${text('가상 브랜드로 제작한 포트폴리오입니다. 실제 제품 판매 및 상담은 진행하지 않습니다.','A fictional brand portfolio. No real products or support services are offered.')}</p><a href="../nelora/">V2</a><a href="../">Portfolio</a><a href="#desk">${text('관리자 데모','Admin demo')}</a><a href="#home" class="top" aria-label="${text('맨 위로','Back to top')}">↑</a></div>`;
}
function stageContent() {
  const item=catalog[currentSlide];
  const visuals=currentSlide===0 ? `<video muted playsinline loop preload="${paused?'none':'auto'}" poster="orbit.webp" src="orbit.mp4" aria-hidden="true"></video>` : `<img alt="${item.name}" src="${asset(currentSlide)}">`;
  const headlines=[text('한 방울에서 시작되는<br><em>분자진단 연구.</em>','Molecular research,<br><em>drop by drop.</em>'),text('두 가지 완충 용액을<br><em>하나의 세트로.</em>','Two buffers.<br><em>One set.</em>'),text('필요한 만큼 더 작게,<br><em>0.5 mL의 선택.</em>','A smaller format.<br><em>Just 0.5 mL.</em>')];
  const subtitles=[text('연구용 효소부터 소용량 시약까지, 넬로라의 제품을 만나보세요.','Explore our enzymes, buffers and small-format reagents.'),text('Flux Duo의 포장 규격과 개별 공급 옵션을 확인하세요.','Discover Flux Duo pack sizes and individual supply options.'),text('소량 구매를 위한 Nova S의 포장과 사양을 살펴보세요.','Explore the compact packaging and specifications of Nova S.')];
  return `<div class="film">${visuals}</div><div class="heroCopy"><div class="kicker">Nelora Biosciences</div><h1>${headlines[currentSlide]}</h1><p>${subtitles[currentSlide]}</p><div class="buttons"><a class="cta" href="#products">${text('제품 둘러보기','Explore products')}${arrow}</a><a class="link" href="#series-${currentSlide}">${item.name} ${text('자세히 보기','details')} ${arrow}</a></div></div>`;
}
function hero() {
  return `<section class="stage" aria-label="${text('제품 하이라이트','Product highlights')}"><div id="spotlight" class="spot${currentSlide}" aria-live="polite">${stageContent()}</div>
  <div class="ribbon"><div class="paging"><button data-delta="-1" aria-label="${text('이전','Previous')}">${arrow}</button><b>0${currentSlide+1}</b><div class="ticks">${catalog.map((item,index)=>`<button data-slide="${index}" aria-label="${item.name}" aria-pressed="${index===currentSlide}"></button>`).join('')}</div>03<button data-delta="1" aria-label="${text('다음','Next')}">${arrow}</button><button id="play"></button></div><a class="focusItem" href="#series-${currentSlide}">${catalog[currentSlide].name} &nbsp; / &nbsp; ${catalog[currentSlide].code} ↗</a></div></section>
  <section class="shortcuts"><form id="lookup">${magnifier}<input aria-label="${text('제품 검색','Search products')}" type="search" maxlength="60" placeholder="${text('제품명 또는 제품 코드 검색','Search product name or code')}"><button aria-label="${text('검색','Search')}">${arrow}</button></form><a download href="${pdf('catalog')}">${text('제품 카탈로그','Product catalog')} ${downloadIcon}</a><button data-quote>${text('제품 비교 및 견적','Compare & quote')}${arrow}</button></section>`;
}
function about() {
  return `<section class="section company" id="about"><div>${infoTitle('About Nelora',text('연구자가 고른 그대로,<br>구매팀에 정확하게.','From the lab bench<br>to the purchase order.'))}<p class="bodyCopy">${text('넬로라는 연구실과 구매팀이 서로 다른 언어로 일해도 같은 제품을 주문할 수 있도록 돕습니다. 제품 라벨부터 국·영문 사양서까지, 하나의 코드로 품목과 포장 단위를 확인하세요.','Nelora presents enzymes and reagents for molecular research. We use the same names, codes and volumes on our labels, product pages and bilingual specification sheets so buyers can identify what researchers chose.')}</p><a class="link line" href="#technology">${text('기술과 품질 이야기','Technology & quality')}${arrow}</a></div><figure><img loading="lazy" src="facility.webp" alt="${text('연구 장비가 있는 실험실 참고 이미지','Illustrative laboratory interior')}"><figcaption>${text('연구 환경 예시 · 자료 사진','Research environment · Illustrative photo')}</figcaption></figure></section>`;
}
function technology() {
  return `<section id="technology"><div class="stickyTech"><div class="viz"><canvas aria-hidden="true"></canvas><span>NELORA &nbsp; / &nbsp; <b id="techIndex">01</b></span></div><div class="techText">${infoTitle('Technology',text('제품을 만드는 기준','Our design principles'))}${chapters.map(([number,ko,en,bodyKo,bodyEn,code],index)=>`<div class="chapter"><button data-chapter="${index}" aria-expanded="${chapter===index}"><small>${number}</small>${text(ko,en)}<span>${chapter===index?'−':'+'}</span></button><div ${chapter===index?'':'hidden'}><p>${text(bodyKo,bodyEn)}</p><a class="link" href="#series-${index}">${code} · ${catalog[index].name}${arrow}</a></div></div>`).join('')}</div></div></section>`;
}
function productSection() {
  return `<section id="products" class="section"><div class="sectiontitle">${infoTitle('Products',text('제품 찾기','Product finder'))}${pill(text('비교 및 견적','Compare & quote'))}</div>
    <div class="finder"><div class="filterBar">${['all','Enzyme','Buffer','Reagent'].map((key,index)=>`<button data-category="${key}" aria-pressed="${key===category}">${text(['전체','효소','완충 용액','시약'][index],index?key:'All')}</button>`).join('')}</div><label>${magnifier}<input id="search" type="search" maxlength="60" placeholder="${text('이름 또는 코드','Name or code')}" aria-label="${text('카탈로그 검색','Search catalog')}" value="${safe(search)}"></label></div>
    <div class="grid" aria-live="polite">${cards()}</div></section>`;
}
function cards() {
  return catalog.map((item,index)=>{
    const terms=[item.name,item.code,item.series,...item.summary].join(' ').toLowerCase();
    if ((category!=='all' && item.series!==category) || !terms.includes(search.trim().toLowerCase())) return '';
    return `<a class="card" data-product="${index}" href="#series-${index}"><div class="photo"><img loading="lazy" src="${asset(index)}" alt=""><em>${item.code}</em></div><div class="row"><h3>${item.name}</h3><span class="circle">${arrow}</span></div><p>${text(...item.summary)} · ${item.volume}</p></a>`;
  }).join('') || `<div class="empty">${text('검색 조건에 맞는 제품이 없습니다.','No matching products.')} <button id="clear">${text('전체 보기','Show all')}</button></div>`;
}
function detail(index) {
  const item=catalog[index];
  return `<section class="section productView"><a href="#products" class="back">${arrow}${text('제품 목록','All products')}</a><div class="duo"><div class="gallery"><img id="feature" src="${asset(index)}" alt="${item.name}"><div class="photos">${['campaign','series'].map((kind,position)=>`<button data-photo="${asset(index,kind)}" aria-label="${position?text('정면','Front view'):text('연출 사진','Studio photo')}" aria-pressed="${!position}"><img src="${asset(index,kind)}" alt=""></button>`).join('')}</div></div>
    <div><div class="kicker">${item.series} series</div><h1>${item.name}</h1><p class="lead">${text(...item.detail)}</p><div class="meta"><div><small>${text('제품 코드','Item code')}</small><strong>${item.code}</strong></div><div><small>${text('포장 단위','Pack size')}</small><strong>${item.volume}</strong></div><div><small>${text('구분','Category')}</small><strong>${text('연구용','Research')}</strong></div></div>
    <div class="buttons">${pill(text('이 제품 문의하기','Request quote'),index)}<a class="link" href="${pdf(item.code)}" download>${text('제품 사양서','Specifications')} ${downloadIcon}</a></div><p class="muted">${text('가상 제품입니다. 실제 연구·진단에 사용할 수 없습니다.','Fictional product. Not for actual research or diagnosis.')}</p><a class="link line" href="#series-${(index+1)%catalog.length}">${text('다음 제품','Next product')} · ${catalog[(index+1)%catalog.length].name}${arrow}</a></div></div></section>${resources()}`;
}
function mapContent() {
  const current=regions[region];
  return `<div class="map"><img src="world.svg" loading="lazy" alt=""><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${regions.slice(1).map((entry,index)=>`<path d="M85.3 32.4 Q${(85+entry[3])/2} ${index?-12:2} ${entry[3]} ${entry[4]}" class="${region===index+1||!region?'lit':''}"/>`).join('')}</svg>${regions.map(([ko,en,key,left,top],index)=>`<button data-region="${index}" style="left:${left}%;top:${top}%" aria-pressed="${region===index}" aria-label="${text(ko,en)}"><span>${key}</span></button>`).join('')}</div><div class="regionPicker">${regions.map(([ko,en],index)=>`<button data-region="${index}" aria-pressed="${region===index}">${text(ko,en)}</button>`).join('')}</div><button class="link line" data-quote>${text(current[0]+' 공급 문의','Contact us · '+current[1])}${arrow}</button>`;
}
function network() {
  return `<section class="section network" id="global"><div>${infoTitle('Global network', text('지역별 공급 문의','Regional inquiries'))}<p class="bodyCopy">${text('공급을 희망하는 지역을 선택하세요. 문의서에 선택한 지역이 자동으로 입력됩니다.','Select your delivery region to include it in your inquiry.')}</p><small>${text('가상 공급 경로 예시이며 실제 지사나 납품 실적이 아닙니다.','Illustrative routes, not actual offices or shipments.')}</small></div><div id="network">${mapContent()}</div></section>`;
}
const covers=['focus','flask','research','micro'];
function newsroom() {
  return `<section class="section" id="journal">${infoTitle('Newsroom',text('넬로라 소식','Inside Nelora'))}<div class="stories">${data.news.map((item,index)=>`<button data-story="${index}"><img src="${covers[index%covers.length]}.webp" loading="lazy" alt=""><time>${safe(item.date)}</time><strong>${safe(text(...item.title))} ${arrow}</strong></button>`).join('')||text('등록된 글이 없습니다.','No stories available.')}</div></section>`;
}
function resources() {
  return `<section class="section library" id="resources">${infoTitle('Resources',text('자료실','Downloads'))}<div>${['catalog',...catalog.map(item=>item.code)].map((key,index)=>`<div class="document"><span>PDF</span><strong>${index?catalog[index-1].name+' · '+text('제품 사양서','Specification sheet'):text('전체 제품 카탈로그','Full product catalog')}</strong><div>${['ko','en'].map(lang=>`<a download href="${pdf(key,lang)}" aria-label="${key} ${lang.toUpperCase()} PDF">${lang.toUpperCase()} ${downloadIcon}</a>`).join('')}</div></div>`).join('')}<small>${text('모든 문서는 시연용이며 실제 제품 사양이나 사용 지침이 아닙니다.','All documents are fictional samples, not specifications for real products.')}</small></div></section>`;
}
function home() {
  return `${hero()}${about()}${technology()}${productSection()}${network()}${newsroom()}${resources()}<section class="contact"><h2>${text('어떤 제품을 찾고 계신가요?','What do you need for your lab?')}</h2>${pill(text('견적 요청하기','Request a quote'))}</section>`;
}
