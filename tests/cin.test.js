import test from 'node:test'
import assert from 'node:assert/strict'
import {check,batch,formatStatus} from '../src/checker.js'

const id='L17110MH1973PLC019786'
const replace=(index,c)=>id.slice(0,index)+c+id.slice(index+1)
for(let i=0;i<21;i++){
 test('CIN position '+(i+1)+' reports the character and rejects invalid input',()=>{
   for(const c of ['@',' ','-','५','💡']){
     const r=check(replace(i,c))
     assert.equal(r.entity,'Company')
     assert.equal(formatStatus(r),'Invalid')
     // Outer whitespace is trimmed, so a replaced end character is missing.
     if(c===' ' && (i===0 || i===20)) assert.match(r.errors[0],/1 missing/)
     else assert.ok(r.errors.some(e=>e.includes('Character '+(i+1)+' ')),r.errors.join(' '))
     assert.equal(r.suggestion,undefined)
   }
 })
}
for(const [raw,reason] of [
 ['CIN: '+id,/label/],['cin # '+id.toLowerCase(),/label/],
 [id+',',/punctuation/],[id+';',/punctuation/],
 [id.slice(0,6)+' '+id.slice(6),/spaces/],
 ['L-17110-MH-1973-PLC-019786',/hyphens/],
 ['L 17110 MH 1973 PLC 019786',/spaces/],
 [id+'\u200b',/invisible/],['\u200d'+id,/invisible/],
 [id.slice(0,2)+'\u2060'+id.slice(2),/invisible/],
 [replace(15,'O'),/mean 0/],[replace(1,'I'),/mean 1/],
 [replace(8,'I'),/mean 1/],['CIN: L17110MH1973PLC019786,',/label/]
]){
 test('suggestion for '+JSON.stringify(raw),()=>{
   const [r]=batch(raw)
   assert.equal(r.raw,raw)
   assert.equal(formatStatus(r),'Invalid')
   assert.match(r.errors.join(' '),reason)
   assert.equal(r.suggestion,id)
   assert.equal(formatStatus(check(r.suggestion)),'Valid')
 })
}
test('OCR corrections require recognizable codes and a valid year',()=>{
 assert.equal(check('U12345DL2020P1C000001').warning,undefined)
 assert.equal(check('U12345DL202001C000001').suggestion,undefined)
 assert.equal(check('U12345DL20200PC000001').suggestion,'U12345DL2020OPC000001')
 assert.equal(check('U123450R2020PTC000001').suggestion,'U12345OR2020PTC000001')
 assert.equal(check('U12345DL2O99PTC000001',2026).suggestion,undefined)
 assert.equal(check(replace(20,'O')).suggestion,id.slice(0,-1)+'0')
})
test('distinguish a broken CIN from LLPIN and unrelated strings',()=>{
 for(const input of ['L17110-MH1973PLC0197','L17110 MH1973',id.slice(0,-1),id+'1',id+'0'.repeat(100000)]){
   const r=check(input)
   assert.equal(r.entity,'Company')
   assert.equal(formatStatus(r),'Invalid')
   assert.equal(r.suggestion,undefined)
 }
 for(const input of ['123456789012345678901','X'.repeat(21)]) assert.equal(check(input).entity,'Unknown')
 for(const input of ['LOO-1234','UII-1234']) assert.equal(check(input).entity,'LLP')
})
for(const [year,status] of [['0000','Invalid'],['1799','Review'],['1800','Review'],['1849','Review'],['1850','Valid'],['2026','Valid'],['2027','Invalid']]){
 test('year boundary '+year,()=>assert.equal(formatStatus(check(id.replace('1973',year),2026)),status))
}
test('warnings accumulate without hiding decoded fields',()=>{
 const r=check('L00000MH1800PTC000000')
 assert.equal(formatStatus(r),'Review')
 for(const term of ['Industry','Registration','1850','Listed']) assert.ok(r.warning.includes(term))
 assert.equal(r.state,'Maharashtra')
 assert.equal(r.year,'1800')
})
test('review listing conflicts without rejecting unlisted public companies',()=>{
 for(const code of ['PTC','FTC','OPC','GAT','ULT']){
   assert.equal(formatStatus(check(id.replace('PLC',code))),'Review')
   assert.equal(formatStatus(check(id.replace('PLC',code).replace(/^L/,'U'))),'Valid')
 }
 assert.equal(formatStatus(check(id.replace(/^L/,'U'))),'Valid')
})
test('only split complete lines and preserve case',()=>{
 for(const sep of [', ',';','|','\t',' ','']){
   const r=check(id+sep+'aaa-0001'+sep+id)
   assert.deepEqual(r.parts,[id,'aaa-0001',id])
   assert.equal(formatStatus(r),'Invalid')
 }
 for(const suffix of [',',' random text',', AAA-123',', AAA-1234, notes']) assert.equal(check(id+suffix).parts,undefined)
})
