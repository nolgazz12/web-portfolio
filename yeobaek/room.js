const spaces=[
 ['Gyeol House','주거','한남동',42,'빛이 통하는 경계, 가족의 시간이 만나는 집.','유리로 거실과 다이닝을 나눠 가족이 각자의 일을 하면서도 서로의 기척을 느낄 수 있습니다. 세로로 이어지는 나뭇결과 계단의 검은 선이 시선을 안쪽으로 이끕니다.','오크 · 유리 · 스틸'],
 ['After Six','상업','청담동',56,'해가 진 뒤 테이블 위로 모이는 빛.','창가부터 바 안쪽까지 조도를 조금씩 낮춰 대화에 집중할 수 있게 했습니다. 황동의 반사광과 묵직한 원목을 한 공간에 담았습니다.','황동 · 월넛 · 가죽'],
 ['Open Form','오피스','성수동',68,'각자의 집중과 팀의 대화 사이.','창을 따라 넓은 테이블을 놓고 회의 공간의 벽을 유리로 바꿨습니다. 시야는 열어 두되 팀마다 다른 업무 리듬은 분리했습니다.','콘크리트 · 유리 · 오크'],
 ['Slow Sunday','주거','연희동',32,'오후가 천천히 흐르는 가족의 거실.','낮은 가구를 창과 나란히 놓아 햇빛을 깊숙이 받아들입니다. 가족사진을 한 벽에 모아 자주 오가는 동선에 작은 전시 공간을 만들었습니다.','오크 · 리넨 · 패브릭'],
 ['Leaf & Grain','상업','망원동',27,'식물과 커피가 함께 자라는 카페.','창가의 작은 테이블과 여럿이 둘러앉는 자리를 식물로 느슨하게 나누었습니다. 주문을 기다리는 줄과 앉아 있는 손님의 동선은 서로 겹치지 않습니다.','벽돌 · 자작나무 · 타일'],
 ['Sky Court','주거','판교동',51,'첫 계단부터 열린 높은 거실.','계단의 빈 틈으로 위층의 빛이 고르게 들어옵니다. 소파는 창보다 안쪽을 바라보게 배치해 큰 공간에서도 대화가 자연스럽게 이어집니다.','목재 · 패브릭 · 스틸']
].map(([title,kind,place,area,intro,story,material],id)=>({title,kind,place,area,intro,story,material,id}))
const get=selector=>document.querySelector(selector)
let active=0,chosen=0,reference=null
const modal=get('dialog')
const picture=(item,large=false)=>`${large?'view':'preview'}${item.id}.webp`
function show(index){
 active=(index+spaces.length)%spaces.length
 const item=spaces[active]
 get('.mainImage').src=picture(item,true);get('.mainImage').alt=item.intro
 get('#number').textContent=`0${active+1}  /  06`;get('#type').textContent=`${item.kind}  ·  ${item.place}  ·  ${item.area}평`
 get('h1').textContent=item.title;get('#intro').textContent=item.intro
 get('#thumbs').innerHTML=spaces.map(entry=>`<button data-id="${entry.id}" aria-label="${entry.title}" aria-pressed="${entry===item}"><img alt="" src="${picture(entry)}"></button>`).join('')
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)get('.caption').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:450})
}
get('#prev').onclick=()=>show(active-1);get('#next').onclick=()=>show(active+1)
get('#thumbs').onclick=event=>{const button=event.target.closest('button');if(button){show(Number(button.dataset.id));get('#thumbs [aria-pressed=true]').focus({preventScroll:true})}}
function list(kind){
 get('#gallery').innerHTML=spaces.filter(item=>kind==='전체'||item.kind===kind).map(item=>`<button data-id="${item.id}"><div><img loading="lazy" src="${picture(item)}" alt="${item.intro}"></div><strong>${item.title} <span>↗</span></strong><small>${item.place} &nbsp; / &nbsp; ${item.kind} &nbsp; / &nbsp; ${item.area}평</small></button>`).join('')
 for(const button of get('#filters').children)button.setAttribute('aria-pressed',button.textContent===kind)
}
get('#filters').innerHTML=['전체','주거','상업','오피스'].map(kind=>`<button>${kind}</button>`).join('')
get('#filters').onclick=event=>{if(event.target.matches('button'))list(event.target.textContent)}
function detail(index){
 chosen=index;const item=spaces[index]
 get('dialog img').src=picture(item,true);get('dialog img').alt=item.intro;get('dialog small').textContent=item.place+' / '+item.kind;get('#project').textContent=item.title;get('dialog p').textContent=item.story
 get('dl').innerHTML=`<dt>면적</dt><dd>${item.area}평</dd><dt>소재</dt><dd>${item.material}</dd>`
 modal.showModal();modal.scrollTop=0
}
get('#gallery').onclick=event=>{const button=event.target.closest('button');if(button)detail(Number(button.dataset.id))}
get('#open').onclick=()=>detail(active);get('.close').onclick=()=>modal.close()
get('.choose').onclick=()=>{reference=spaces[chosen];get('#kind').value=reference.kind;get('#area').value=reference.area;calculate();modal.close();get('#plan').scrollIntoView()}
function calculate(){
 const kind=get('#kind').value,area=Number(get('#area').value),scope=get('[name=scope]:checked'),rate={주거:195,상업:225,오피스:155}[kind]
 const extra=get('#custom').checked?area*25:0,total=area*rate*Number(scope.value)+extra
 const money=value=>Math.round(value).toLocaleString('ko-KR')
 get('#picked').textContent=reference?'참고 공간  /  '+reference.title:''
 get('#areaText').textContent=`${area}평 · 약 ${Math.round(area*3.3058)}㎡`
 get('#budget').textContent=`${money(total*.9)} – ${money(total*1.1)}만 원`
 get('#formula').textContent=`${kind} ${area}평 × 평당 ${rate}만 원 × ${scope.value*100|0}%${extra?' + 가구 '+money(extra)+'만 원':''} · 기준 금액 ±10%`
}
get('form').oninput=calculate
get('form').onsubmit=event=>{
 event.preventDefault();const link=document.createElement('a')
 const report=['스튜디오 여백 / 공간 계획서',get('#picked').textContent,get('[name=scope]:checked').parentElement.innerText,get('#formula').textContent,get('#budget').textContent,'포트폴리오용 가상 계산 예시입니다.'].join('\n')
 link.href=URL.createObjectURL(new Blob(['\ufeff',report],{type:'text/plain;charset=utf-8'}));link.download='여백_공간계획서.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
show(0);list('전체');calculate()
