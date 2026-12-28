import '@fontsource-variable/inter'
import '@fontsource-variable/source-serif-4'
import './style.css'
import {importIdentifiers} from './import.js'
import {createIcons, FileCheck2, BookOpen, ListPlus, Trash2, ArrowRight, LockKeyhole, Download, X, ArrowUp, Upload} from 'lucide'
import {batch,types,formatStatus} from './checker.js'
createIcons({icons:{FileCheck2,BookOpen,ListPlus,Trash2,ArrowRight,LockKeyhole,Download,X,ArrowUp,Upload}})
const $ = selector=>document.querySelector(selector)
const input=$('textarea'), results=$('#results'), status=$('[role=status]'), dialog=$('dialog')
$('#help').onclick=()=>dialog.showModal()
$('dialog button').onclick=()=>dialog.close()
let data=[], visible=[]
const pageSize=50
input.onkeydown=e=>{
 if((e.ctrlKey||e.metaKey) && e.key==='Enter'){
   e.preventDefault()
   $('form').requestSubmit()
 }
}
if(/Mac/.test(navigator.platform)) $('kbd').textContent='⌘'
$('#edit').onclick=()=>{input.focus();$('form').scrollIntoView({block:'center'})}
function gutter(){
 const start=Math.floor(input.scrollTop/28)
 $('pre').style.transform='translateY(-'+input.scrollTop%28+'px)'
 $('pre').textContent=Array.from({length:Math.min(10,Math.max(6,input.value.split('\n').length)-start)},(_,i)=>start+i+1).join('\n')
}
function update(){
 $('#file-message').textContent=''
 const n=input.value.split('\n').filter(s=>s.trim()).length
 $('#count').textContent=n+(n===1?' identifier':' identifiers')
 $('#clear').disabled=!input.value
 results.hidden=true
 status.textContent=''
 data=[]
 visible=[]
 input.removeAttribute('aria-invalid')
 $('#rows').replaceChildren()
 gutter()
}
input.oninput=update
const picker=$('#file'), importButton=$('#import'), fileMessage=$('#file-message')
importButton.onclick=()=>picker.click()
picker.onchange=async()=>{
 const file=picker.files[0]
 if(!file) return
 picker.value=''
 importButton.disabled=true
 fileMessage.className=''
 fileMessage.textContent='Reading file…'
 try{
   if(!/\.(csv|json)$/i.test(file.name)) throw new Error('Choose a CSV or JSON file.')
   if(file.size>5000000) throw new Error('File exceeds 5 MB. Split it into smaller files.')
   const entries=importIdentifiers(file.name,await file.text())
   input.value=entries.join('\n')
   input.scrollTop=0
   input.scrollLeft=0
   update()
   fileMessage.textContent=`Imported ${entries.length} from ${file.name}`
   $('form').requestSubmit()
 }catch(error){
   fileMessage.className='error'
   fileMessage.textContent=error.message
 }finally{
   importButton.disabled=false
 }
}
input.onscroll=gutter
$('form').onreset=()=>{input.value='';update();input.focus()}
$('#sample').onclick=()=>{
 input.value='L65993PN2007PLC130076\nAAA-1234\nL29120TZ1960PLC000351\nU12345XX2020OPC123456'
 update();input.focus()
}
function add(parent,tag,value,cls=''){
 const el=document.createElement(tag)
 el.textContent=value
 el.className=cls
 parent.append(el)
 return el
}
const examples={
 CIN:[['L','Listing status','Listed'],['17110','Industry code','17110'],['MH','State','Maharashtra'],['1973','Incorporated','1973'],['PLC','Company type','Public limited'],['019786','Registration no.','019786']],
 LLPIN:[['AAA','Prefix','Three letters'],['-','Separator','Hyphen'],['1234','Serial number','Four digits']]
}
function reference(format){
 const box=$('#reference')
 box.replaceChildren()
 const sample=add(box,'div','','sequence')
 const list=add(box,'div','','legend')
 for(const [part,label,value] of examples[format]){
   add(sample,'code',part).setAttribute('aria-label',label+' '+part)
   const row=add(list,'div','')
   add(row,'span',label)
   add(row,'strong',value)
 }
 if(format==='LLPIN') add(box,'p','An LLPIN does not encode the state, registrar or incorporation year.')
}
reference('CIN')
function selectButton(button){
 for(const item of button.parentElement.children) item.setAttribute('aria-pressed',String(item===button))
}
for(const button of document.querySelectorAll('[data-format]')){
 button.onclick=()=>{selectButton(button);reference(button.dataset.format)}
}
for(const [code,label] of Object.entries(types)){
 const tr=add($('#types'),'tr','')
 add(tr,'th',code).scope='row'
 add(tr,'td',label)
}
function page(number=1){
 const start=(number-1)*pageSize
 const pages=Math.ceil(visible.length/pageSize)
 $('#rows').replaceChildren()
 if(!visible.length) add($('#rows'),'p','No results in this category.','empty')
 for(const r of visible.slice(start,start+pageSize)){
   const article=add($('#rows'),'article','')
   const head=add(article,'button','','head')
   const row=add(article,'div','','row-details')
   row.id='details-'+r.line
   row.hidden=true
   head.setAttribute('aria-controls',row.id)
   head.setAttribute('aria-expanded','false')
   head.onclick=()=>{
     row.hidden=!row.hidden
     head.setAttribute('aria-expanded',String(!row.hidden))
   }
   add(head,'small','#'+r.line)
   const display=r.errors.length?r.raw.trim():r.id
   add(head,'code',display.length>60?display.slice(0,57)+'…':display)
   const verdict=formatStatus(r)
   if(r.duplicateOf) add(head,'span','Duplicate of #'+r.duplicateOf,'repeat')
   add(head,'b',verdict,{Valid:'ok',Invalid:'bad',Review:'review'}[verdict])
   if(display.length>60) add(row,'code',display,'full-id')
   if(r.warning) add(row,'p',r.warning,'warning')
   if(r.duplicateOf) add(row,'p','Duplicate of line '+r.duplicateOf,'duplicate')
   if(r.errors.length) r.errors.forEach(e=>add(row,'p',e,'error'))
   else {
     const dl=add(row,'dl','')
     const office = r.roc ? `${r.roc} (${r.code})` : r.code && `Unmapped (${r.code})`
     for(const [key,val] of Object.entries({Entity:r.entity,Listing:r.listing,State:r.state,'ROC by code':office,Incorporated:r.year,Type:r.type||`Unknown (${r.typeCode})`})){
       const group=add(dl,'div','')
       add(group,'dt',key)
       add(group,'dd',val||'Not encoded')
     }
     if(r.entity==='LLP'){
       const info=add(row,'details','')
       add(info,'summary','Why are some fields unavailable?')
       add(info,'p','An LLPIN identifies a limited liability partnership. Its letters and digits do not encode the state, registrar or incorporation year. Company listing status does not apply to LLPs.')
     }
   }
   if(r.suggestion){
     const hint=add(row,'p','Suggested correction ','suggestion')
     add(hint,'code',r.suggestion)
   }
   if(r.parts){
     const split=add(row,'button','Split into '+r.parts.length+' lines')
     split.onclick=()=>{
       const lines=input.value.split('\n')
       lines[r.line-1]=r.parts.join('\n')
       input.value=lines.join('\n')
       update()
       $('form').requestSubmit()
     }
   }
 }
 function go(target){
   page(target)
   results.focus({preventScroll:true})
   results.scrollIntoView({block:'start'})
 }
 for(const bar of document.querySelectorAll('.pager')){
   bar.replaceChildren()
   bar.hidden=pages<=1
   if(bar.hidden) continue
   add(bar,'span',`${start+1}–${Math.min(start+pageSize,visible.length)} of ${visible.length}`,'range')
   const previous=add(bar,'button','Previous')
   previous.disabled=number===1
   previous.onclick=()=>go(number-1)
   const select=add(bar,'select','')
   select.setAttribute('aria-label','Go to page')
   for(let i=1;i<=pages;i++) select.add(new Option(`Page ${i} of ${pages}`,i,false,i===number))
   select.onchange=()=>go(Number(select.value))
   const next=add(bar,'button','Next')
   next.disabled=number===pages
   next.onclick=()=>go(number+1)
 }
}
function filter(button){
 selectButton(button)
 const choice=button.textContent
 visible=choice==='All'?data:data.filter(row=>choice==='Duplicates'?row.duplicateOf:formatStatus(row)===choice)
 page()
}
for(const button of document.querySelectorAll('.filters button')) button.onclick=()=>filter(button)
$('form').onsubmit=e=>{
 e.preventDefault()
 data=batch(input.value)
 if(!data.length){status.textContent='Enter at least one CIN or LLPIN to check.';input.setAttribute('aria-invalid','true');input.focus();return}
 const invalid=data.filter(r=>formatStatus(r)==='Invalid').length
 const review=data.filter(r=>formatStatus(r)==='Review').length
 const duplicates=data.filter(r=>r.duplicateOf).length
 $('#summary').textContent=`${data.length} checked · ${data.length-invalid-review} valid · ${invalid} invalid`+(review?` · ${review} for review`:'')
 if(duplicates) $('#summary').textContent+=` · ${data.length-duplicates} unique · ${duplicates} duplicate${duplicates===1?'':'s'}`
 results.hidden=false
 filter($('.filters button'))
 results.focus({preventScroll:true})
 results.scrollIntoView({block:'start'})
}
$('#download').onclick=()=>{
 const fields=['listing','state','code','roc','year','typeCode','type']
 const cells=[['Line','Identifier','Format','Entity','Listing','State','ROC code','ROC by code','Year','Type code','Type','Errors','Warning','Original input','Suggested correction','Duplicate of line'],...data.map(r=>
 [r.line,r.id,formatStatus(r),r.entity,...fields.map(key=>r.errors.length?'':r[key]),r.errors.join(' '),r.warning,r.raw,r.suggestion,r.duplicateOf])]
 const csv=cells.map(row=>row.map(v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv'}))
 a.download='filecheck.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
update()

