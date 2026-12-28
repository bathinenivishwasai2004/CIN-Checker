import Papa from 'papaparse'

const key = name => name.toLowerCase().replace(/[\s_./-]/g,'')
const columns = new Set(['cin','cins','cinno','cinnumber','companycin','llpin','llpins','llpinno','llpinnumber','cinllpin','identifier','identifiers','corporateidentitynumber','corporateidentificationnumber'])
const isColumn = name => columns.has(key(name))
const missing = 'Use a CIN, LLPIN or Identifier field for the numbers to check.'

function jsonValues(text) {
 let root
 try { root=JSON.parse(text) }
 catch { throw new Error('Invalid JSON. Check the quotes, commas and brackets.') }
 if(root && typeof root==='object' && !Array.isArray(root)){
   const wrapper=Object.keys(root).find(k=>['data','records','companies','results'].includes(key(k)) && Array.isArray(root[k]))
   if(wrapper) root=root[wrapper]
 }
 const records=Array.isArray(root)?root:[root]
 return records.flatMap((item,i)=>{
   if(item===null || typeof item==='string' || typeof item==='number') return [item]
   const keys=Object.keys(item).filter(isColumn)
   if(!keys.length) throw new Error('JSON item '+(i+1)+' has no identifier. '+missing)
   return keys.flatMap(k=>item[k])
 })
}

function csvValues(text) {
 const parsed=Papa.parse(text,{delimiter:'',delimitersToGuess:[',',';','\t','|'],skipEmptyLines:'greedy'})
 if(parsed.errors.some(e=>e.type==='Quotes')) throw new Error('Invalid CSV. Check for missing or misplaced quotes.')
 const [first,...rows]=parsed.data
 if(!first) return []
 const indices=first.flatMap((name,i)=>isColumn(name)?[i]:[])
 if(indices.length){
   return rows.flatMap((row,i)=>{
     if(row.length!==first.length) throw new Error('CSV record '+(i+2)+' has a different number of columns than the header.')
     return indices.map(index=>row[index])
   })
 }
 if(parsed.data.every(row=>row.length===1)) return parsed.data.flat()
 // Headerless grids are safe to read only when they contain identifiers alone.
 if(parsed.data.every(row=>row.every(cell=>!cell.trim() || /^(?:[LU][A-Z0-9]{20}|[A-Z]{3}-\d{4})$/i.test(cell.trim())))) return parsed.data.flat()
 throw new Error('Unrecognized CSV columns. '+missing)
}

export function importIdentifiers(filename,content) {
 const text=content.replace(/^\uFEFF/,'')
 if(!text.trim()) throw new Error('This file is empty.')
 const values=/\.json$/i.test(filename)?jsonValues(text):csvValues(text)
 const entries=[]
 for(const value of values){
   if(value==null) continue
   if(!['number','string'].includes(typeof value)) throw new Error('Each identifier must be a string or number.')
   const entry=String(value)
   if(!entry.trim()) continue
   if(/[\r\n]/.test(entry.trim())) throw new Error('Use a separate cell or JSON item for each identifier.')
   entries.push(entry.replace(/^[\r\n]+|[\r\n]+$/g,''))
 }
 if(!entries.length) throw new Error('No identifiers found. '+missing)
 return entries
}
