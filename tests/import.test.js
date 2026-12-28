import test from 'node:test'
import assert from 'node:assert/strict'
import {importIdentifiers} from '../src/import.js'
import {batch} from '../src/checker.js'
const id='L17110MH1973PLC019786'
const csv=text=>importIdentifiers('a.CSV',text)
const json=value=>importIdentifiers('a.json',JSON.stringify(value))
test('BOM, quoted metadata, empty cells and mixed CSV columns',()=>{
 assert.deepEqual(csv('\uFEFFName,CIN,LLPIN\r\n"Name, Ltd",'+id+',\r\nOther,,AAA-1234'),[id,'AAA-1234'])
})
test('single-column and headerless files retain bad values',()=>{
 assert.deepEqual(csv(id+'\n\nbad\nAAA-1234'),[id,'bad','AAA-1234'])
 assert.deepEqual(csv(id+',AAA-1234'),[id,'AAA-1234'])
 assert.deepEqual(csv('Identifier;Name\n'+id+';test'),[id])
})
test('JSON strings, objects and wrappers',()=>{
 assert.deepEqual(json([id,'bad']),[id,'bad'])
 assert.deepEqual(json({data:[{CIN:id,name:'test'},{llpin:'AAA-1234'}]}),[id,'AAA-1234'])
 assert.deepEqual(json({cins:[id,id]}),[id,id])
})
test('duplicates reference normalized first line',()=>{
 const rows=batch(json([id,' '+id.toLowerCase()+' ',id]).join('\n'))
 assert.deepEqual(rows.map(row=>row.duplicateOf),[undefined,1,1])
})
test('reject malformed and ambiguous input',()=>{
 for(const text of ['','CIN\n','Name,Age\nA,10','Name,CIN\nA','CIN\n"unfinished']) assert.throws(()=>csv(text))
 for(const value of [[],{other:'a'},[{cin:true}],{cin:'one\ntwo'}]) assert.throws(()=>json(value))
 assert.throws(()=>importIdentifiers('a.json','['),/Invalid JSON/)
})
