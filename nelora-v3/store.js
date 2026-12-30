const find = selector => document.querySelector(selector);
const dialog = find('dialog');
const storageKey = 'nelora-immersive-v3';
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
    {date:'2026.12.18',title:['연구실에서 구매팀까지, 두 언어로 읽는 제품 카탈로그','Explore our new bilingual product catalog'],body:['제품 상세 화면에서 언어를 바꿔도 선택한 제품이 유지됩니다. 국문과 영문 자료에서 동일한 제품 코드와 포장 용량을 확인할 수 있습니다. 자료실에서 전체 제품 카탈로그를 내려받아 구매팀과 공유해 보세요.','Switch languages without losing your place. Each product page now opens an inquiry form with the correct item already selected.']},
    {date:'2026.11.06',title:['Nova S 소용량 패키지 출시 안내','Introducing the Nova S compact pack'],body:['Nova S 라인에 0.5 mL 규격이 추가되었습니다. 제품 소개에서 새 패키지를 확인하실 수 있습니다.','The Nova S line now includes a 0.5 mL size. View the new pack in the product catalog.']},
    {date:'2026.10.21',title:['해외 파트너 전용 영문 문의 창구 개설','English inquiries now available for global partners'],body:['관심 제품과 수량을 입력한 후 문의 지역을 선택하면 각 품목의 정보가 영문 견적 요청서에 함께 표시됩니다.','Choose a product on the English site to request a quotation or specification sheet.']}
  ],
  tickets:[{id:102,product:1,language:'KO',message:'Flux Duo의 개별 포장 견적을 부탁드립니다.',done:false},{id:101,product:2,language:'EN',message:'Could you share the specifications for Nova S?',done:true}]
});
let data = seed();
try { data = JSON.parse(localStorage.getItem(storageKey)) || data; } catch {}
let persistent = true;
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch { persistent = false; }
}
function openForm(title, fields, submit, handler) {
  dialog.innerHTML = `<div class="row"><h2 id="dialogTitle">${title}</h2><button class="close" aria-label="${text('닫기','Close')}">×</button></div><form>${fields}<button class="cta" type="submit">${submit}${arrow}</button></form>`;
  dialog.setAttribute('aria-labelledby','dialogTitle');
  find('dialog form').onsubmit = event => {event.preventDefault(); handler(new FormData(event.target));};
  dialog.showModal();
}
function itemsLabel(ticket) {
  if (!ticket.selection) return catalog[ticket.product].name;
  return ticket.selection.map(line=>`${catalog[line.key].name} × ${Number(line.quantity)}`).join(' · ');
}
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
  const rows = inbox ? tickets.map(item=>`<article class="ticket"><div><span class="status ${item.done?'done':''}">${item.done?text('처리 완료','Resolved'):text('신규 접수','New')}</span><strong>#${item.id} · ${item.language}</strong></div><div><strong>${itemsLabel(item)}</strong><small>${safe(item.region||'—')} · ${safe(item.kind||'—')}</small><small>buyer@example.com</small></div><p>${safe(item.message)}</p><button data-ticket="${item.id}">${item.done?text('다시 열기','Reopen'):text('처리 완료로 변경','Mark resolved')}</button></article>`).join('') : data.news.map((item,index)=>`<article class="ticket post"><strong>${safe(text(...item.title))}<small>${item.date}</small></strong><button data-edit="${index}">${text('수정','Edit')}</button><button data-remove="${index}">${text('삭제','Delete')}</button></article>`).join('');
  return `<section class="admin"><div class="eyebrow">Nelora / Admin demo</div><h1>${text('홈페이지 관리','Site management')}</h1><p class="lead">${persistent?text('이 브라우저에서만 변경되는 데모입니다. 초기화하면 예시 데이터로 돌아갑니다.','Changes are local to this browser. Reset to restore sample data.'):text('저장 공간 제한으로 현재 화면에서만 변경됩니다.','Storage unavailable. Changes last only for this session.')}</p><div class="tabs"><button class="${inbox?'active':''}" data-tab="inbox">${text('문의 관리','Inquiries')} (${data.tickets.length})</button><button class="${inbox?'':'active'}" data-tab="news">${text('새 소식 관리','News editor')}</button></div><div class="toolbar">${controls}<button id="reset">${text('데모 초기화','Reset demo')}</button></div>${rows || `<p class="empty">${text('표시할 항목이 없습니다.','Nothing to show.')}</p>`}</section>`;
}
