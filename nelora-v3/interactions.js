let draft;
const kinds=[['견적 및 납기','Quote and lead time'],['제품 사양','Product details'],['파트너십','Partnership']];
const closeButton = () => `<button class="close" aria-label="${text('닫기','Close')}">×</button>`;
function startQuote(product) {
  const quantities=catalog.map((item,index)=>index===product?1:0);
  draft={quantities,region,kind:0,message:''};
  step(1);
}
function step(number) {
  dialog.className=`quote step${number}`;
  const titles=[text('제품과 수량 선택','Choose products'),text('문의 내용','Inquiry details'),text('최종 확인','Review request')];
  const progress=`<div class="steps">${titles.map((title,index)=>`<span class="${index<number?'filled':''}">0${index+1}</span>`).join('')}</div>`;
  let fields='';
  if (number===1) {
    fields=`<p class="muted">${text('수량이 0인 제품은 견적에서 제외됩니다.','Items with zero quantity will be excluded.')}</p>${catalog.map((item,index)=>`<div class="pick"><img src="${asset(index)}" alt=""><div><strong>${item.name}</strong><small>${item.code} · ${item.volume}</small></div><div class="counter"><button type="button" data-count="-1" aria-label="${item.name} −">−</button><input type="number" min="0" max="999" name="qty${index}" aria-label="${item.name} ${text('수량','Quantity')}" required value="${draft.quantities[index]}"><button type="button" data-count="1" aria-label="${item.name} +">+</button></div></div>`).join('')}<p role="alert"></p>`;
  } else if (number===2) {
    fields=`<p class="hint">${text('시연 전용입니다. 개인정보를 입력하지 마세요. 실제 이메일이 발송되지 않습니다.','Demo only. Do not enter personal data. No email is sent.')}</p>
    <label>${text('공급 지역','Region')}<select name="region">${regions.map(([ko,en],index)=>`<option value="${index}" ${index===draft.region?'selected':''}>${text(ko,en)}</option>`).join('')}</select></label>
    <label>${text('문의 유형','Topic')}<select name="kind">${kinds.map((labels,index)=>`<option value="${index}" ${index===draft.kind?'selected':''}>${text(...labels)}</option>`).join('')}</select></label>
    <label>${text('추가 요청 (선택)','Additional notes (optional)')}<textarea rows="3" name="message" maxlength="500" placeholder="${text('희망 납기 등 추가 요청 사항을 입력하세요.','Add delivery preferences or other notes.')}">${safe(draft.message)}</textarea></label>`;
  } else {
    fields=`<div class="recap">${draft.selection.map(({key,quantity})=>`<div class="row"><b>${catalog[key].name}</b><span>${catalog[key].volume} × ${quantity}</span></div>`).join('')}<p>${text(...regions[draft.region])} · ${text(...kinds[draft.kind])}</p><p>${safe(draft.message)}</p><small>buyer@example.com · ${text('예시 주소','Sample address')}</small></div><label class="check"><input type="checkbox" required>${text('예시 문의를 이 브라우저에만 저장하는 데 동의합니다.','I agree to store this demo request in this browser only.')}</label>`;
  }
  const previous=number>1?`<button type="button" class="previous" data-back="${number-1}">← ${text('이전 단계','Back')}</button>`:'';
  openForm(titles[number-1],progress+fields+previous,number===3?text('데모 문의 등록','Save demo request'):text('다음 단계','Continue'),values=>{
    if (number===1) {
      draft.quantities=catalog.map((item,index)=>Number(values.get('qty'+index)));
      draft.selection=draft.quantities.map((quantity,key)=>({quantity,key})).filter(line=>line.quantity>0);
      if (!draft.selection.length) {
        find('[role=alert]').textContent=text('제품을 한 개 이상 선택하세요.','Please select at least one item.');return;
      }
    }
    if (number===2) readDetails(values);
    if (number<3) return step(number+1);
    const item={id:data.tickets[0].id+1, selection:draft.selection,language:text('KO','EN'),region:regions[draft.region][2],kind:text(...kinds[draft.kind]),message:draft.message,done:false};
    data.tickets.unshift(item);save();tab='inbox';filter='all';
    dialog.innerHTML=`<div class="success"><div class="tick">✓</div><h2 id="dialogTitle">${text('데모 문의 등록 완료','Demo request saved')}</h2><p>#${item.id} · ${itemsLabel(item)}</p><p class="muted">${text('외부로 전송되지 않았습니다.','No data was sent externally.')}</p><a class="cta" href="#desk">${text('관리자 화면에서 확인','View in admin')}${arrow}</a><button class="previous close">${text('닫기','Close')}</button></div>`;
    find('.success a').focus();
  });
  dialog.scrollTop=0;
  find('dialog .close').focus({preventScroll:true});
}
function readDetails(values) {
  draft.region=Number(values.get('region'));
  draft.kind=Number(values.get('kind'));
  draft.message=values.get('message').trim();
}
function displayStory(index) {
  const story=data.news[index];
  dialog.className='storyDialog';
  dialog.innerHTML=`<div class="row"><time>${safe(story.date)}</time>${closeButton()}</div><img src="${covers[index%covers.length]}.webp" alt=""><h2 id="dialogTitle">${safe(text(...story.title))}</h2><p>${safe(text(...story.body))}</p><a class="link line" href="#resources">${text('자료실 보기','View resources')}${arrow}</a>`;
  dialog.showModal();
}
function render(move=true) {
  const route=location.hash.slice(1);
  const match=/^series-([0-2])$/.exec(route);
  frame();
  find('main').innerHTML=match?detail(Number(match[1])):route==='desk'?admin():home();
  document.title=(match?catalog[match[1]].name+' · ':route==='desk'?'Admin demo · ':'')+'NELORA Biosciences';
  if (move) {
    const target=menu.some(entry=>entry[0]===route)?document.getElementById(route):null;
    if (target) target.scrollIntoView({behavior:'instant'});
    else scrollTo(0,0);
  }
  setupMotion();
}
function navigate(hash) {
  if (location.hash!==hash) history.pushState(null,'',hash);
  if (find('.stage') && (hash==='#home' || menu.some(entry=>'#'+entry[0]===hash))) {
    const top=hash==='#home'?0:find(hash).getBoundingClientRect().top+scrollY-find('header').offsetHeight;
    scrollTo({top,behavior:reducedMotion.matches?'instant':'smooth'});
  } else render();
}
function changeLanguage(language) {
  const topSection=Array.from(document.querySelectorAll('main>section')).find(section=>section.getBoundingClientRect().bottom>innerHeight*.25);
  const previous=topSection?.getBoundingClientRect().top;
  english=language==='en';
  const url=new URL(location.href);
  if (english) url.searchParams.set('lang','en');else url.searchParams.delete('lang');
  if (url.protocol!=='file:') history.replaceState(null,'',url);
  render(false);
  if (topSection?.id) scrollBy(0,document.getElementById(topSection.id).getBoundingClientRect().top-previous);
}
function refreshCards() {
  document.querySelectorAll('[data-category]').forEach(button=>button.setAttribute('aria-pressed',String(category===button.dataset.category)));
  find('.grid').innerHTML=cards();
}
document.addEventListener('click',event=>{
  const action=event.target.closest('a,button');
  if (!action || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const info=action.dataset;
  if (action.matches('.burger')) return action.setAttribute('aria-expanded',String(find('nav').classList.toggle('open')));
  find('nav').classList.remove('open');find('.burger').setAttribute('aria-expanded','false');
  if (action.matches('.close')) return dialog.close();
  if (action.matches('a[href^="#"]')) {event.preventDefault();dialog.close();navigate(action.hash);return;}
  if (info.lang) changeLanguage(info.lang);
  if ('quote' in info) {
    const onlyResult=find('.grid [data-product]:only-child');
    const productPage=find('.productView [data-quote]');
    const selected=Number(info.quote || productPage?.dataset.quote || onlyResult?.dataset.product || currentSlide);
    startQuote(selected);
  }
  if (info.count) {
    const input=action.parentElement.querySelector('input');
    input.value=Math.min(999,Math.max(0,Number(input.value)+Number(info.count)));
  }
  if (info.back) {
    if (info.back==='1') readDetails(new FormData(find('dialog form')));
    step(Number(info.back));
  }
  if (info.delta) slide(currentSlide+Number(info.delta));
  if (info.slide) slide(Number(info.slide));
  if (action.id==='play') {paused=!paused;playback();}
  if (info.chapter) selectChapter(Number(info.chapter),true);
  if (info.photo) {
    find('#feature').src=info.photo;
    document.querySelectorAll('[data-photo]').forEach(button=>button.setAttribute('aria-pressed',String(button===action)));
  }
  if (info.category) {category=info.category;refreshCards();}
  if (action.id==='clear') {category='all';search='';find('#search').value='';refreshCards();}
  if (info.region) {region=Number(info.region);find('#network').innerHTML=mapContent();}
  if (info.story) displayStory(Number(info.story));
  if (info.tab) {tab=info.tab;render(false);}
  if (info.edit) {dialog.className='';editNews(Number(info.edit));}
  if (info.ticket) {
    const ticket=data.tickets.find(item=>item.id===Number(info.ticket));ticket.done=!ticket.done;save();render(false);
  }
  if (info.remove && confirm(text('이 소식을 삭제할까요?','Delete this article?'))) {data.news.splice(Number(info.remove),1);save();render(false);}
  if (action.id==='reset' && confirm(text('이 브라우저의 데모 기록을 초기화할까요?','Reset this browser’s demo data?'))) {data=seed();filter='all';save();render(false);}
});
document.addEventListener('submit',event=>{
  if (event.target.id!=='lookup') return;
  event.preventDefault();
  search=find('#lookup input').value;
  find('#search').value=search;
  category='all';refreshCards();navigate('#products');
});
document.addEventListener('input',event=>{if(event.target.id==='search'){search=event.target.value;refreshCards();}});
document.addEventListener('change',event=>{if(event.target.id==='filter'){filter=event.target.value;render(false);}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){find('nav').classList.remove('open');find('.burger').setAttribute('aria-expanded','false');}});
window.addEventListener('popstate',()=>{dialog.close();english=new URLSearchParams(location.search).get('lang')==='en';render();});
