const $ = s => document.querySelector(s)
const rates = {2:200000,3:250000}
const money = n => 'TZS ' + n.toLocaleString('en-US')
const photos = [0,1,4]

$('#year').textContent = new Date().getFullYear()
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let playing = !motion.matches
let current = 0
let timer
const slides = photos.map((id,i)=>{
  const button=document.createElement('button')
  button.setAttribute('aria-label','Show photo '+(i+1))
  button.setAttribute('aria-pressed',i===0)
  const image=i===0?$('.photo'):$('.photo').cloneNode()
  image.src=id+'.jpg'
  if(i) $('#home').prepend(image)
  image.classList.toggle('active',i===0)
  button.onclick=()=>showSlide(i)
  $('.slides').append(button)
  return {image,button}
})
const toggle = document.createElement('button')
toggle.className = 'playback'
$('.slides').append(toggle)
function scheduleSlide(){
  clearTimeout(timer)
  if(playing && !document.hidden){
    timer=setTimeout(()=>showSlide((current+1)%slides.length),5000)
  }
}
function showSlide(index){
  current=index
  slides.forEach(({image,button},i)=>{
    image.classList.toggle('active',i===index)
    image.setAttribute('aria-hidden',i!==index)
    button.setAttribute('aria-pressed',i===index)
  })
  scheduleSlide()
}
function setPlayback(enabled){
  playing=enabled
  toggle.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')
  toggle.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="'+
    (playing?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l14-9z')+'"/></svg>'
  scheduleSlide()
}
toggle.onclick=()=>setPlayback(!playing)
motion.addEventListener('change',()=>setPlayback(!motion.matches))
document.addEventListener('visibilitychange',scheduleSlide)
showSlide(0)
setPlayback(playing)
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
  card.innerHTML = '<img loading="lazy" src="'+(count===2?3:1)+'.jpg" alt="Illustrative interior"><h3>'+count+' Bedroom Apartment</h3><button class="action"><svg><use href="#date"/></svg>Choose dates</button>'+money(rates[count])+' / night'
  card.querySelector('button').onclick = ()=>{
    rooms.value=count
    $('#booking').scrollIntoView({block:'center'})
    start.focus({preventScroll:true})
    start.showPicker?.()
  }
  $('.cards').append(card)
}
for(const area of ['Chukwani','Kiembe Samaki','Mbweni','Michenzani']){

  const button=document.createElement('button')
  button.className='action'
  button.innerHTML='<svg><use href="#pin"/></svg>'+area
  button.onclick=()=>{
    if(button.getAttribute('aria-pressed')==='true') return
    const query=encodeURIComponent(area+', Zanzibar, Tanzania')
    const map=$('#locations iframe')
    map.title='Map of '+area+', Zanzibar'
    map.src='https://www.google.com/maps?q='+query+'&z=14&output=embed'
    $('#maps').href='https://www.google.com/maps/search/?api=1&query='+query
    document.querySelectorAll('.areas button').forEach(b=>b.setAttribute('aria-pressed',b===button))
  }
  $('.areas').append(button)
  if(area==='Chukwani') button.click()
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

if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('appear')
      observer.unobserve(entry.target)
    }
  })
  document.querySelectorAll('main h2, article, .features, .areas, iframe, footer>div').forEach(el=>observer.observe(el))
}
