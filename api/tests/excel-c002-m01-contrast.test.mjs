import test from 'node:test';
import assert from 'node:assert/strict';
// The optional build is emitted separately so the running pilot is not rebuilt.
const {activityCompliance,excelAnnual,excelGoalAnnual,sumExact,rational,exact}=await import(
 new URL(process.env.PAI_FORMULA_CONTRAST_ISOLATED==='1'?'../.test-tmp/excel-formula-contrast/domain/compliance.js':'../.local-build/domain/compliance.js',import.meta.url));
// Independent numeric reference for the supplied Excel expressions, on small finite test inputs.
function excelReference(programmed,attained,weightPercent){
 const quarters=programmed.map((p,i)=>p===null?null:Number(p)===0?0:Math.min(Number(attained[i]??0)/Number(p),1));
 const numbers=quarters.filter(q=>q!==null);
 const average=numbers.length?numbers.reduce((a,b)=>a+b,0)/numbers.length:0;
 return {quarters:quarters.map(q=>q===null?null:q*100),annual:average===0?0:average*weightPercent,totalAttained:attained.reduce((a,b)=>a+Number(b??0),0)};
}
const cases=[
 {id:1,weight:'40',programmed:['1','1','1','1'],attained:['1','1','1',null],quarters:[100,100,100,0],annual:'30'},
 {id:2,weight:'20',programmed:['1','1','1','1'],attained:['1','1','1',null],quarters:[100,100,100,0],annual:'15'},
 {id:3,weight:'20',programmed:[null,null,'1','1'],attained:[null,null,'1',null],quarters:[null,null,100,0],annual:'10'},
 {id:4,weight:'20',programmed:[null,null,null,'1'],attained:[null,null,null,null],quarters:[null,null,null,0],annual:'0'}
];
for(const row of cases)test(`C002-M01 activity ${row.id}: Excel quarters and weighted annual contribution`,()=>{
 const ref=excelReference(row.programmed,row.attained,Number(row.weight));
 assert.deepEqual(ref.quarters,row.quarters);assert.equal(ref.annual,Number(row.annual));
 for(let q=0;q<4;q++){
  const actual=activityCompliance(row.programmed[q],row.attained[q],row.weight);
  assert.equal(actual.excel===null?null:Number(actual.excel.display),row.quarters[q]);
 }
 assert.equal(excelAnnual(row.programmed,row.attained,row.weight).value.display,row.annual);
});
test('C002-M01: exact weighted sum is 55 percent; no additional averaging of activities',()=>{
 const annuals=cases.map(r=>excelAnnual(r.programmed,r.attained,r.weight).value);
 assert.equal(sumExact(annuals).display,'55');assert.equal(excelGoalAnnual(cases).value.display,'55');
});
test('unprogrammed quarters are excluded; programmed missing reports and explicit zero both contribute zero',()=>{
 assert.equal(excelAnnual([null,null,'2','2'],[null,null,'2',null],'20').value.display,'10');
 assert.equal(excelAnnual([null,null,'2','2'],[null,null,'2','0'],'20').value.display,'10');
 assert.equal(excelAnnual([null,null,'2',null],[null,null,'2',null],'20').value.display,'20');
 const missing=activityCompliance('2',null,'20'),zero=activityCompliance('2','0','20');
 assert.equal(missing.excel.display,'0');assert.equal(missing.general,null);assert.equal(missing.ratio,null);assert.ok(missing.issues.includes('SIN_REPORTE'));
 assert.equal(zero.general.display,'0');assert.equal(zero.status,'calculated');
});
test('Excel caps each quarter before averaging, while general model preserves overachievement',()=>{
 const actual=activityCompliance('2','3','40');assert.equal(actual.excel.display,'100');assert.equal(actual.ratio.display,'150');assert.equal(actual.general.display,'60');
 const p=['2','2',null,null],a=['3','0',null,null];
 assert.equal(excelAnnual(p,a,'40').value.display,'20');assert.equal(excelReference(p,a,40).annual,20);
});
test('Excel T sum is attained quantities, distinct from Y weighted percentages; helper can sum exactly',()=>{
 const p=['2','4','6','8'],a=['2','4','6','0'];
 assert.equal(excelReference(p,a,40).totalAttained,12);
 assert.equal(sumExact(a.map(x=>exact(rational(x)))).display,'12');
 assert.equal(excelAnnual(p,a,'40').value.display,'30');
});
test('zero denominator and unprogrammed year match row IFERROR, but current goal validation is stricter',()=>{
 assert.equal(activityCompliance('0',null,'100').excel.display,'0');
 assert.equal(excelAnnual(['0',null,null,null],[null,null,null,null],'100').value.display,'0');
 assert.equal(excelGoalAnnual([{programmed:['0',null,null,null],attained:[null,null,null,null],weight:'100'}]).value,null);
 assert.equal(excelAnnual([null,null,null,null],[null,null,null,null],'100').value.display,'0');
 assert.equal(excelGoalAnnual([{programmed:[null,null,null,null],attained:[null,null,null,null],weight:'100'}]).value,null);
});
test('current goal validation requires weights totaling 100, an extra condition absent from supplied Y formula',()=>{
 const incomplete=cases.map(r=>({...r,weight:'20'}));
 assert.equal(sumExact(incomplete.map(r=>excelAnnual(r.programmed,r.attained,r.weight).value)).display,'40');
 const result=excelGoalAnnual(incomplete);assert.equal(result.value,null);assert.ok(result.issues.includes('PESOS_META_DISTINTOS_100'));
});
test('read-only service summary: same source yields annual Excel 55 and general Q4 null until zero reports exist',async()=>{
 const {PortfolioService}=await import(new URL(process.env.PAI_FORMULA_CONTRAST_ISOLATED==='1'?'../.test-tmp/excel-formula-contrast/application/planning/portfolio.js':'../.local-build/application/planning/portfolio.js',import.meta.url));
 const fichaId='contrast-ficha',goalId='contrast-meta',source={fichaId,goalId};
 const catalog={goals:[{id:goalId,unit:'cantidad'}],activities:cases.map(r=>({activityId:'contrast-activity-'+r.id,goalId,weight:r.weight,quarters:r.programmed}))};
 const portfolio={version:'rv-test',lines:[{id:'contrast-line'}],goals:[{id:goalId,code:'C002-M01',title:'Reference only',lineId:'contrast-line',mode:'source-only',sources:[source],measurementSource:source}]};
 for(const explicitZero of [false,true]){
  const c={formulation:{getPortfolio:async()=>portfolio,getCatalog:async()=>catalog},activities:{findById:async id=>({id,fichaId,description:id})},reports:{findByActivityAndPeriod:async(id,period)=>{
   const row=cases.find(r=>'contrast-activity-'+r.id===id),q=Number(period.at(-1))-1;
   const quantity=row.attained[q]??(q===3&&explicitZero?'0':null);
   return quantity===null?null:{id:'contrast-report-'+row.id+'-'+q,quantity};
  }},progress:{listEvidence:async()=>[]}};
  const work={runAtomic:async fn=>fn(c)},access={requireAllowed:async()=>({userId:'contrast-user'})},authority={resolve:async()=>({userId:'contrast-user',duties:['consulta']})};
  const service=new PortfolioService(work,access,authority,{},{}),result=await service.summary({},fichaId,'2027-Q4');
  assert.equal(result.goals[0].annualWeightedCompliance.value.display,'55');
  assert.equal(result.goals[0].activityContribution?.display??null,explicitZero?'0':null);
  assert.equal(result.uniqueGoalCount,1);assert.equal(result.institutionalPercentage,null);
 }
});
