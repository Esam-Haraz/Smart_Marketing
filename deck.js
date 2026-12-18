const $=s=>document.querySelector(s)
const slides=[...document.querySelectorAll('section')]
const menu=$('dialog')
let current=0
const number=n=>String(n).padStart(2,'0')
slides.forEach((slide,i)=>{
  const button=document.createElement('button')
  button.textContent=slide.dataset.name
  button.onclick=()=>{menu.close();show(i)}
  menu.append(button)
  $('#dots').append(document.createElement('i'))
})
function show(i,initial=false){
  if(!slides[i])return
  const resume=playing
  stopAudio()
  current=i
  slides.forEach((slide,j)=>{
    slide.hidden=j!==i
    if(i===j)menu.children[j+1].setAttribute('aria-current','step')
    else menu.children[j+1].removeAttribute('aria-current')
    $('#dots').children[j].classList.toggle('active',i===j)
  })
  $('#count').innerHTML='<b>'+number(i+1)+'</b> / '+number(slides.length)
  $('#prev').disabled=i===0
  $('#next').disabled=i===slides.length-1
  prepare()
  if(resume)playAudio()
  if(!initial){
    $('#stage').focus({preventScroll:true})
    window.scrollTo(0,0)
  }
}

$('#indexBtn').onclick=()=>{stopAudio();menu.showModal()}
$('#closeBtn').onclick=()=>menu.close()
$('#prev').onclick=()=>show(current-1)
document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>show(current+1))
function leaveAudio(){
  stopAudio()
  player.hidden=true
  transcript(false)
  $('#listen').hidden=current===0
}
$('#silent').onclick=leaveAudio
function resetExamples(){
  document.querySelectorAll('#meal input').forEach(input=>input.checked=true)
  calculate()
  $('#wrap').checked=false
  updatePrice()
  choose(0)
}
$('#restart').onclick=()=>{leaveAudio();resetExamples();show(0)}
document.addEventListener('keydown',e=>{
  if(menu.open||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='ArrowLeft')show(current+1)
  if(e.key==='ArrowRight')show(current-1)
})
const full=$('#full')
full.hidden=!document.fullscreenEnabled
full.onclick=async()=>{
  try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
  catch{full.hidden=true}
}
document.onfullscreenchange=()=>{
  full.title=document.fullscreenElement?'خروج من ملء الشاشة':'ملء الشاشة'
  full.setAttribute('aria-label',full.title)
}
$('#replay').onclick=()=>{
  const scene=$('.weather')
  scene.replaceWith(scene.cloneNode(true))
}
function calculate(){
  const n=document.querySelectorAll('#meal input:checked').length
  $('#meal output').textContent=['السلة فاضية','صنف واحد في السلة','صنفين في السلة','٣ أصناف في السلة','٤ أصناف في السلة'][n]
}
calculate()
const examples=[
['أطلب نفس مقاضي الشهر اللي فات؟','نجهّز سلتك السابقة بأسعار النهارده، وتراجعها وتعدّلها قبل الطلب.'],
['فكّرني بمسحوق الغسيل.','نقترح تذكير حسب مواعيد شرائك السابقة، وإنت تختار المعاد أو توقفه.'],
['هعمل بشاميل، ناقصني إيه؟','عندك مكرونة ولبن ودقيق في السلة. تحب تضيف زبدة؟'],
['أطبخ إيه على قد ميزانيتي؟','حدّد المبلغ وعدد الأفراد والأيام. نقترح وجبات بالأسعار الحالية ونحسب المكونات المشتركة مرة واحدة.'],
['عندي رز وبصل وطماطم، أعمل إيه؟','ممكن تعمل رز بالخلطة مع بسلة وجزر. تحب تشوف المتاح منهم في فرعك؟']
]
const choices=[...document.querySelectorAll('.choices button')]
function choose(i){
  const btn=choices[i]
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  $('#question').textContent=examples[i][0]
  $('#reply').textContent=examples[i][1]
}
choices.forEach((btn,i)=>btn.onclick=()=>{manual=true;choose(i)})
choose(0)


const embedded=[]
const audio=new Audio()
const scripts=JSON.parse($('#scripts').textContent)
const player=$('#player')
let playing=false,manual=false,finished=false
const stamp=t=>Math.floor(t/60)+':'+number(Math.floor(t%60))
function display(){
  const dur=audio.duration
  const ready=Number.isFinite(dur)&&dur>0
  const fraction=ready?audio.currentTime/dur:0
  $('#elapsed').style.transform='scaleX('+fraction+')'
  $('#clock').textContent=ready?stamp(audio.currentTime)+' / '+stamp(dur):''
  $('#toggle').textContent=finished?'إعادة العرض':playing?'إيقاف مؤقت':'متابعة الشرح'
  if(playing&&!manual&&ready){
    if(current===1){
      $('#meal label:last-of-type input').checked=fraction<.38
      calculate()
    }
    if(current===2){
      $('#wrap').checked=fraction>.56
      updatePrice()
    }
    if(current===7){
      const i=fraction<.36?0:fraction<.45?1:fraction<.56?2:fraction<.75?3:4
      if(choices[i].getAttribute('aria-pressed')!=='true')choose(i)
    }
  }
}
function prepare(){
  finished=false
  manual=false
  $('#message').textContent=''
  $('#scriptText').textContent=scripts[current]
  $('#scriptText').scrollTop=0
  $('#listen').hidden=!player.hidden||current===0
  audio.preload='metadata'
  audio.src=embedded[current]||'audio/'+number(current+1)+'.mp3'
  display()
}
function stopAudio(){
  playing=false
  audio.pause()
  display()
}
function failed(){
  stopAudio()
  $('#message').textContent='الصوت مش متاح. اقرأ النص واستخدم الأسهم للتنقل.'
  transcript(true)
}
function playAudio(){
  player.hidden=false
  $('#listen').hidden=true
  $('#message').textContent=''
  playing=true
  if(audio.error)audio.load()
  audio.play().catch(error=>{if(error.name!=='AbortError'&&playing)failed()})
  display()
}
function toggle(){
  if(finished){resetExamples();show(0);playAudio()}
  else if(playing)stopAudio()
  else playAudio()
}
function transcript(open){
  $('#scriptText').hidden=!open
  $('#read').setAttribute('aria-expanded',String(open))
  $('#read').textContent=open?'إخفاء النص':'نص الشرح'
}
function updatePrice(){
  $('#total').textContent=$('#wrap').checked?'٢٦٠ جنيه':'٢٥٠ جنيه'
}
$('#wrap').onchange=()=>{manual=true;updatePrice()}
$('#meal').onchange=()=>{manual=true;calculate()}
$('#listen').onclick=()=>{window.scrollTo(0,0);playAudio();$('#toggle').focus()}
$('#start').onclick=()=>{playAudio();$('#toggle').focus()}
$('#toggle').onclick=toggle
$('#read').onclick=()=>transcript($('#scriptText').hidden)
$('#repeat').onclick=()=>{finished=false;manual=false;audio.currentTime=0;playAudio()}
audio.onloadedmetadata=audio.ontimeupdate=display
audio.onended=()=>{
  if(!playing)return
  if(current+1<slides.length)show(current+1)
  else{
    finished=true
    stopAudio()
    $('#message').textContent='انتهى الشرح. تقدر تراجع الأسئلة أو تعيد العرض.'
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stopAudio()})
show(0,true)
