const works=[
 {name:'NELORA',path:'nelora-v3',title:'바이오 기업 홈페이지',description:'언어를 바꿔도 선택한 제품은 그대로. 지역과 수량을 선택하고 견적 접수부터 관리자 처리까지 확인해 보세요.',test:'영문 제품 상세',part:'?lang=en#series-1',tools:['국·영문 전환','제품 검색','견적 문의','관리자·게시판','3D 제품 연출']},
 {name:'Yeobaek',path:'yeobaek',title:'공간 디자인 스튜디오',description:'마음에 드는 공간을 고르면 그 면적이 계산기에 들어갑니다. 시공 범위를 바꿔 예상 금액을 비교해 보세요.',test:'예산 계산기',part:'#plan',tools:['사진 갤러리','분야별 필터','예산 계산기','계획서 다운로드']},
 {name:'Orderly',path:'orderly',title:'주문·재고 관리 ERP',description:'재고가 부족한 주문에 수량을 입고한 다음 출고를 확정해 보세요. 재고 차감과 처리 이력이 함께 반영됩니다.',test:'주문 관리',part:'#orders',tools:['주문 등록','재고 관리','출고 자동 반영','엑셀용 CSV','운영 대시보드']}
]
const get=selector=>document.querySelector(selector)
let active=0
function preview(index){
 active=(index+works.length)%works.length
 const item=works[active],base=`../${item.path}/`
 get('#preview').href=base;get('#wide').src=base+'desktop.png';get('#wide').alt=item.title;get('#phone').src=base+'mobile.png';get('#caption').textContent=`0${active+1}   /   ${item.name}`
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)get('#preview').animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:300})
}
get('#prev').onclick=()=>preview(active-1);get('#next').onclick=()=>preview(active+1)
get('.cases').innerHTML=works.map((item,index)=>`<article><a class="photo" href="../${item.path}/"><img src="../${item.path}/desktop.png" loading="lazy" alt="${item.title} 사이트 열기"></a><small>0${index+1} &nbsp; / &nbsp; ${item.name}</small><h3>${item.title}</h3><p>${item.description}</p><div><a href="../${item.path}/">홈페이지 열기 ↗</a><a href="../${item.path}/${item.part}">${item.test} ↗</a></div><a class="similar" data-case="${index}" href="#brief">이런 프로젝트 문의하기 ↓</a></article>`).join('')
function update(){
 const selected=[...document.querySelectorAll('#features input:checked')].map(element=>element.value)
 const problem=get('#problem').value.trim()
 get('#message').value=`안녕하세요. ${get('#category').value} 제작을 문의드립니다.\n필요한 기능: ${selected.join(', ')||'상담 후 결정'}\n${problem?'현재 상황: '+problem+'\n':''}구현 범위와 준비해야 할 자료, 예상 일정 및 견적을 알려주세요.`
 get('output').textContent=''
}
function options(){
 get('#features').innerHTML=works[get('#category').selectedIndex].tools.map((tool,index)=>`<label><input type="checkbox" value="${tool}" ${index<2?'checked':''}>${tool}</label>`).join('');update()
}
get('.cases').onclick=event=>{if(event.target.dataset.case){get('#category').selectedIndex=Number(event.target.dataset.case);options()}}
get('form').onsubmit=event=>event.preventDefault();get('#category').onchange=options;get('form').oninput=update
get('#copy').onclick=async()=>{
 const box=get('#message')
 try{await navigator.clipboard.writeText(box.value);get('output').textContent='복사했습니다. 위시켓에서 붙여넣어 주세요.'}
 catch{box.focus();box.select();get('output').textContent='선택된 문안을 직접 복사해 주세요.'}
}
options()
