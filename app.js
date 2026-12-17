const $ = s => document.querySelector(s)
const rates = {2:200000,3:250000}
const money = n => 'TZS ' + n.toLocaleString('en-US')
const photos = [0,1,4]
let slide = 0
document.querySelectorAll('.slides button').forEach((button,i)=>{
  button.onclick = ()=>{
    slide = (slide+(i?1:2))%3
    $('.photo').src = photos[slide]+'.jpg'
    $('#counter').textContent = '0'+(slide+1)
  }
})
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick = ()=> {
  $('nav').classList.remove('open')
  $('#menu').setAttribute('aria-expanded','false')
}
const start = $('#arrival'), end = $('#departure'), rooms = $('#rooms')
const today = ()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Dar_es_Salaam'}).format(new Date())
function update(){
  start.min = today()
  end.min = new Date(Date.parse(start.value || start.min)+86400000).toISOString().slice(0,10)
  if(end.value<end.min) end.value=''
  for(const input of [start,end]){
    input.previousElementSibling.textContent = input.value ? input.valueAsDate.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}) : 'Select date'
  }
}
update()
for(const input of [start,end]){
  input.onchange = update
  input.onclick = ()=>input.showPicker?.()
}
for(const count of [2,3]){
  const card = document.createElement('article')
  card.innerHTML = '<img loading="lazy" src="'+(count===2?3:1)+'.jpg" alt="Illustrative interior"><h3>'+count+' Bedroom Apartment</h3><button>Choose dates ↗</button>'+money(rates[count])+' / night'
  card.querySelector('button').onclick = ()=>{
    rooms.value=count
    $('#booking').scrollIntoView({block:'center'})
    start.focus({preventScroll:true})
    start.showPicker?.()
  }
  $('.cards').append(card)
}
for(const area of ['Chukwani','Kiembe Samaki','Mbweni','Michenzani']){
  const link=document.createElement('a')
  link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(area+', Zanzibar, Tanzania')
  link.textContent=area+' ↗'
  $('.areas').append(link)
}
$('.cta').onclick=e=>{
  e.preventDefault()
  $('#booking').scrollIntoView({block:'center'})
  start.focus({preventScroll:true})
}
$('#booking').onsubmit=e=>{
  e.preventDefault()
  update()
  if(!e.target.reportValidity()) return
  const nights=(end.valueAsNumber-start.valueAsNumber)/86400000
  const total=money(nights*rates[rooms.value])
  const stay=rooms.value+' bedrooms · '+nights+(nights===1?' night':' nights')
  const dates=start.previousElementSibling.textContent+' – '+end.previousElementSibling.textContent
  $('#summary').innerHTML=stay+'<br>'+dates+'<br><strong>Estimated total '+total+'</strong>'
  $('#send').href='https://wa.me/255657164112?text='+encodeURIComponent('Hello Tunu Apartments! Is an apartment available for these dates?\n'+stay+'\n'+dates+'\nEstimated total '+total+'\nPlease confirm the location and price.')
  $('dialog').showModal()
}
$('#close').onclick=()=>$('dialog').close()
