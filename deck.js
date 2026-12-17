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
  current=i
  slides.forEach((slide,j)=>{
    slide.hidden=j!==i
    menu.children[j+1].toggleAttribute('aria-current',i===j)
    $('#dots').children[j].classList.toggle('active',i===j)
  })
  $('#count').innerHTML='<b>'+number(i+1)+'</b> / '+number(slides.length)
  $('#prev').disabled=i===0
  $('#next').disabled=i===slides.length-1
  if(!initial){
    $('#stage').focus({preventScroll:true})
    window.scrollTo(0,0)
  }
}
show(0,true)
$('#indexBtn').onclick=()=>menu.showModal()
$('#closeBtn').onclick=()=>menu.close()
$('#prev').onclick=()=>show(current-1)
document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>show(current+1))
$('#restart').onclick=()=>show(0)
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
  const n=document.querySelectorAll('input:checked').length
  $('output').textContent=['السلة فاضية','صنف واحد في السلة','صنفين في السلة','٣ أصناف في السلة','٤ أصناف في السلة'][n]
}
$('#meal').onchange=calculate
calculate()
const examples=[
['أطلب نفس مقاضي الشهر اللي فات؟','نجهّز سلتك السابقة بأسعار النهارده، وتراجعها وتعدّلها قبل الطلب.'],
['فكّرني بمسحوق الغسيل.','نقترح تذكير حسب مواعيد شرائك السابقة، وإنت تختار المعاد أو توقفه.'],
['هعمل بشاميل، ناقصني إيه؟','عندك مكرونة ولبن ودقيق في السلة. تحب تضيف زبدة؟'],
['أطبخ إيه على قد ميزانيتي؟','حدّد المبلغ وعدد الأفراد والأيام. نقترح وجبات بالأسعار الحالية ونحسب المكونات المشتركة مرة واحدة.'],
['عندي رز وبصل وطماطم، أعمل إيه؟','ممكن تعمل رز بالخلطة مع بسلة وجزر. تحب تشوف المتاح منهم في فرعك؟']
]
const choices=[...document.querySelectorAll('.choices button')]
choices.forEach((btn,i)=>btn.onclick=()=>{
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  $('#question').textContent=examples[i][0]
  $('#reply').textContent=examples[i][1]
})
choices[0].click()

