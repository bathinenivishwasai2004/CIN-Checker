import test from 'node:test'
import assert from 'node:assert/strict'
import {check,batch,formatStatus} from '../src/checker.js'
import {cases,cin} from './type-fixtures.js'
for (const [id,state,roc] of [
 ['L65993PN2007PLC130076','Maharashtra','Pune'],
 ['L29120TZ1960PLC000351','Tamil Nadu','Coimbatore'],
 ['U12345MR2026PTC123456','Maharashtra','Mumbai-II (Navi Mumbai)'],
 ['U12345ME2026PTC123456','Maharashtra','Nagpur'],
 ['U12345UW2026PTC123456','Uttar Pradesh','Noida (UP-II)'],
 ['U32300DC2026PTC472530','Delhi','Delhi-II'],
 ['U10793WR2026PTC295399','West Bengal','Kolkata-II'],
 ['U68200UT2026PTC021971','Uttarakhand','Uttarakhand']
]) test('registrar mapping for '+roc,()=>{
 const r=check(id.toLowerCase(),2026)
 assert.deepEqual([r.errors,r.state,r.roc,r.code],[[],state,roc,id.slice(6,8)])
})
test('no inferred office for LLPINs or unknown codes',()=>{
 assert.equal(check('AAA-1234').roc,undefined)
 assert.match(check('U12345XX2020PTC123456').errors[0],/ROC code/)
})
test('normalizes and preserves source lines',()=>{
 const [a,b]=batch(' l17110mh1973plc019786 \r\n\r\naaa-1234')
 assert.deepEqual([a.state,a.year,a.type,a.listing,a.errors.length],['Maharashtra','1973','Public Limited Company','Listed',0])
 assert.deepEqual([b.line,b.entity,b.errors.length,b.year],[3,'LLP',0,undefined])
})
test('reports each bad segment',()=>{
 const r=check('X12A45ZZ2099XYZ12345A',2026)
 assert.equal(r.errors.length,5)
 assert.match(r.warning,/XYZ/)
 assert.equal(formatStatus(r),'Invalid')
})
test('malformed and oversized inputs',()=>{
 for(const id of ['', 'AAA1234','AAA-123Z','123-1234','X'.repeat(100000)]) assert.ok(check(id).errors.length)
})
for(const [code,label] of cases) test('decodes '+code,()=>{
 const r=check(cin(code.toLowerCase()))
 assert.deepEqual([formatStatus(r),r.typeCode,r.type,r.listing],['Valid',code,label,'Unlisted'])
})
test('distinguishes unknown and malformed types',()=>{
 const r=check(cin('XYZ'))
 assert.equal(formatStatus(r),'Review')
 assert.equal(r.state,'Delhi')
 assert.match(r.warning,/XYZ/)
 for(const code of ['P2C','P-C','P C']){
   const bad=check(cin(code))
   assert.equal(formatStatus(bad),'Invalid')
   assert.match(bad.errors[0],/three letters/)
   assert.equal(bad.warning,undefined)
 }
})
