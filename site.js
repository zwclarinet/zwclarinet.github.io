document.documentElement.classList.add('js')
const menu=document.querySelector('.menu'),nav=document.querySelector('nav')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.textContent=open?'Close ×':'Menu +'
}
menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')))
document.addEventListener('keydown',event=>{
 if(event.key==='Escape' && nav.classList.contains('open')){toggle(false);menu.focus()}
})
document.addEventListener('play',event=>{
 document.querySelectorAll('audio').forEach(a=>{if(a!==event.target)a.pause()})
},true)
const filters=document.querySelector('.filters')
if(filters){
 filters.hidden=false
 const buttons=Array.from(filters.querySelectorAll('button'))
 function filter(){
 const now=buttons.find(b=>b.dataset.kind===location.hash.slice(1))||buttons[0]
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===now)))
 let count=0
 document.querySelectorAll('.row').forEach(row=>{
 row.hidden=now!==buttons[0] && row.dataset.kind!==now.dataset.kind
 if(!row.hidden)count++
 })
 document.querySelector('#total').textContent=count+' articles'
 }
 buttons.forEach(b=>b.addEventListener('click',()=>{location.hash=b.dataset.kind;filter()}))
 addEventListener('hashchange',filter)
 filter()
}

const rowStudy=document.getElementById('row-study')
if(rowStudy){
 const control=rowStudy.querySelector('.switch')
 const highlight=control.querySelector('button')
 control.hidden=false
 highlight.addEventListener('click',()=>{
  const on=rowStudy.classList.toggle('highlight')
  highlight.setAttribute('aria-pressed',String(on))
  highlight.textContent=on?'Hide six whole steps':'Show six whole steps'
 })
}

// Close the compact menu when focus moves on or the layout changes.
document.addEventListener('click',event=>{
 if(nav.classList.contains('open') && !event.target.closest('.menu, #primary'))toggle(false)
})
document.querySelector('header').addEventListener('focusout',event=>{
 if(event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))toggle(false)
})
matchMedia('(max-width:760px)').addEventListener('change',()=>toggle(false))

const copyButton=document.querySelector('.copy')
if(copyButton){
 const address=document.querySelector('#address')
 const status=document.querySelector('.copy-status')
 copyButton.hidden=false
 copyButton.addEventListener('click',async()=>{
  try{
   await navigator.clipboard.writeText(address.textContent)
   status.textContent='Email address copied.'
  }catch{
   const range=document.createRange()
   range.selectNodeContents(address)
   const selection=window.getSelection()
   selection.removeAllRanges()
   selection.addRange(range)
   status.textContent='Address selected. Use Copy on your device.'
  }
 })
}

// The image itself remains a working link when dialog support is absent.
const details=document.querySelectorAll('.enlarge')
if(details.length && typeof HTMLDialogElement!=='undefined' && HTMLDialogElement.prototype.showModal){
 const viewer=document.createElement('dialog')
 viewer.className='viewer'
 viewer.setAttribute('aria-labelledby','detail-caption')
 viewer.innerHTML=`<div class="toolstrip">
 <button type="button" aria-pressed="false" class="zoom">Zoom in ＋</button>
 <button type="button" class="dismiss" autofocus>Close ×</button></div>
 <div class="pan" tabindex="0"><img alt=""></div><p id="detail-caption"></p>`
 document.body.append(viewer)
 const zoom=viewer.querySelector('.zoom'),pan=viewer.querySelector('.pan')
 const image=pan.querySelector('img')
 function magnify(on){
  pan.classList.toggle('magnified',on)
  zoom.textContent=on?'Fit image −':'Zoom in ＋'
  zoom.setAttribute('aria-pressed',String(on))
  pan.scrollTo(0,0)
 }
 details.forEach(link=>{
  link.setAttribute('aria-haspopup','dialog')
  link.addEventListener('click',event=>{
   if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return
   event.preventDefault()
   image.alt=link.querySelector('img').alt
   image.src=link.href
   viewer.querySelector('p').textContent=link.closest('figure').querySelector('figcaption').textContent
   viewer.showModal()
   magnify(false)
  })
 })
 viewer.querySelector('.dismiss').addEventListener('click',()=>viewer.close())
 viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()})
 zoom.addEventListener('click',()=>magnify(!pan.classList.contains('magnified')))
}

// Bits in score order represent flute, clarinet, violin, and cello.
const ensemble=document.querySelector('.ensemble')
if(ensemble){
 const choices=Array.from(ensemble.querySelectorAll('button'))
 const prompts=[
  'Choose a player to begin.',
  'Which breath divides the melody into two ideas? Try to hear that division again when a string player joins.',
  'Sing the figure you remember most clearly. Will you still hear it when the flute comes in?',
  'Listen for a bow change that sounds like a breath. Does it mark the end of a thought?',
  'Which note would you take as the starting pitch if you had to sing the cello line back?',
  'Can you hear where breath gives way to bow? Listen for the moment when the two sounds are hardest to tell apart.',
  'Compare a bow release with the end of a clarinet note. Can you tell which sound fades more gradually?',
  'Follow the violin through a breath in either wind part. Does it carry the phrase across the gap?',
  'Listen to the space between the highest and lowest sounds. Where does that distance feel smallest?',
  'Keep the cello in your ear. When the clarinet enters, does your sense of the pulse change?',
  'Listen for a single line that seems to pass between the two winds. What is the cello doing at that moment?',
  'Do the two bows suggest the same grouping of beats? Tap along with each part in turn.',
  'When both strings are moving, which of them draws your ear away from the flute first?',
  'Follow the clarinet between the two string timbres. At what point could you mistake it for a third string player?',
  'Choose one player to follow. Where do you lose the line? Remove one other player and try again.'
 ]
 function updateGroup(){
  const active=choices.filter(b=>b.getAttribute('aria-pressed')==='true')
  const mask=active.reduce((n,b)=>n+(1<<choices.indexOf(b)),0)
  const label=['Rest','Solo','Duo','Trio','Quartet'][active.length]
  ensemble.querySelector('strong').textContent=[label,...active.map(b=>b.textContent)].join(' · ')
  ensemble.querySelector('p').textContent=prompts[mask]
 }
 choices.forEach(button=>button.addEventListener('click',()=>{
  button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'))
  updateGroup()
 }))
 updateGroup()
 ensemble.hidden=false
}

// The inline guide and the standalone article each use their own recording.
document.querySelectorAll('article').forEach(article=>{
 const player=article.querySelector('audio')
 const cues=article.querySelectorAll('.cue')
 if(!player || !cues.length)return
 let active
 function clearCue(){
  if(!active)return
  active.querySelector('span').textContent='▶'
  active.removeAttribute('aria-label')
  active=undefined
 }
 player.addEventListener('pause',clearCue)
 cues.forEach(button=>{
  button.hidden=false
  const icon=button.querySelector('span')
  const label=button.textContent.slice(1).trim()
  button.addEventListener('click',()=>{
   if(active===button && !player.paused){player.pause();return}
   clearCue()
   active=button
   icon.textContent='Ⅱ'
   button.setAttribute('aria-label','Pause · '+label)
   player.currentTime=Number(button.dataset.cue)
   player.play().catch(()=>{clearCue();player.focus()})
  })
 })
})
