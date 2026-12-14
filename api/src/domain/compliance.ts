import {InvalidValueError} from './errors.js';
import {decimalText} from './types.js';
export interface Fraction {readonly numerator:string;readonly denominator:string}
export interface ExactValue extends Fraction {readonly display:string;readonly approximate:boolean}
type R={n:bigint;d:bigint};
const gcd=(a:bigint,b:bigint):bigint=>b===0n?(a<0n?-a:a):gcd(b,a%b);
const reduced=(n:bigint,d=1n):R=>{if(d===0n)throw new InvalidValueError();if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};};
export function rational(value:string):R {decimalText(value);if(value.length>128)throw new InvalidValueError();const [whole,part='']=value.split('.');return reduced(BigInt(whole)*10n**BigInt(part.length)+(whole.startsWith('-')?-1n:1n)*BigInt(part||'0'),10n**BigInt(part.length));}
const add=(a:R,b:R)=>reduced(a.n*b.d+b.n*a.d,a.d*b.d),mul=(a:R,b:R)=>reduced(a.n*b.n,a.d*b.d),div=(a:R,b:R)=>reduced(a.n*b.d,a.d*b.n);
const cmp=(a:R,b:R)=>a.n*b.d<b.n*a.d?-1:a.n*b.d>b.n*a.d?1:0;
export function exact(value:Fraction|R):ExactValue{
 const r='n' in value?reduced(value.n,value.d):reduced(BigInt(value.numerator),BigInt(value.denominator));const sign=r.n<0n?'-':'',abs=r.n<0n?-r.n:r.n;let rem=abs%r.d,out=String(abs/r.d),digits='';
 for(let i=0;i<12&&rem;i++){rem*=10n;digits+=String(rem/r.d);rem%=r.d;}if(digits)out+='.'+digits;
 return {numerator:r.n.toString(),denominator:r.d.toString(),display:(rem?'≈ ':'')+sign+out,approximate:rem!==0n};
}
export type Signal='rojo'|'amarillo'|'verde-claro'|'verde-oscuro'|'pendiente';
export const semaphoreIntervals=Object.freeze([{from:'0',to:'20',signal:'rojo'},{from:'20',to:'70',signal:'amarillo'},{from:'70',to:'80',signal:'verde-claro'},{from:'80',to:'100',signal:'verde-oscuro'}] as const);
export function semaphore(value:Fraction|null):{signal:Signal;boundaryConvention:'upper-provisional';reason:string|null}{
 const base={boundaryConvention:'upper-provisional' as const};if(!value)return {...base,signal:'pendiente',reason:'NO_CALCULABLE'};
 const r=reduced(BigInt(value.numerator),BigInt(value.denominator));if(cmp(r,rational('0'))<0||cmp(r,rational('100'))>0)return {...base,signal:'pendiente',reason:'FUERA_DE_RANGO_SIN_REGLA'};
 const interval=semaphoreIntervals.find((s,i)=>cmp(r,rational(s.from))>=0&&(cmp(r,rational(s.to))<0||i===3&&cmp(r,rational(s.to))===0));
 return {...base,signal:interval?.signal??'pendiente',reason:null};
}
export function activityCompliance(programmed:string|null,attained:string|null,weightPercent:string){
 const weight=rational(weightPercent);if(cmp(weight,rational('0'))<0||cmp(weight,rational('100'))>0)throw new InvalidValueError();
 if(programmed===null)return {status:'unprogrammed' as const,general:null,excel:null,ratio:null,issues:['SIN_PROGRAMACION']};
 const planned=rational(programmed),done=rational(attained??'0'),issues:string[]=[];
 if(attained===null)issues.push('SIN_REPORTE');
 if(planned.n===0n)return {status:'undefined-zero' as const,general:null,excel:exact(rational('0')),ratio:null,issues:[...issues,'DIVISION_CERO_EXCEL_IFERROR_CERO']};
 const ratio=div(done,planned),general=mul(ratio,weight),excel=mul(cmp(ratio,rational('1'))>0?rational('1'):ratio,rational('100'));
 if(cmp(ratio,rational('1'))>0)issues.push('GENERAL_SIN_TOPE_DIFIERE_DE_EXCEL');if(done.n<0n||planned.n<0n)issues.push('NEGATIVOS_SIN_REGLA_INSTITUCIONAL');
 if(attained===null)return {status:'missing-report' as const,general:null,excel:exact(excel),ratio:null,issues};
 if(done.n<0n||planned.n<0n)return {status:'undefined-negative' as const,general:null,excel:exact(excel),ratio:null,issues};
 return {status:'calculated' as const,general:exact(general),excel:exact(excel),ratio:exact(mul(ratio,rational('100'))),issues};
}
/** Consolidado AA: average of programmed quarterly capped ratios, multiplied by activity weight. Not the goal result indicator. */
export function excelAnnual(programmed:readonly (string|null)[],attained:readonly (string|null)[],weight:string){
 if(programmed.length!==4||attained.length!==4)throw new InvalidValueError();
 const rows=programmed.map((p,i)=>activityCompliance(p,attained[i],weight)).filter(r=>r.status!=='unprogrammed');
 if(!rows.length)return {value:exact(rational('0')),issues:['SIN_PROGRAMACION_ANUAL_EXCEL_IFERROR_CERO']};
 let sum=rational('0');for(const r of rows){if(r.excel)sum=add(sum,reduced(BigInt(r.excel.numerator),BigInt(r.excel.denominator)));}
 return {value:exact(mul(div(sum,rational(String(rows.length))),div(rational(weight),rational('100')))),issues:[...new Set(rows.flatMap(r=>r.issues)),'PROMEDIO_EXCEL_INCLUYE_TRIMESTRES_PROGRAMADOS_FUTUROS']};
}
export function sumExact(values:readonly Fraction[]):ExactValue {return exact(values.reduce((s,v)=>add(s,reduced(BigInt(v.numerator),BigInt(v.denominator))),rational('0')));}

/** Excel-supported weighted sum. No averaging of goals, dependencies or shared sources is inferred. */
export function excelGoalAnnual(rows:readonly {programmed:readonly (string|null)[];attained:readonly (string|null)[];weight:string}[]){
 if(!rows.length)return {value:null,issues:['SIN_ACTIVIDADES']};
 const total=sumExact(rows.map(r=>exact(rational(r.weight))));
 if(cmp(reduced(BigInt(total.numerator),BigInt(total.denominator)),rational('100'))!==0)return {value:null,issues:['PESOS_META_DISTINTOS_100']};
 const results=rows.map(r=>excelAnnual(r.programmed,r.attained,r.weight));
 const issues=[...new Set(results.flatMap(r=>r.issues))];
 if(rows.some(r=>rational(r.weight).n<0n)||issues.some(i=>i.startsWith('NEGATIVOS')||i.startsWith('DIVISION_CERO')||i.startsWith('SIN_PROGRAMACION')))return {value:null,issues};
 return {value:sumExact(results.map(r=>r.value)),issues};
}
