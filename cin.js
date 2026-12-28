// Split only when every part is a complete identifier. Keep original casing.
export function splitIdentifiers(raw) {
 const text=raw.trim()
 if (text.length<16) return
 const token=/(?:[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}|[A-Z]{3}-\d{4})/iy
 const delimiter=/[\s,;|]*/y
 const parts=[]
 while (token.lastIndex<text.length) {
   const item=token.exec(text)
   if (!item) return
   parts.push(item[0])
   delimiter.lastIndex=token.lastIndex
   delimiter.exec(text)
   token.lastIndex=delimiter.lastIndex
 }
 if (parts.length>1) return parts
}

const segments=[
 [0,1,'Listing status',/[LU]/,'L (listed) or U (unlisted)'],
 [1,6,'Industry code',/[0-9]/,'five digits'],
 [6,8,'State or ROC code',/[A-Z]/,'two letters'],
 [8,12,'Incorporation year',/[0-9]/,'four digits'],
 [12,15,'Company type',/[A-Z]/,'three letters'],
 [15,21,'Registration number',/[0-9]/,'six digits']
]
const invisible=/[\p{Cf}\u034f\ufe00-\ufe0f]/gu
const lookalikes={O:'0',I:'1','0':'O','1':'I'}

export function parseCIN(id,currentYear,states,registrars,types) {
 const errors=[], warnings=[]
 const result={id,entity:'Company',errors}
 if (id.length>256) {
   errors.push('A CIN needs 21 characters. Received '+id.length+'.')
   return result
 }
 let value=id
 function remove(pattern,reason){
   const clean=value.replace(pattern,'')
   if (clean!==value) errors.push(reason)
   value=clean
 }
 remove(invisible,'Remove invisible characters from the CIN.')
 remove(/^CIN\s*[:#-]\s*/,'Remove the CIN label.')
 remove(/[,;.]+$/,'Remove trailing punctuation.')
 // At exactly 21 positions a space or dash may replace a missing character.
 if (Array.from(value).length>21) {
   remove(/\s+/gu,'Remove spaces inside the CIN.')
   remove(/\p{Dash}/gu,'Remove hyphens from the CIN.')
 }
 const original=Array.from(value)
 const chars=[...original]
 if (chars.length!==21) {
   const delta=Math.abs(21-chars.length)
   errors.push('A CIN needs 21 characters. Received '+chars.length+' ('+delta+(chars.length<21?' missing).':' extra).'))
   return result
 }
 let canSuggest=true
 for(const [start,end,label,pattern,expected] of segments){
   for(let i=start;i<end;i++){
     const char=chars[i]
     if(pattern.test(char)) continue
     const replacement=lookalikes[char]
     let message=label+' requires '+expected+'. Character '+(i+1)+' is '+(/\s/.test(char)?'a space':'“'+char+'”')+'.'
     if(replacement && pattern.test(replacement)){
       message+=' Did you mean '+replacement+'?'
       chars[i]=replacement
     } else canSuggest=false
     errors.push(message)
   }
 }
 const part=(a,b)=>chars.slice(a,b).join('')
 const code=part(6,8), year=part(8,12), typeCode=part(12,15)
 const [stateCode,roc]=registrars[code]??[code]
 const state=states[stateCode], type=types[typeCode]
 if (/^[A-Z]{2}$/.test(code) && !state){
   errors.push('Unknown state or ROC code “'+code+'” (7–8).')
   canSuggest=false
 }
 if (/^\d{4}$/.test(year)){
   if (+year===0 || +year>currentYear){
     errors.push('Incorporation year (9–12) cannot be zero or later than '+currentYear+'.')
     canSuggest=false
   } else if (+year<1850 && original.slice(8,12).join('')===year) {
     warnings.push('Year '+year+' predates the 1850 joint-stock registration law. Check the original record.')
   }
 }
 if (/^[A-Z]{3}$/.test(typeCode) && !type){
   if (typeCode!==original.slice(12,15).join('')) canSuggest=false
   else warnings.push('Unrecognized company type “'+typeCode+'” (13–15). Check the code against MCA records.')
 }
 if (original.slice(1,6).join('')==='00000') warnings.push('Industry code is all zeros. Check digits 2–6.')
 if (original.slice(15,21).join('')==='000000') warnings.push('Registration number is all zeros. Check digits 16–21.')
 if (original[0]==='L' && ['PTC','OPC','FTC','GAT','ULT'].includes(original.slice(12,15).join(''))){
   warnings.push('Listed status is unusual for '+typeCode+'. Verify the listing and company type in MCA records.')
 }
 if(warnings.length) result.warning=warnings.join(' ')
 if(errors.length){
   if(canSuggest) result.suggestion=chars.join('')
   return result
 }
 return {...result,state,code,roc,year,typeCode,type,listing:chars[0]==='L'?'Listed':'Unlisted'}
}
