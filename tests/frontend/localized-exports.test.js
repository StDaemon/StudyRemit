const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(require.resolve('../../frontend/js/'+name),'utf8')
let blob
const recordedLedger={rows:[{stage:3,net:10000,actual:9990,pay:72000,spent:72005,fee:50,charges:55}]}
const trackedLedger={ccy:'USD',route:'Flywire',due:'2027-01-24',prepare:'2027-01-20',rows:[
 {stage:1,date:'2027-01-21',arrive:'2027-01-22',credit:'2027-01-23',net:10000,pay:73000,spent:73010,gross:null,fee:null,charges:null}
]}
const a={click(){}},ctx=vm.createContext({cn7:true,document:{createElement:()=>a},URL:{createObjectURL:x=>{blob=x;return 'blob:local'},revokeObjectURL(){}},Blob,setTimeout:()=>{},currency:()=>'USD',moneyRaw:n=>(n/100).toFixed(2),shift:()=> '2027-01-08',s:{},stages:['Pending payment','Sent','Provider confirmed','Recipient posted'],snapshot:{p:{due:'2027-01-12',h:[]},v:{start:'2027-01-09',rows:[{date:'2027-01-09',gross:10000,pay:72000,arrive:'2027-01-10',credit:'2027-01-11'}]}}})
vm.runInContext(read('i18n/messages.js')+read('i18n/localization.js').split('const original71')[0],ctx)
const studio=read('workspace/workspace.js'),desk=read('workspace/views.js')
vm.runInContext(studio.slice(studio.indexOf('function downloadPlan'),studio.indexOf('window.refreshStudio=')),ctx)
vm.runInContext(desk.slice(desk.indexOf('function exportLedger6'),desk.indexOf('function decorateLedger6')),ctx)
async function test(){
 for(const zh of [true,false]){
 ctx.cn7=zh
 ctx.s.ledger=recordedLedger
 vm.runInContext('exportLedger6()',ctx);let csv=await blob.text();assert.ok(csv.includes(zh?'已入账':'Recipient posted'));assert.ok(csv.includes('"-0.10"'))
 ctx.s.ledger=null
 vm.runInContext('downloadPlan(false)',ctx);assert.ok((await blob.text()).startsWith(zh?'汇出日期':'send,gross_usd'))
 vm.runInContext('downloadPlan(true)',ctx);let cal=await blob.text();assert.ok(cal.includes(zh?'核实到账 1':'Verify credit 1'));assert.ok(cal.includes('DTSTART;VALUE=DATE:20270109'))
 ctx.s.ledger=trackedLedger
 vm.runInContext('exportLedger6()',ctx)
 const unknownFees=(await blob.text()).split('\r\n')[1].split('","').slice(11,14)
 assert.deepEqual(unknownFees,['','',''])
 vm.runInContext('downloadPlan(false)',ctx)
 const frozenCsv=await blob.text()
 assert.ok(frozenCsv.includes(zh?'预计净到账_USD':'expected_net_usd'))
 assert.ok(frozenCsv.includes('2027-01-21,,730.00,2027-01-22,2027-01-23,100.00'))
 vm.runInContext('downloadPlan(true)',ctx)
 const frozenCal=await blob.text()
 assert.ok(frozenCal.includes('DTSTART;VALUE=DATE:20270121'))
 assert.ok(frozenCal.includes('DTSTART;VALUE=DATE:20270124'))
 assert.ok(!frozenCal.includes('DTSTART;VALUE=DATE:20270109'))
 assert.equal(vm.runInContext("local71('StudyRemit · Decision report / 决策报告')",ctx),zh?'StudyRemit · 决策报告':'StudyRemit · Decision report')
 }
 console.log('Both report languages, reconciliation/schedule CSV and calendar exports passed')
}test().catch(e=>{console.error(e);process.exitCode=1})
