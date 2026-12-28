import test from 'node:test'
import assert from 'node:assert/strict'
import {check,batch,formatStatus} from '../src/checker.js'

for(const input of ['AAA-1234',' aaa-0001 ','AaB-0000','ZZZ-9999','AAU-6681','\txyz-0123\u00a0']){
 test('LLPIN format '+input,()=>{
   const r=check(input)
   assert.equal(formatStatus(r),'Valid')
   assert.equal(r.id,input.trim().toUpperCase())
   assert.equal(r.entity,'LLP')
   assert.equal(r.listing,'Not applicable')
   assert.deepEqual([r.state,r.year,r.roc,r.suggestion],[undefined,undefined,undefined,undefined])
 })
}
for(const separator of ['','_','--','–','—','‑','−','‐','－',' - ',' ','\u00a0','/','.','\t']){
 test('suggest standard separator for '+JSON.stringify(separator),()=>{
   const raw=' abc'+separator+'0001 '
   const [r]=batch(raw)
   assert.equal(r.raw,raw)
   assert.equal(formatStatus(r),'Invalid')
   assert.equal(r.errors.length,1)
   assert.equal(r.suggestion,'ABC-0001')
   assert.equal(formatStatus(check(r.suggestion)),'Valid')
 })
}
for(const input of ['A AA-1234','AAA-12 34','A A A 1 2 3 4']){
 test('internal spaces '+input,()=>assert.equal(check(input).suggestion,'AAA-1234'))
}
for(const [input,message] of [
 ['AA-1234','Expected 3 letters, received 2.'],
 ['AAAA-1234','Expected 3 letters, received 4.'],
 ['-1234','Expected 3 letters, received 0.'],
 ['AAA-','Expected 4 digits, received 0.'],
 ['AAA-123','Expected 4 digits, received 3.'],
 ['AAA-12345','Expected 4 digits, received 5.'],
 ['AAA-1234567','Expected 4 digits, received 7.'],
 ['AA1-1234','Character 3 must be a letter.'],
 ['AAA-12B4','Character 7 must be a digit.'],
 ['AAA-123४','Character 8 must be a digit.']
]){
 test('diagnostic '+input,()=>{
   const r=check(input)
   assert.equal(r.entity,'LLP')
   assert.deepEqual(r.errors,[message])
   assert.equal(r.suggestion,undefined)
 })
}
test('multiple bad characters and long suffix',()=>{
 assert.equal(check('A12-12AB').errors.length,4)
 assert.equal(check('AAA-'+'9'.repeat(100000)).errors[0],'Expected 4 digits, received 100000.')
})
test('avoid classifying arbitrary strings as valid LLPINs',()=>{
 for(const s of ['12345678','ABCDEFGH','L17110MH','AAB-1234 AAA-1234','ＡＡＡ-1234','   ','ABC١٢٣٤']){
   assert.equal(formatStatus(check(s)),'Invalid')
   assert.equal(check(s).suggestion,undefined)
 }
 assert.equal(check('12345678').entity,'Unknown')
})
test('duplicate groups retain first source line and never merge suggestions',()=>{
 const rows=batch('\nAAA-1234\r\n \r aaa-1234 \nAAA1234\nL65993PN2007PLC130076\nl65993pn2007plc130076\nAAA-1234')
 assert.deepEqual(rows.map(r=>r.duplicateOf),[undefined,2,undefined,undefined,6,2])
 assert.equal(batch('AAA-1234')[0].duplicateOf,undefined)
})
test('all single-position substitutions follow the exact eight-character pattern',()=>{
 const base='AAB-0001'
 for(let i=0;i<base.length;i++) for(const c of 'AZaz09-_– !#'){
   const s=base.slice(0,i)+c+base.slice(i+1)
   assert.equal(formatStatus(check(s))==='Valid',/^[A-Za-z]{3}-[0-9]{4}$/.test(s.trim()),s)
 }
})
