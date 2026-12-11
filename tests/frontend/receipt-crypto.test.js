const fs=require('fs'),vm=require('vm'),assert=require('assert').strict
for(const modulePath of ['account/receipt-security','workspace/reports']){
 const filename=require.resolve('../../frontend/js/'+modulePath)
 vm.runInThisContext(fs.readFileSync(filename,'utf8'),{filename})
}
async function test(){
 const raw=new TextEncoder().encode('%PDF-1.4 mock'),key='classroom test only',b=await seal7(raw,key)
 assert.deepEqual(await open7(b,key),raw)
 assert.notDeepEqual(b,await seal7(raw,key))
 await assert.rejects(open7(b,'wrong'))
 b[49]^=1;await assert.rejects(open7(b,key))
 for(let n=1;n<=12;n++){
 const t=stress7(123.45,7,12,1000,n,0)
 assert.equal(t.total,86415+1200*n);assert.equal(t.left,100000-t.total)
 }
 assert.equal(stress7(100,7,0,700,2,10).delta,3500)
 assert.ok(vol7([1,1,1]).includes('0.000%'))
 console.log('Encryption, tampering, volatility and allocation passed')
}
test().catch(e=>{console.error(e);process.exitCode=1})
