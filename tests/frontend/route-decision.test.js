const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const src=fs.readFileSync(require.resolve('../../frontend/js/workspace/views'),'utf8')
const rank=vm.runInNewContext(src.slice(src.indexOf('function rankRoutes6('),src.indexOf('function decision6('))+';rankRoutes6')
const a={cost:720,net:100,start:'2026-12-11',rows:[{credit:'2026-12-18'}]}
const b={...a,cost:365,net:50,rows:[{credit:'2026-12-15'}]}
const run=(buffer,order)=>rank([a,b,{...a,net:0},{...a,cost:1,start:'2026-12-10'}],'2026-12-19','2026-12-11',buffer,order)
assert.equal(run(0).length,3)
assert.equal(run(0)[0].x,a)
assert.equal(run(0,'time')[0].x,b)
assert.equal(run(2)[0].gap,0)
assert.equal(run(0)[2].gap,null)
assert.ok(run(0)[1].gap>1)
assert.ok(run(5).every(r=>!r.fit))
console.log('Decision checks passed')
const demo={...a,q:{name:'Demo'},fees:10}
const html=vm.runInNewContext(src.slice(src.indexOf('function rankRoutes6('))+';decision6([demo])',{demo,s:{due:'2026-12-19'},snapshot:{v:demo},currency:()=> 'USD',money:String,moneyRate6:String,esc:String})
for(const term of ['Demo','Selected','Days before deadline','Expected credit','720'])assert.ok(html.includes(term))
