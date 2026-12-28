import {parseCIN,splitIdentifiers} from './cin.js'
const states = {
 AN:'Andaman and Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh',
 AS:'Assam', BR:'Bihar', CH:'Chandigarh', CT:'Chhattisgarh', CG:'Chhattisgarh',
 DD:'Daman and Diu', DN:'Dadra and Nagar Haveli', DL:'Delhi', GA:'Goa',
 GJ:'Gujarat', HR:'Haryana', HP:'Himachal Pradesh', JK:'Jammu and Kashmir',
 JH:'Jharkhand', KA:'Karnataka', KL:'Kerala', LA:'Ladakh', LD:'Lakshadweep',
 MP:'Madhya Pradesh', MH:'Maharashtra', MN:'Manipur', ML:'Meghalaya',
 MZ:'Mizoram', NL:'Nagaland', OR:'Odisha', OD:'Odisha', PY:'Puducherry',
 PB:'Punjab', RJ:'Rajasthan', SK:'Sikkim', TN:'Tamil Nadu', TG:'Telangana',
 TS:'Telangana', TR:'Tripura', UP:'Uttar Pradesh', UR:'Uttarakhand', UK:'Uttarakhand', WB:'West Bengal'
}
// Code associations only. An office transfer can leave an older CIN unchanged.
const registrars = {
 MH:['MH','Mumbai-I'], MR:['MH','Mumbai-II (Navi Mumbai)'],
 ME:['MH','Nagpur'], PN:['MH','Pune'],
 TN:['TN','Chennai'], TZ:['TN','Coimbatore'],
 UP:['UP','Kanpur (UP-I)'], UW:['UP','Noida (UP-II)'],
 DL:['DL','Delhi-I'], DC:['DL','Delhi-II'],
 WB:['WB','Kolkata-I'], WR:['WB','Kolkata-II'],
 UT:['UK','Uttarakhand'],
 KA:['KA','Bengaluru'], TG:['TG','Hyderabad'], TS:['TS','Hyderabad'],
 GJ:['GJ','Ahmedabad'], RJ:['RJ','Jaipur'], KL:['KL','Kochi'],
 BR:['BR','Patna'], OR:['OR','Cuttack'], OD:['OD','Cuttack'], JH:['JH','Ranchi']
}
export const types = {
 PLC:'Public Limited Company', PTC:'Private Limited Company', OPC:'One Person Company',
 GOI:'Central Government Company', SGC:'State Government Company',
 NPL:'Not-for-Profit Company', FLC:'Foreign public limited',
 FTC:'Private Limited Subsidiary of a Foreign Company',
 ULL:'Public Company with Unlimited Liability', ULT:'Private Company with Unlimited Liability',
 GAP:'Public guarantee association', GAT:'Private guarantee association'
}

export function formatStatus(result) {
 return result.errors.length ? 'Invalid' : result.warning ? 'Review' : 'Valid'
}

function parseLLPIN(id) {
 // Preserve the typed separator for diagnostics. Never guess letters or digits.
 const errors=[]
 const result={id,entity:'LLP',errors,type:'Limited Liability Partnership',listing:'Not applicable'}
 const joined=id.replace(/\s/g,'')
 if (joined!==id && /^[A-Z]{3}-?\d{4}$/.test(joined) && !/^[A-Z]{3}\s*-\s*\d{4}$/.test(id)){
   errors.push('Remove internal spaces and use one hyphen after the third letter.')
   result.suggestion=joined.slice(0,3)+'-'+joined.slice(-4)
   return result
 }
 const match = /^([A-Z0-9]{0,6})([\s_\p{Dash}./:]+)(.*)$/u.exec(id)
 const compact = /^([A-Z]+)(\d+)$/.exec(id)
 const other = /^([A-Z]{3})([^A-Z0-9])(.{4})$/u.exec(id)
 if (!match && !compact && !other) return
 if (compact && compact[1].length===1 && /^[LU]/.test(id)) return
 const [, prefix, separator, serial] = match ?? other ?? [id,compact[1],'',compact[2]]
 if (!/[A-Z]/.test(prefix) && !(separator && (prefix.length===3 || !prefix && /^\d{4}$/.test(serial)))) return
 function segment(value,size,pattern,unit,offset) {
   const chars=Array.from(value)
   if (chars.length!==size) {
     errors.push('Expected '+size+' '+unit+'s, received '+chars.length+'.')
     return
   }
   chars.forEach((char,i)=>{
     if (!pattern.test(char)) errors.push('Character '+(offset+i+1)+' must be a '+unit+'.')
   })
 }
 segment(prefix,3,/[A-Z]/,'letter',0)
 segment(serial,4,/[0-9]/,'digit',prefix.length+Array.from(separator).length)
 if (separator!=='-') {
   if (!errors.length) result.suggestion=prefix+'-'+serial
   if (!separator) errors.push('Missing hyphen after the third letter.')
   else if (/^-{2,}$/.test(separator)) errors.push('Remove the extra hyphen.')
   else if (separator==='_') errors.push('Use a hyphen instead of an underscore.')
   else if (separator.trim()==='-') errors.push('Remove spaces around the hyphen.')
   else errors.push('Use a single standard hyphen (-) after the third letter.')
 }
 return result
}

export function check(raw, currentYear = new Date().getFullYear()) {
 const id = raw.trim().replace(/[a-z]/g, c => c.toUpperCase())
 const errors = []
 const fail = (entity='Unknown') => ({id, entity, errors})
 if (!id) { errors.push('Enter a CIN or LLPIN.'); return fail() }
 const parts=splitIdentifiers(raw)
 if(parts){
   errors.push('Multiple identifiers detected. Use one per line.')
   return {...fail(),parts}
 }
 // Prefer a recognizable CIN prefix over a separator in a truncated CIN.
 const cinPrefix=/^(?:CIN\s*[:#-]|[LU][0-9OI]{4}|[A-Z]\d{5}[A-Z]{2})/.test(id)
 const cinShape=id.length>=20 && id.length<=24 && /[A-Z]{2}\d{4}[A-Z]{3}/.test(id)
 const pastedCIN=id.length<=256 && /^[LU]\d{5}[A-Z]{2}/.test(id.replace(/[\p{Cf}\s\p{Dash}]/gu,''))
 if (cinPrefix || cinShape || pastedCIN) return parseCIN(id,currentYear,states,registrars,types)
 if (id.length<=21){
   const llp=parseLLPIN(id)
   if(llp) return llp
 } else if (/^[A-Z]{3}-\d+$/.test(id)){
   errors.push('Expected 4 digits, received '+(id.length-4)+'.')
   return fail('LLP')
 }
 if (id.length===21 && /[A-Z]/.test(id) && /\d/.test(id)) return parseCIN(id,currentYear,states,registrars,types)
 errors.push('Unrecognized identifier ('+id.length+' characters). Expected a 21-character CIN or an 8-character LLPIN (AAA-1234).')
 return fail()
}

export function batch(text) {
 const first=new Map()
 const rows=[]
 text.split(/\r\n?|\n/).forEach((raw,i)=>{
   if (!raw.trim()) return
   const row={line:i+1,raw,...check(raw)}
   if (first.has(row.id)) row.duplicateOf=first.get(row.id)
   else first.set(row.id,row.line)
   rows.push(row)
 })
 return rows
}


