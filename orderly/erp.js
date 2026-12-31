const get=selector=>document.querySelector(selector)
const glyphs=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M5 3h14v18H5zM8 8h8M8 12h8M8 16h5','M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7 5l9 5','M2 17V5h12v12H8m6 0h2m4 0h2v-5l-4-4h-4M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0','M4 18V6m6 12V9m6 9V3m5 15H2']
const icon=index=>`<svg width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="${glyphs[index]}"/></svg>`
const tabs={home:'운영 현황',orders:'주문 관리',stock:'재고 관리',sent:'출고 내역'}
get('nav').innerHTML=Object.entries(tabs).map(([key,label],index)=>`<a href="#${key}">${icon(index)}${label}</a>`).join('')
const products=[['오크 데스크 1200',189000],['메쉬 체어 S',125000],['모듈 선반 L',82000],['테이블 램프',49000],['원형 스툴',64000],['이동식 서랍장',91000]]
const buyers=['데일리웍스','아워스페이스','온유상사','모아오피스','마루기획','포레스트랩']
const sample=()=>{
 const orders=[]
 ;[5,8,6,9,7,11,10].forEach((count,day)=>{
  for(let position=0;position<count;position++){
   const id=1001+orders.length
   orders.unshift({id,day:25+day,buyer:(id+day)%6,sku:(id+position+day)%6,qty:((position*3+day)%7)+1,sent:day<6||position<3})
  }
 })
 orders.slice(0,7).forEach((order,index)=>{order.sku=[0,1,4,5,2,3,1][index];order.qty=[6,10,12,3,8,4,5][index]})
 return {stock:[24,7,20,32,5,16],orders}
}
const storage='orderly-portfolio-v1'
let data=sample(),tab='home',period=7,timer
try{data=JSON.parse(localStorage.getItem(storage))||data}catch{}
const money=amount=>amount.toLocaleString('ko-KR')
const price=order=>products[order.sku][1]*order.qty
const required=sku=>data.orders.reduce((sum,order)=>!order.sent&&order.sku===sku?sum+order.qty:sum,0)
function status(order){
 if(order.sent)return '출고 완료'
 const reserved=data.orders.reduce((sum,previous)=>!previous.sent&&previous.sku===order.sku&&previous.id<=order.id?sum+previous.qty:sum,0)
 return data.stock[order.sku]>=reserved?'출고 대기':'재고 부족'
}
function notify(message){get('#notice').textContent=message;clearTimeout(timer);timer=setTimeout(()=>get('#notice').textContent='',3500)}
function save(message){
 try{localStorage.setItem(storage,JSON.stringify(data))}catch{message+=' · 저장 공간 제한으로 새로고침 시 사라집니다.'}
 modal.close();render();notify(message)
}
function graph(){
 const dataset=Array.from({length:period},(_,index)=>{const day=32-period+index;return {day,total:data.orders.filter(order=>order.day===day).reduce((sum,order)=>sum+price(order),0)}})
 const max=Math.ceil(Math.max(...dataset.map(item=>item.total))/2000000)*2000000
 const coords=dataset.map(({total},index)=>[48+490*index/(period-1),148-total/max*130])
 const path=coords.map(([left,top],index)=>`${index?'L':'M'}${left},${top}`).join(' ')
 return `<div class="row"><h2>일별 주문 금액</h2><select aria-label="집계 기간" id="period">${[7,3].map(days=>`<option value="${days}" ${period===days?'selected':''}>최근 ${days}일</option>`).join('')}</select></div><svg viewBox="0 0 566 182" role="img" aria-label="일별 주문 금액 추이"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2bb78c" stop-opacity=".28"/><stop offset="1" stop-color="#2bb78c" stop-opacity="0"/></linearGradient></defs>${[0,1,2,3,4].map(level=>`<path d="M48 ${148-level*32.5}H538" stroke="#e6ebe8" stroke-dasharray="4 4"/><text x="36" y="${152-level*32.5}" text-anchor="end">${level?money(level*max/40000)+'만':0}</text>`).join('')}<path d="${path}V148H48Z" fill="url(#fade)"/><path d="${path}" stroke="#078568" stroke-width="3" fill="none"/>${coords.map(([left,top],index)=>`<circle cx="${left}" cy="${top}" r="4.5" fill="white" stroke="#078568" stroke-width="3"><title>${money(dataset[index].total)}원</title></circle><text text-anchor="middle" x="${left}" y="174">12/${dataset[index].day}</text>`).join('')}</svg><div class="days">${dataset.map(item=>`<span>12/${item.day}: ${money(item.total)}원</span>`).join('')}</div>`
}
function summary(){
 const today=data.orders.filter(order=>order.day===31)
 const metrics=[['오늘 주문 금액',money(today.reduce((sum,order)=>sum+price(order),0)),'원',4],['신규 주문',today.length,'건',1],['출고 대기',data.orders.filter(order=>status(order)==='출고 대기').length,'건',3],['재고 부족',data.orders.filter(order=>status(order)==='재고 부족').length,'건',2]]
 const shortage=products.map(([name],sku)=>({name,sku,gap:required(sku)-data.stock[sku]})).filter(item=>item.gap>0)
 return `<div class="metrics">${metrics.map(([label,value,unit,index])=>`<div class="panel"><div class="row">${label}${icon(index)}</div><b>${value}</b> ${unit}</div>`).join('')}</div><div class="overview"><div class="panel" id="chart">${graph()}</div><div class="panel alerts"><div class="row"><h2>입고 필요 <em>${shortage.length}</em></h2><a href="#stock">재고 관리 ↗</a></div>${shortage.map(({name,sku,gap})=>`<div class="row need"><div><strong>${name}</strong><p>보유 ${data.stock[sku]} · 주문 ${required(sku)} · <b>${gap}개 부족</b></p></div><button data-receive="${sku}">입고</button></div>`).join('')||'<p>모든 주문의 재고가 확보됐습니다.</p>'}</div></div>`
}
function table(){
 const stock=tab==='stock',keyword=get('#keyword').value.trim().toLowerCase(),filter=get('#status').value
 const headings=stock?['상품 코드','품목','단가','보유 수량','미출고 주문','상태']:['주문번호','주문일','거래처','품목','수량','주문 금액','상태']
 const records=stock?products.map(([name,unit],sku)=>({sku,values:[`SK-00${sku+1}`,name,money(unit)+'원',data.stock[sku],required(sku),data.stock[sku]<required(sku)?'재고 부족':'정상']})):data.orders.filter(order=>tab!=='sent'||order.sent).map(order=>({sku:order.sku,id:order.id,values:[`OR-${order.id}`,`12.${order.day}`,buyers[order.buyer],products[order.sku][0],order.qty,money(price(order))+'원',status(order)]}))
 const rows=records.filter(({values})=>(!filter||values.at(-1)===filter)&&values.join(' ').toLowerCase().includes(keyword))
 get('#list h2').textContent=(tab==='home'?'최근 주문':tabs[tab])+' · '+rows.length
 get('#download').disabled=!rows.length
 get('#download').onclick=()=>{
  const csv=[headings,...rows.map(row=>row.values)].map(values=>values.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')).join('\r\n')
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));link.download='Orderly_'+tabs[tab]+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
 const visible=tab==='home'?rows.slice(0,5):rows
 get('#results').innerHTML=visible.length?`<table><thead><tr>${headings.map(title=>`<th>${title}</th>`).join('')}<th>작업</th></tr></thead><tbody>${visible.map(({values,id,sku})=>{
  const state=values.at(-1),low=state==='재고 부족'
  return `<tr>${values.slice(0,-1).map((value,index)=>`<td data-label="${headings[index]}">${value}</td>`).join('')}<td data-label="상태"><span class="badge ${low?'red':state==='출고 대기'?'amber':''}">${state}</span></td><td data-label="작업">${stock||low?`<button data-receive="${sku}">입고</button>`:state==='출고 대기'?`<button data-ship="${id}">출고</button>`:'—'}</td></tr>`
 }).join('')}</tbody></table>${tab==='home'&&rows.length>5?'<a class="all" href="#orders">전체 주문 보기 →</a>':''}`:'<p class="empty">조건에 맞는 항목이 없습니다.</p>'
}
function render(){
 get('#overview').innerHTML=tab==='home'?summary():''
 get('h1').textContent=tabs[tab];document.querySelectorAll('nav a').forEach(link=>link.classList.toggle('active',link.hash==='#'+tab));table()
}
function route(){
 const key=location.hash.slice(1);tab=Object.hasOwn(tabs,key)?key:'home'
 get('#keyword').value='';get('#keyword').placeholder=tab==='stock'?'상품 코드, 품목 검색':'주문번호, 거래처, 품목 검색'
 get('#status').hidden=tab==='sent';get('#status').innerHTML='<option value="">전체 상태</option>'+(tab==='stock'?['정상','재고 부족']:['출고 대기','재고 부족','출고 완료']).map(state=>`<option>${state}</option>`).join('');render();scrollTo(0,0)
}
const modal=get('dialog')
function ask(title,content,action,handler){
 modal.innerHTML=`<form><h2 id="modalTitle">${title}</h2>${content}<div class="row"><button type="button" id="close">취소</button><button class="primary">${action}</button></div></form>`
 get('#close').onclick=()=>modal.close();get('form').onsubmit=event=>{event.preventDefault();handler(new FormData(event.target))};modal.showModal()
}
const quantity=value=>`<label>수량<input required name="qty" type="number" min="1" max="9999" value="${value}"></label>`
get('#add').onclick=()=>ask('주문 등록',`<label>거래처<select name="buyer">${buyers.map((name,index)=>`<option value="${index}">${name}</option>`).join('')}</select></label><label>품목<select name="sku">${products.map(([name,unit],index)=>`<option value="${index}">${name} · ${money(unit)}원</option>`).join('')}</select></label>${quantity(1)}<p>등록 순서대로 재고를 배정합니다.</p>`,'주문 등록',values=>{
 data.orders.unshift({id:data.orders[0].id+1,day:31,sku:Number(values.get('sku')),buyer:Number(values.get('buyer')),qty:Number(values.get('qty')),sent:false});location.hash='orders';route();save('주문 등록 · '+status(data.orders[0]))
})
get('#reset').onclick=()=>ask('데모 초기화','<p>이 브라우저에서 변경한 주문과 재고를 처음 상태로 되돌립니다.</p>','초기화',()=>{data=sample();route();save('초기화했습니다.')})
document.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return
 if(button.dataset.receive){const sku=Number(button.dataset.receive);ask('재고 입고',`<p>${products[sku][0]} · 현재 ${data.stock[sku]}개</p>${quantity(Math.max(1,required(sku)-data.stock[sku]))}<p>입고 후 대기 중인 주문에 자동 배정됩니다.</p>`,'입고 확정',values=>{data.stock[sku]+=Number(values.get('qty'));save('입고 완료 · 주문 상태를 갱신했습니다.')})}
 if(button.dataset.ship){const order=data.orders.find(item=>item.id===Number(button.dataset.ship));if(status(order)!=='출고 대기')return
 ask('출고 확인',`<p>OR-${order.id} · ${buyers[order.buyer]}</p><h3>${products[order.sku][0]} × ${order.qty}</h3><p>보유 재고 ${data.stock[order.sku]}개 → ${data.stock[order.sku]-order.qty}개</p>`,'출고 확정',()=>{if(status(order)!=='출고 대기')return;data.stock[order.sku]-=order.qty;order.sent=true;save('출고 완료 · 재고를 차감했습니다.')})}
})
get('#keyword').oninput=table;get('#status').onchange=table
get('#overview').onchange=event=>{if(event.target.id==='period'){period=Number(event.target.value);get('#chart').innerHTML=graph()}}
window.addEventListener('hashchange',route);route()
