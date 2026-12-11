// Receipt encryption and its passphrase prompt.
async function key7(password,salt){
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal7(raw,password){
 const h=crypto.getRandomValues(new Uint8Array(32));h.set([83,82,55,33])
 const body=await crypto.subtle.encrypt({name:'AES-GCM',iv:h.slice(20),additionalData:h},await key7(password,h.slice(4,20)),raw)
 const out=new Uint8Array(32+body.byteLength);out.set(h);out.set(new Uint8Array(body),32);return out
}
async function open7(b,password){
 try{return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(20,32),additionalData:b.slice(0,32)},await key7(password,b.slice(4,20)),b.slice(32)))}
 catch{throw Error('Wrong passphrase or damaged receipt.')}
}
function type7(b){
 for(const [sig,m] of [[[37,80,68,70,45],'application/pdf'],[[137,80,78,71,13,10,26,10],'image/png'],[[255,216,255],'image/jpeg']])if(sig.every((v,i)=>b[i]===v))return m
 throw Error('Expected PDF, PNG or JPEG')
}
function ask7(create){
 return new Promise((resolve,reject)=>{
 const d=$('modal6');d.innerHTML='<form><h2>Receipt passphrase</h2><p>Use 12 or more characters. Lost passphrases cannot be recovered.</p><input aria-label="Passphrase" type="password" required minlength="12" autocomplete="new-password">'+(create?'<input aria-label="Repeat passphrase" type="password" required placeholder="Repeat passphrase" autocomplete="new-password">':'')+'<button>Continue</button> <button type="button" onclick="this.closest(\'dialog\').close()">Cancel</button></form>'
 d.onclose=()=>{d.replaceChildren();d.onclose=null;reject(Error('Cancelled'))}
 d.firstChild.onsubmit=e=>{e.preventDefault();const [a,b]=d.querySelectorAll('input');if(b&&a.value!==b.value){b.value='';b.placeholder='Mismatch · repeat';return}resolve(a.value);d.close()};d.showModal()
 })
}
